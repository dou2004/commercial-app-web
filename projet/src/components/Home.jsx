import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/products');
        setProducts(response.data);
      } catch (err) {
        setError('❌ Failed to load products. Please try again.');
        console.error('Error fetching products:', err);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      await axios.post(
        'http://localhost:5000/api/orders',
        { product_id: productId, status: 'pending' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCartMessage('✅ Product added to cart!');
      setTimeout(() => setCartMessage(''), 3000);
    } catch (err) {
      setError('❌ Failed to add product to cart. Please try again.');
      console.error('Error adding to cart:', err);
    }
  };

  const cardBaseStyle = {
    background: '#fff',
    borderRadius: '14px',
    padding: '20px',
    boxShadow: '0 6px 15px rgba(0,0,0,0.06)',
    border: '1px solid #f0f0f0',
    transition: 'all 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  };

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '20px' }}>
      <h2
        style={{
          textAlign: 'center',
          fontSize: '2.8rem',
          marginBottom: '40px',
          fontWeight: 'bold',
          color: '#0d47a1',
        }}
      >
        🛍️ Our Products
      </h2>

      {error && (
        <p
          style={{
            background: '#ffe5e5',
            color: '#b71c1c',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '20px',
            fontWeight: '500',
          }}
        >
          {error}
        </p>
      )}
      {cartMessage && (
        <p
          style={{
            background: '#e6f4ea',
            color: '#1b5e20',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '20px',
            fontWeight: '500',
          }}
        >
          {cartMessage}
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '25px',
        }}
      >
        {products.length > 0 ? (
          products.map((product) => (
            <div
              key={product.id}
              style={cardBaseStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = cardBaseStyle.boxShadow;
              }}
            >
              {/* Image placeholder */}
              <div
                style={{
                  height: '180px',
                  marginBottom: '15px',
                  background: '#f8f9fa',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <span style={{ color: '#bbb', fontSize: '0.95rem' }}>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    'No Image'
                  )}
                </span>
              </div>

              <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                {product.name}
              </h3>
              <p style={{ color: '#555', marginBottom: '10px', fontSize: '0.95rem', flexGrow: 1 }}>
                {product.description}
              </p>
              <p style={{ color: '#0d47a1', fontWeight: 'bold', fontSize: '1.15rem', marginBottom: '6px' }}>
                ${product.price}
              </p>
              <p style={{ color: '#777', fontSize: '0.85rem', marginBottom: '15px' }}>
                In Stock: {product.stock}
              </p>
              <button
                onClick={() => handleAddToCart(product.id)}
                disabled={product.stock === 0}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: product.stock === 0 ? '#ccc' : '#0d47a1',
                  color: '#fff',
                  cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'background 0.3s',
                }}
                onMouseEnter={(e) => {
                  if (product.stock > 0) e.currentTarget.style.background = '#1565c0';
                }}
                onMouseLeave={(e) => {
                  if (product.stock > 0) e.currentTarget.style.background = '#0d47a1';
                }}
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          ))
        ) : (
          <p style={{ textAlign: 'center', gridColumn: '1 / -1', color: '#777', fontSize: '1.2rem' }}>
            No products available.
          </p>
        )}
      </div>
    </div>
  );
}

export default Home;
