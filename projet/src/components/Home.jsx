
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import '../style/home.css'; // Assuming you have a CSS file for styles
function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/products');
        setProducts(response.data);
      } catch (err) {
        setError('Failed to load products. Please try again.');
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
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
        { product_id: productId, quantity: 1, status: 'pending' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCartMessage('Product added to cart!');
      setTimeout(() => setCartMessage(''), 3000);
    } catch (err) {
      setError('Failed to add product to cart. Please try again.');
      console.error('Error adding to cart:', err);
    }
  };

  const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px',
    fontFamily: "'Inter', sans-serif",
  };

  const cardStyle = {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    border: '1px solid #e5e7eb',
  };

  const cardHoverStyle = {
    transform: 'translateY(-8px)',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.15)',
  };

  const imagePlaceholderStyle = {
    height: '160px',
    marginBottom: '16px',
    background: '#f3f4f6',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6b7280',
    fontSize: '1rem',
  };

  const buttonStyle = (stock) => ({
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    background: stock === 0 ? '#d1d5db' : '#1d4ed8',
    color: '#ffffff',
    cursor: stock === 0 ? 'not-allowed' : 'pointer',
    fontWeight: '600',
    fontSize: '1rem',
    transition: 'background-color 0.2s ease',
  });

  const buttonHoverStyle = {
    background: '#1e40af',
  };

  return (
    <>
      <Navbar />
      <div style={containerStyle}>
        <h2
          style={{
            textAlign: 'center',
          fontSize: '2.25rem',
          fontWeight: '700',
          marginBottom: '32px',
          color: '#1f2937',
        }}
      >
        Our Products
      </h2>
      {error && (
        <p
          style={{
            background: '#fee2e2',
            color: '#b91c1c',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '24px',
            animation: 'fadeIn 0.3s ease-in',
          }}
        >
          {error}
        </p>
      )}
      {cartMessage && (
        <p
          style={{
            background: '#dcfce7',
            color: '#15803d',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '24px',
            animation: 'fadeIn 0.3s ease-in',
          }}
        >
          {cartMessage}
        </p>
      )}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div
            style={{
              border: '4px solid #f3f4f6',
              borderTop: '4px solid #1d4ed8',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              animation: 'spin 1s linear infinite',
              margin: '0 auto',
            }}
          ></div>
          <p style={{ marginTop: '16px', color: '#6b7280', fontSize: '1.1rem' }}>
            Loading products...
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {products.length > 0 ? (
            products.map((product) => (
              <div
                key={product.id}
                style={cardStyle}
                onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardHoverStyle)}
                onMouseLeave={(e) => Object.assign(e.currentTarget.style, cardStyle)}
                role="article"
                aria-label={`Product: ${product.name}`}
              >
                <div style={imagePlaceholderStyle}>
                  <span>Image</span>
                </div>
                <h3
                  style={{
                    fontSize: '1.5rem',
                    fontWeight: '600',
                    marginBottom: '12px',
                    color: '#1f2937',
                  }}
                >
                  {product.name}
                </h3>
                <p
                  style={{
                    color: '#6b7280',
                    marginBottom: '12px',
                    minHeight: '48px',
                    lineHeight: '1.5',
                  }}
                >
                  {product.description}
                </p>
                <p
                  style={{
                    color: '#1d4ed8',
                    fontWeight: '700',
                    fontSize: '1.25rem',
                    marginBottom: '12px',
                  }}
                >
                  ${product.price}
                </p>
                <p
                  style={{
                    color: '#6b7280',
                    fontSize: '0.875rem',
                    marginBottom: '16px',
                  }}
                >
                  In Stock: {product.stock}
                </p>
                <button
                  onClick={() => handleAddToCart(product.id)}
                  disabled={product.stock === 0}
                  style={buttonStyle(product.stock)}
                  onMouseEnter={(e) =>
                    product.stock !== 0 &&
                    Object.assign(e.currentTarget.style, buttonHoverStyle)
                  }
                  onMouseLeave={(e) =>
                    product.stock !== 0 &&
                    Object.assign(e.currentTarget.style, buttonStyle(product.stock))
                  }
                  aria-label={
                    product.stock === 0 ? 'Out of stock' : `Add ${product.name} to cart`
                  }
                >
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))
          ) : (
            <p
              style={{
                textAlign: 'center',
                gridColumn: '1 / -1',
                color: '#6b7280',
                fontSize: '1.25rem',
              }}
            >
              No products available.
            </p>
          )}
        </div>
      )}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
    </>
  );
}

export default Home;
