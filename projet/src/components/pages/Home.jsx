"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"  

function Home() {
  const { token, user } = useAuth() // Use the custom hook to access auth context
  const [products, setProducts] = useState([])
  const [error, setError] = useState("")
  const [cartMessage, setCartMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await axios.get("http://localhost:5000/api/products")
        setProducts(response.data)
      } catch (err) {
        setError("Failed to load products. Please try again.")
        console.error("Error fetching products:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])
  const handleAddToCart = async (productId) => {
  try {
    // Get token from context instead of localStorage for consistency
    if (!token) {
      navigate("/login");
      return;
    }
    
    await axios.post(
      "http://localhost:5000/api/orders",
      { product_id: productId, status: "pending" }, // Removed quantity as your backend doesn't use it
      { 
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    setCartMessage("Product added to cart!");
    setTimeout(() => setCartMessage(""), 3000);
  } catch (err) {
    setError(err.response?.data?.error || "Failed to add product to cart");
    console.error("Error adding to cart:", err);
  }
}



  return (
    <div className="min-h-screen p-6">
      {user && <p className="text-slate-800 mb-4">Welcome, {user?.name ?? "User"}!</p>} 

      {error && <div className="text-red-600 mb-4">{error}</div>}
      {cartMessage && <div className="text-green-600 mb-4">{cartMessage}</div>}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="border p-4 rounded-lg shadow-md">
              <h3 className="font-bold">{product.name}</h3>
              <p>{product.description}</p>
              <p>${product.price}</p>
              <button
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(product.id)}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
              >
                {product.stock === 0 ? "Unavailable" : "Add to Cart"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Home
