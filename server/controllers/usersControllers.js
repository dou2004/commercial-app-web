import pool from "../config/db.js";

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    
    const result = await pool.query('SELECT * FROM users');
    
    res.json(result.rows);
  } catch (err) {
  
    res.status(500).send('Error fetching users');
  }
};


// Get user by ID
export const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching user');
  }
};

// Add a new user

export const addUser = async (req, res) => {
  const { name, email, phone, address } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, address) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, phone, address]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating user');
  }
};

// Update user by ID
export const updateUser = async (req, res) => {
  const { id } = req.params;

  if (parseInt(id) !== req.user.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { name, email, phone, address } = req.body;
  try {
    const result = await pool.query(
      "UPDATE users SET name=$1, email=$2, phone=$3, address=$4 WHERE id=$5 RETURNING *",
      [name, email, phone, address, id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating user");
  }
};


export const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (parseInt(id) !== req.user.userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting user");
  }
};
