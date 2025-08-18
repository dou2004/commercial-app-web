import pool from "../config/db.js";

// Get all orders for the logged-in user
export const getAllOrders = async (req, res) => {
  const user_id = req.user.userId;
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC',
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching orders' });
  }
};

// Get order by ID (only if it belongs to the user)
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.userId;
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
      [id, user_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found or access denied' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching order' });
  }
};

// Add a new order
export const addOrder = async (req, res) => {
  const { product_id, status } = req.body;
  const user_id = req.user.userId;

  // Basic validation
  if (!product_id || !status) {
    return res.status(400).json({ error: 'product_id and status are required' });
  }

  try {
    // Verify product exists (optional)
    const productCheck = await pool.query(
      'SELECT id FROM products WHERE id = $1',
      [product_id]
    );
    if (productCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Product not found' });
    }

    const result = await pool.query(
      `INSERT INTO orders (user_id, product_id, status) 
       VALUES ($1, $2, $3) RETURNING *`,
      [user_id, product_id, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating order' });
  }
};

// Update order by ID (only if it belongs to the user)
export const updateOrder = async (req, res) => {
  const { id } = req.params;
  const { product_id, status } = req.body;
  const user_id = req.user.userId;

  if (!product_id || !status) {
    return res.status(400).json({ error: 'product_id and status are required' });
  }

  try {
    const result = await pool.query(
      `UPDATE orders SET product_id = $1, status = $2 
       WHERE id = $3 AND user_id = $4 RETURNING *`,
      [product_id, status, id, user_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found or access denied' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating order' });
  }
};

// Delete order by ID (only if it belongs to the user)
export const deleteOrder = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.userId;
  try {
    const result = await pool.query(
      'DELETE FROM orders WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, user_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found or access denied' });
    }
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error deleting order' });
  }
};