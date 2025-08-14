import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Orders() {
  function Orders({ setCartCount }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }
        const response = await axios.get('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(response.data);
        setCartCount(response.data.length); // update navbar
      } catch (err) {
        setError('Failed to load orders. Please try again.');
        console.error(err);
      }
    };
    fetchOrders();
  }, [navigate, setCartCount]);

  

  const cardStyle = {
    background: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 8px 16px rgba(0,0,0,0.08)',
    border: '1px solid #eee',
    transition: 'transform 0.2s, box-shadow 0.2s',
  };

  const cardHoverStyle = {
    transform: 'translateY(-3px)',
    boxShadow: '0 12px 24px rgba(0,0,0,0.12)',
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '30px' }}>
        Your Basket
      </h2>

      {error && (
        <p
          style={{
            background: '#ffe5e5',
            color: '#d32f2f',
            padding: '10px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '20px',
          }}
        >
          {error}
        </p>
      )}

      {orders.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
          }}
        >
          {orders.map((order) => (
            <div
              key={order.id}
              style={cardStyle}
              onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardHoverStyle)}
              onMouseLeave={(e) => Object.assign(e.currentTarget.style, cardStyle)}
            >
              <p><strong>Order ID:</strong> {order.id}</p>
              <p><strong>Product ID:</strong> {order.product_id}</p>
              <p><strong>Status:</strong> {order.status}</p>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#555' }}>
          Your basket is empty.
        </p>
      )}
    </div>
  );
}}

export default Orders;
