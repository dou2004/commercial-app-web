import pool from "../config/db.js";

export const getWishlist = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      `SELECT w.id, w.user_id, w.product_id, w.created_at, 
              ARRAY_AGG(json_build_object(
                'id', p.id,
                'name', p.name,
                'price', p.price,
                'image_url', p.image_url,
                'stock', p.stock
              )) AS products
       FROM wishlist w
       LEFT JOIN products p ON p.id = ANY(w.product_id)
       WHERE w.user_id = $1
       GROUP BY w.id, w.user_id, w.product_id, w.created_at`,
      [userId]
    );
    res.json(result.rows[0] || { product_id: [], products: [] });
  } catch (err) {
    console.error("❌ Wishlist error:", err.message);
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
};

export const addToWishlist = async (req, res) => {
  const userId = req.user.userId;
  const { productId } = req.body;

  if (!productId) {
    return res.status(400).json({ error: "Product ID is required" });
  }

  try {
    const productCheck = await pool.query("SELECT id FROM products WHERE id = $1", [productId]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const wishlistCheck = await pool.query("SELECT * FROM wishlist WHERE user_id = $1", [userId]);
    if (wishlistCheck.rows.length === 0) {
     const result = await pool.query(
  "INSERT INTO wishlist (user_id, product_id) VALUES ($1, ARRAY[$2]::int[]) RETURNING *",
  [userId, productId]
);

      return res.json({ message: "Added to wishlist", wishlist: result.rows[0] });
    }

const currentProductIds = wishlistCheck.rows[0].product_id ?? [];
    if (currentProductIds.includes(productId)) {
      return res.status(400).json({ error: "Product already in wishlist" });
    }

    const updatedProductIds = [...currentProductIds, productId];
    const result = await pool.query(
      "UPDATE wishlist SET product_id = $1 WHERE user_id = $2 RETURNING *",
      [updatedProductIds, userId]
    );
    res.json({ message: "Added to wishlist", wishlist: result.rows[0] });
  } catch (err) {
    console.error("❌ Wishlist error:", err.message);
    res.status(500).json({ error: "Failed to add to wishlist" });
  }
};

export const removeFromWishlist = async (req, res) => {
  const userId = req.user.userId;
  const { product_id } = req.params;

  try {
    const wishlistCheck = await pool.query("SELECT * FROM wishlist WHERE user_id = $1", [userId]);
    if (wishlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Wishlist not found" });
    }

    const currentProductIds = wishlistCheck.rows[0].product_id || [];
    if (!currentProductIds.includes(parseInt(product_id))) {
      return res.status(400).json({ error: "Product not in wishlist" });
    }

    const updatedProductIds = currentProductIds.filter((id) => id !== parseInt(product_id));
    const result = await pool.query(
      "UPDATE wishlist SET product_id = $1 WHERE user_id = $2 RETURNING *",
      [updatedProductIds, userId]
    );
    res.json({ message: "Removed from wishlist", wishlist: result.rows[0] });
  } catch (err) {
    console.error("❌ Wishlist error:", err.message);
    res.status(500).json({ error: "Failed to remove from wishlist" });
  }
};