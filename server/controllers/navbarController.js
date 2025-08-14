import pool from '../config/db.js';

// Get current logged-in user info + cart count
export const getUserInfo = async (req, res) => {
  const userId = req.user.userId; // from auth middleware
  try {
    // Get user info
    const userResult = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get number of pending orders (cart)
    const cartResult = await pool.query('SELECT COUNT(*) FROM orders WHERE user_id = $1 AND status = $2', [
      userId,
      'pending',
    ]);

    res.json({
      user: userResult.rows[0],
      cartCount: parseInt(cartResult.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
