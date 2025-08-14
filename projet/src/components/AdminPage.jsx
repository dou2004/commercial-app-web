import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AdminPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const isAdmin = localStorage.getItem('isAdmin'); // admin flag
    if (!token || isAdmin !== 'true') {
      navigate('/'); // redirect non-admins to home
    }
  }, [navigate]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/products',
        { name, description, price, stock, image },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('Product added successfully!');
      setName(''); setDescription(''); setPrice(''); setStock(''); setImage('');
    } catch (err) {
      console.error(err);
      setMessage('Failed to add product.');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Admin: Add Product</h2>
      {message && <p style={{ textAlign: 'center', color: message.includes('success') ? 'green' : 'red' }}>{message}</p>}
      <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input placeholder="Product Name" value={name} onChange={e => setName(e.target.value)} required />
        <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required />
        <input type="number" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} required />
        <input type="number" placeholder="Stock" value={stock} onChange={e => setStock(e.target.value)} required />
        <input placeholder="Image URL" value={image} onChange={e => setImage(e.target.value)} required />
        <button type="submit" style={{ padding: '10px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Add Product
        </button>
      </form>
    </div>
  );
}

export default AdminPage;
