"use client"

import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"
import { useAuth } from "../context/AuthContext"

function CategoryProducts() {
  const { categorie } = useParams()
  const { token, refreshCartCount, refreshWishlistCount } = useAuth()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
 const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || [])
  const [wishlist, setWishlist] = useState([])

  // ✅ Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await axios.get(
          `http://localhost:5000/api/products/category/${categorie}`
        )
        setProducts(res.data)
      } catch (err) {
        console.error(err)
        setError("Failed to load products. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [categorie])

  // ✅ Fetch cart + wishlist when logged in
  
  
const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };
  // ✅ Add to cart (DB)
  const handleAddToCart = async (productId) => {
    try {
      if (!token) {
        navigate("/login")
        return
      }
      const product = products.find((p) => p.id === productId)
      const existProduct = cartItems.find((item) => item.id === productId)
      if (existProduct) {
        cartItems.map((item) => {
          if (item.id === productId) {
            item.quantity += 1
          }
          return item
        })
        setCartItems([...cartItems])
        localStorage.setItem("cart", JSON.stringify(cartItems))
      }
      else
      {const productAdded = { ...product, quantity: 1 }

  // build new array using current cartItems
  const updatedCart = [...cartItems, productAdded]

  // update state
  setCartItems(updatedCart)

  // update localStorage with fresh value
  localStorage.setItem("cart", JSON.stringify(updatedCart))
}

      
      toast.success("Product added to cart!")
      refreshCartCount(); // Update cart count in context

     
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add product to cart")
      console.error("Error adding to cart:", err)
    }
  }

  // ✅ Toggle wishlist (DB)
  const toggleWishlist = async (product) => {
    try {
      if (!token) {
        navigate("/login")
        return
      }

      const exists = wishlist.find((item) => item.product_id === product.id)

      if (exists) {
        await axios.delete(
          `http://localhost:5000/api/wishlist/${product.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        setWishlist(wishlist.filter((item) => item.product_id !== product.id))
        toast.info("Removed from wishlist")
      } else {
        await axios.post(
          "http://localhost:5000/api/wishlist",
          { productId: product.id },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        setWishlist([...wishlist, { ...product, product_id: product.id }])
        toast.success("Added to wishlist ❤️")
      }

      refreshWishlistCount()
    } catch (err) {
      console.error("❌ Failed to toggle wishlist", err)
      toast.error("Error updating wishlist")
    }
  }

  // ✅ UI
  if (loading) return <p className="text-center py-10">Loading products...</p>
  if (error) return <p className="text-center text-red-500 py-10">{error}</p>

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-12 text-center">
        <h1 className="text-3xl font-bold">Products in {categorie}</h1>
        <Link
          to="/categories"
          className="mt-4 inline-block px-4 py-2 bg-white text-purple-700 rounded-lg hover:bg-gray-100"
        >
          ← Back to Categories
        </Link>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {products.length === 0 ? (
          <p className="text-center text-slate-600">
            No products found in this category.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
              >
                {/* Image */}
                <div
                  onClick={() => handleProductClick(product.id)}
                  className="w-full h-64 overflow-hidden rounded-t-xl cursor-pointer">
                  <img
                  src={`http://localhost:5000${product.image_url[0] || '/uploads/placeholder.jpg'}`}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>

                  {/* Price + Stock */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-blue-600">
                      {product.price} TND
                    </span>
                    <span
                      className={`text-sm px-2 py-1 rounded-full ${
                        product.stock > 10
                          ? "bg-green-100 text-green-800"
                          : product.stock > 0
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {product.stock > 0 ? "In stock" : "Out of stock"}
                    </span>
                  </div>

                  {/* Buttons */}
                  <button
                    disabled={product.stock === 0}
                    onClick={() => handleAddToCart(product.id)}
                    className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                      product.stock === 0
                        ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5"
                    }`}
                  >
                    {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                  </button>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className="mt-2 text-red-500 hover:text-red-700"
                  >
                    {wishlist.some((item) => item.product_id === product.id)
                      ? "❤️"
                      : "🤍"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryProducts
