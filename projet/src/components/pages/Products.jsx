
"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import axios from "axios";
import { toast } from "react-toastify";

function Products() {
  const { token, refreshCartCount, refreshWishlistCount } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [wishlist, setWishlist] = useState({ product_id: [], products: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [priceRange, setPriceRange] = useState([0, 1000]);
   const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || [])


  // Fetch products and wishlist
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch products
        const productResponse = await axios.get("http://localhost:5000/api/products", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fetchedProducts = productResponse.data;
        setProducts(fetchedProducts);
        setFilteredProducts(fetchedProducts);

        // Calculate min and max prices
        if (fetchedProducts.length > 0) {
          const prices = fetchedProducts.map((p) => p.price);
          const calculatedMinPrice = Math.min(...prices);
          const calculatedMaxPrice = Math.max(...prices);
          setMinPrice(calculatedMinPrice);
          setMaxPrice(calculatedMaxPrice);
          setPriceRange([calculatedMinPrice, calculatedMaxPrice]);
        }

        // Fetch wishlist
        if (token) {
          const wishlistResponse = await axios.get("http://localhost:5000/api/wishlist", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setWishlist(wishlistResponse.data);
        }
      } catch (err) {
        setError("Failed to load products or wishlist. Please try again.");
        console.error("Error fetching data:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // Filter and sort products
  useEffect(() => {
    let filtered = [...products];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by price range
    filtered = filtered.filter((product) => product.price >= priceRange[0] && product.price <= priceRange[1]);

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, sortBy, priceRange]);

  // Navigate to product page
  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  // Add to cart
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

  // Toggle wishlist
  const toggleWishlist = async (productId) => {
    if (!token) {
      toast.error("Please log in to add to wishlist");
      navigate("/login");
      return;
    }

    try {
      const exists = wishlist.product_id.includes(parseInt(productId));
      if (exists) {
        await axios.delete(`http://localhost:5000/api/wishlist/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWishlist((prev) => ({
          ...prev,
          product_id: prev.product_id.filter((id) => id !== parseInt(productId)),
          products: prev.products.filter((p) => p.id !== productId),
        }));
        toast.info("Removed from wishlist");
      } else {
        await axios.post(
          "http://localhost:5000/api/wishlist",
          { productId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const product = products.find((p) => p.id === productId);
        setWishlist((prev) => ({
          ...prev,
          product_id: [...prev.product_id, parseInt(productId)],
          products: [...prev.products, product],
        }));
        toast.success("Added to wishlist ❤️");
      }
      refreshWishlistCount();
    } catch (err) {
      console.error("❌ Failed to update wishlist", err.response?.data || err.message);
      toast.error("Failed to update wishlist");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading products...</p>
        </div>
      </div>
    );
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
              <div
                onClick={() => handleProductClick(product.id)}
                className="w-full h-64 overflow-hidden rounded-t-xl cursor-pointer"
              >
                <img
                  src={`http://localhost:5000${product.image_url[0] || '/uploads/placeholder.jpg'}`}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Content Section */}
              <div className="p-6 flex flex-col flex-grow">
                {/* Product Name */}
                <h3
                  
                  className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {product.name}
                </h3>

                {/* Description */}
                <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                  {product.description || "No description available."}
                </p>

                {/* Price + Stock */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-blue-600">{product.price} TND</span>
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
                <div className="flex gap-2">
                  <button
                    disabled={product.stock === 0}
                    onClick={() => handleAddToCart(product.id)}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                      product.stock === 0
                        ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5"
                    }`}
                  >
                    {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="px-3 py-3 text-red-500 hover:text-red-700 transition"
                  >
                    {wishlist.product_id.includes(parseInt(product.id)) ? "❤️" : "🤍"}
                  </button>
                </div>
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
                setSearchTerm("");
                setPriceRange([minPrice, maxPrice]);
                setSortBy("name");
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
