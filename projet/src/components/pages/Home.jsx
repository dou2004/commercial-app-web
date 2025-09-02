"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { toast } from "react-toastify"

function Home() {
  const { token, user,refreshCartCount,refreshWishlistCount} = useAuth()
  const [products, setProducts] = useState([])
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState("")
  const [cartMessage, setCartMessage] = useState("")
  const [loading, setLoading] = useState(true)
    if (!localStorage.getItem("cart")) localStorage.setItem("cart", JSON.stringify([]));
  const navigate = useNavigate()
 const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || [])
const [wishlist,setWishlist]=useState([])
const toggleWishlist = async (product) => {
  if (!token) {
    navigate("/login")
    return
  }

  try {
    const exists = wishlist.find((item) => item.id === product.id)

    if (exists) {
      // Remove from DB
      await axios.delete(`http://localhost:5000/api/wishlist/${product.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setWishlist((prev) => prev.filter((item) => item.id !== product.id))
      toast.info("Removed from wishlist")
    } else {
      // Add to DB
      await axios.post(
        "http://localhost:5000/api/wishlist",
        { productId: product.id },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setWishlist((prev) => [...prev, product])
      toast.success("Added to wishlist ❤️")
    }

    refreshWishlistCount()
  } catch (err) {
    console.error("❌ Failed to update wishlist:", err)
    toast.error("Failed to update wishlist")
  }
}
useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/products");
      const responseCategories = await axios.get("http://localhost:5000/api/products/categories");
      const allProducts = response.data;
      const allCategories = responseCategories.data;
      setProducts(allProducts);
      setFeaturedProducts(allProducts.slice(0, 4));
      setCategories(allCategories); // Store all categories
    } catch (err) {
      setError("Failed to load products. Please try again.");
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);
const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };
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

      setTimeout(() => setCartMessage(""), 3000)
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add product to cart")
      console.error("Error adding to cart:", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading amazing products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-12 z-0">
        <div className="max-w-6xl mx-auto text-center relative">
          <h1 className="text-4xl font-bold mb-4">Discover Amazing Products</h1>
          <p className="text-xl mb-8 opacity-90">
            Premium quality items at unbeatable prices. Limited time offers available now!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/products")}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Shop Now
            </button>
            <button
              onClick={() => navigate("/categories")}
              className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Browse Categories
            </button>
          </div>
        </div>
 <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -translate-y-32"></div>
  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full translate-y-24"></div>
      </div>

      {user && (
        <div className="w-full px-6 mb-8">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800">Welcome back, {user?.name ?? "User"}! 🎉</p>
          </div>
        </div>
      )}

      {error && (
        <div className="w-full px-6 mb-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      )}

      {cartMessage && (
        <div className="w-full px-6 mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-600">{cartMessage}</p>
          </div>
        </div>
      )}

      <section className="w-full px-6 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Featured Products</h2>
          <p className="text-gray-600">Hand-picked items just for you</p>
        </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  {featuredProducts.map((product) => (
    <div
      key={product.id}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
    >
      {/* Image Section */}
     <div onClick={() => handleProductClick(product.id)}
      className="w-full h-100 overflow-hidden rounded-t-xl">
  <img
    src={`http://localhost:5000${product.image_url[0] || '/uploads/placeholder.jpg'}`}
    alt={product.name}
    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
  />
</div>


      {/* Content Section */}
      <div
      
       className="p-6 flex flex-col flex-grow">
        {/* Product Name */}
        <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {/* Description */}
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

        {/* Add to Cart Button */}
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
  className="text-red-500 hover:text-red-700"
>
  {wishlist.some((item) => item.id === product.id) ? "❤️" : "🤍"}
</button>
      </div>
    </div>
  ))}
</div>
      </section>

      <section className="bg-gray-50 py-16 mb-16">
  <div className="w-full px-6">
    <div className="text-center mb-12">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Shop by Category</h2>
      <p className="text-gray-600">Find exactly what you're looking for</p>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {categories.map((category, index) => {
        // Define a list of emojis/icons for categories (extend as needed)
        const categoryIcons = [
         // Art
          // Add more emojis/icons as needed
        ];
        // Assign icon based on index, loop back if more categories than icons
        const icon = categoryIcons[index % categoryIcons.length];

        // return (
        //   <button
        //     key={category.id || `category-${index}`} // Use category.id if available, fallback to index
        //     onClick={() => navigate(`/products/category/${category.id}`)} // Navigate to specific category
        //     className="bg-white rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-300 group"
        //   >
        //     <div className="text-3xl mb-3">{icon}</div>
        //     <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
        //       {category.name || category} {/* Handle both object and string cases */}
        //     </h3>
        //   </button>
        // );
      })}
    </div>
  </div>
</section>

      <section className="w-full px-6 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Recommended for You</h2>
          <p className="text-gray-600">Based on your browsing history</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.slice(4, 10).map((product) => (
            <div
              key={product.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div 
                onClick={() => handleProductClick(product.id)}
                className="flex-1">
                  <h3 className="font-bold text-lg mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-blue-600">{product.price} TND</span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          product.stock > 10
                            ? "bg-green-100 text-green-800"
                            : product.stock > 0
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}>
                      {product.stock > 0 ? ` in stock` : "Out of stock"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(product.id)}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                {product.stock === 0 ? "Unavailable" : "Add to Cart"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Shopping?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied customers and discover amazing deals today
          </p>
          <button
            onClick={() => navigate("/products")}
            className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            View All Products
          </button>
        </div>
      </section>
    </div>
  )
}

export default Home
