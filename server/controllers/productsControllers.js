import pool from "../config/db.js";

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching products');
  }
};
const getAllProductsByCategory = async (req, res) => {
  const { categorie } = req.params;
  try {
    const result = await pool.query('SELECT * FROM products WHERE categorie = $1', [categorie]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching products by category');
  }
};
const getAllCategories = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT DISTINCT categorie as id, categorie as name FROM products"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching categories");
  }
};

// Get one product by ID
const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching product');
  }
};

// Add a new product
const addProduct = async (req, res) => {
  const { name, description, price, stock, categorie, image_url } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (name, description, price, stock, categorie, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, description, price, stock, categorie, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating product');
  }
};


// Update an existing product by ID
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, categorie, Image_url } = req.body;
  console.log("req.body",req.body)
  try {
    const result = await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, stock = $4, categorie = $5, image_url = $6 WHERE id = $7 RETURNING *',
      [name, description, price, stock, categorie, Image_url, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating product');
  }
};

// Delete a product by ID
const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    // Supprimer d'abord les commandes associées
    await pool.query('DELETE FROM orders WHERE product_id = $1', [id]);

    // Puis supprimer le produit
    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product and related orders deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting product');
  }
};


export { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct, getAllProductsByCategory, getAllCategories };
