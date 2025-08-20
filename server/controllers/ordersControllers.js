import pool from "../config/db.js";


// Get all orders for the logged-in user
export const getAllOrders = async (req, res) => {
  const user_id = req.user.userId; // assuming auth middleware
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC',
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching orders');
  }
};


// Get order by ID
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching order');
  }
};

// Add a new order (without quantity)
export const addOrder = async (req, res) => {
  const { product_id, status } = req.body;
  const user_id = req.user.userId; // assuming auth middleware adds this
  try {
    const result = await pool.query(
      `INSERT INTO orders (user_id, product_id, status) 
       VALUES ($1, $2, $3) RETURNING *`,
      [user_id, product_id, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating order');
  }
};
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching all orders');
  }
};

// Update order by ID (without quantity)
export const updateOrder = async (req, res) => {
  const { id } = req.params;
  const { product_id, status } = req.body;
  const user_id = req.user.userId;
  try {
    const result = await pool.query(
      `UPDATE orders SET user_id = $1, product_id = $2, status = $3 
       WHERE id = $4 RETURNING *`,
      [user_id, product_id, status, id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating order');
  }
};

// Delete order by ID
export const deleteOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM orders WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Order not found' });
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting order');
  }
};
