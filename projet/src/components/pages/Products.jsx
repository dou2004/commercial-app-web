"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"
import axios from "axios"
import { toast } from "react-toastify"

function Products() {
  const { token,refreshCartCount,refreshWishlistCount } = useAuth()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [cartMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [minPrice, setMinPrice] = useState(0) // Initialize with fallback
  const [maxPrice, setMaxPrice] = useState(1000) // Initialize with fallback
  const [priceRange, setPriceRange] = useState([0, 1000]) // Initialize with fallback

  if (!localStorage.getItem("cart")) localStorage.setItem("cart", JSON.stringify([]))
  const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || [])
// Wishlist
if (!localStorage.getItem("wishlist")) localStorage.setItem("wishlist", JSON.stringify([]))
const [wishlist, setWishlist] = useState(JSON.parse(localStorage.getItem("wishlist")) || [])
const toggleWishlist = (product) => {
  const exists = wishlist.find((item) => item.id === product.id)

  let updatedWishlist
  if (exists) {
    // remove if already there
    updatedWishlist = wishlist.filter((item) => item.id !== product.id)
    toast.info("Removed from wishlist")
  } else {
    // add if not in wishlist
    updatedWishlist = [...wishlist, product]
    toast.success("Added to wishlist ❤️")
    refreshWishlistCount()
  }

  setWishlist(updatedWishlist)
  localStorage.setItem("wishlist", JSON.stringify(updatedWishlist))
  refreshWishlistCount()
}

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await axios.get("http://localhost:5000/api/products")
        const fetchedProducts = response.data
        console.log(response.data)
        setProducts(fetchedProducts)
        setFilteredProducts(fetchedProducts)

        // Calculate min and max prices from fetched products
        if (fetchedProducts.length > 0) {
          const prices = fetchedProducts.map((p) => p.price)
          const calculatedMinPrice = Math.min(...prices)
          const calculatedMaxPrice = Math.max(...prices)
          setMinPrice(calculatedMinPrice)
          setMaxPrice(calculatedMaxPrice)
          setPriceRange([calculatedMinPrice, calculatedMaxPrice]) // Set priceRange to real min/max
        } else {
          // Fallback if no products are available
          setMinPrice(0)
          setMaxPrice(1000)
          setPriceRange([0, 1000])
        }
      } catch (err) {
        setError("Failed to load products. Please try again.")
        console.error("Error fetching products:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  useEffect(() => {
    let filtered = [...products]

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by price range
    filtered = filtered.filter((product) => product.price >= priceRange[0] && product.price <= priceRange[1])

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price
        case "price-high":
          return b.price - a.price
        case "name":
        default:
          return a.name.localeCompare(b.name)
      }
    })

    setFilteredProducts(filtered)
  }, [products, searchTerm, sortBy, priceRange])

  const handleAddToCart = async (productId) => {
    try {
      if (!token) {
        navigate("/login")
        return
      }
      const product = products.find((p) => p.id === productId)
      const existProduct = cartItems.find((item) => item.id === productId)
      if (existProduct) {
        const updatedCart = cartItems.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        )
        setCartItems(updatedCart)
        localStorage.setItem("cart", JSON.stringify(updatedCart))
      } else {
        const productAdded = { ...product, quantity: 1 }
        const updatedCart = [...cartItems, productAdded]
        setCartItems(updatedCart)
        localStorage.setItem("cart", JSON.stringify(updatedCart))
      }

    toast.success("Product added to cart!")
    refreshCartCount(); // Update cart count in context

    } catch (err) {
      setError(err.response?.data?.error || "Failed to add product to cart")
      console.error("Error adding to cart:", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 px-2 sm:px-4 md:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-12 z-0">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">Our Products</h1>
          <p className="text-xl mb-8 opacity-90">Discover our amazing collection of high-quality products</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
          </div>
        )}

        {cartMessage && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-r-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {cartMessage}
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Search Products</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or description..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price (Low to High)</option>
                <option value="price-high">Price (High to Low)</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Price Range: {priceRange[0]}TND - {priceRange[1]}TND
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min={minPrice}
                  max={maxPrice}
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number.parseInt(e.target.value), priceRange[1]])}
                  className="flex-1"
                />
                <input
                  type="range"
                  min={minPrice}
                  max={maxPrice}
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number.parseInt(e.target.value)])}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  {filteredProducts.map((product) => (
    <div
      key={product.id}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
    >
      {/* Image Section */}
      <div className="aspect-w-1 aspect-h-1 overflow-hidden rounded-t-xl">
        <img
          src={`http://localhost:5000${product.image_url}`}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Content Section */}
      <div className="p-6 flex flex-col flex-grow">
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

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-slate-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No products found</h3>
            <p className="text-slate-600 mb-4">Try adjusting your search criteria or filters.</p>
            <button
              onClick={() => {
                setSearchTerm("")
                setPriceRange([minPrice, maxPrice])
                setSortBy("name")
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Products