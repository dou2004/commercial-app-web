import pool from "../config/db.js";

/**
 * Utility: group joined rows into nested orders
 */
const groupOrders = (rows) => {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.order_id)) {
      map.set(r.order_id, {
        id: r.order_id,
        user_id: r.user_id,
        status: r.status,
        total_amount: r.total_amount,
        created_at: r.order_date,
        phone: r.phone,       // ← add this
        address: r.address,
        categorie: r.categorie,
        name: r.product_name, // ← add this
        items: [],
      });
    }
    if (r.product_id) {
      map.get(r.order_id).items.push({
        name: r.product_name,
        categorie: r.categorie,
        product_id: r.product_id,
        quantity: r.quantity,
        price: r.price,
      });
    }
  }
  return Array.from(map.values());
};


// Get all orders for the logged-in user (with items)
export const getAllOrders = async (req, res) => {
  const user_id = req.user.userId;
  try {
    const result = await pool.query(
      `SELECT 
         o.id AS order_id,
         o.user_id,
         o.status,
         o.total AS total_amount,         -- 🔹 use existing column name
         o.created_at AS order_date,
         oi.product_id,
         oi.quantity,
         oi.price,
         o.phone,
         o.address,
         p.name AS product_name,
         p.categorie AS product_categorie

       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.user_id = $1
       ORDER BY o.id DESC`,
      [user_id]
    );
    res.json(groupOrders(result.rows));
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching orders");
  }
};

// Get order by ID (with items)
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
         o.id AS order_id,
         o.user_id,
         o.status,
         o.total AS total_amount,
         o.created_at AS order_date,
         oi.product_id,
         oi.quantity,
         oi.price,
         p.name AS product_name,  
         p.categorie AS product_categorie,  
         o.phone,
         o.address
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id   -- 🔹 join with products table
       WHERE o.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(groupOrders(result.rows)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching order");
  }
};


// Add a new order (with multiple products) — transaction + stock checks
export const addOrder = async (req, res) => {
  const { items, totalAmount, status, phone, address } = req.body; // 🔹 added phone & address
  const user_id = req.user.userId;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Order must contain at least one item" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Insert into orders — add phone & address columns if exist in DB
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total, status, phone, address)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, total AS total_amount, status, phone, address, created_at`,
      [user_id, totalAmount, status || "pending", phone || null, address || null]
    );
    const order = orderRes.rows[0];

    for (const item of items) {
      const prodRes = await client.query(
        `SELECT stock FROM products WHERE id = $1 FOR UPDATE`,
        [item.productId]
      );
      if (prodRes.rowCount === 0) throw { code: "PRODUCT_NOT_FOUND", productId: item.productId };
      const stock = Number(prodRes.rows[0].stock);
      if (stock < item.quantity) throw { code: "INSUFFICIENT_STOCK", productId: item.productId };

      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.productId, item.quantity, item.price]
      );

      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.productId]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({ message: "Order created successfully", order });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error creating order:", err);

    if (err?.code === "PRODUCT_NOT_FOUND") return res.status(404).json({ error: `Product ${err.productId} not found` });
    if (err?.code === "INSUFFICIENT_STOCK") return res.status(400).json({ error: `Insufficient stock for product ${err.productId}` });

    res.status(500).json({ error: "Error creating order" });
  } finally {
    client.release();
  }
};


// Admin: all orders (with items)
export const getAllOrdersAdmin = async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
         o.id AS order_id,
         o.user_id,
         o.status,
         o.total AS total_amount,         -- 🔹 use existing column name
         o.created_at AS order_date,
         oi.product_id,
         oi.quantity,
         oi.price,
         o.phone,
         o.address,
         p.name AS product_name,
         p.categorie AS product_categorie

       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       ORDER BY o.id DESC`
    );
    res.json(groupOrders(result.rows));
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching all orders");
  }
};

// Update order (status only)
export const updateOrder = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, user_id, total AS total_amount, status, created_at`,
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating order");
  }
};

// Delete order
export const deleteOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `DELETE FROM orders WHERE id = $1 RETURNING id`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting order");
  }
};
