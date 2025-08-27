"use client"

import { useEffect, useState } from "react"
import { useAuth } from "./context/AuthContext.jsx"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"

// Icons
import { Search, ShoppingCart, User, X, Menu, Heart, Bell, ChevronDown, Home, Grid, Package, Settings, LogOut, Star, Tag, Award, Zap } from "lucide-react"

function Header() {
  const { token, logout, cartCount, setCartCount, user } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/products/categories")
        setCategories(res.data)
      } catch (err) {
        console.error("Error fetching categories:", err)
      }
    }

    fetchCategories()
  }, [])

  useEffect(() => {
    const fetchCartCount = async () => {
      if (!token) {
        setCartCount(0)
        return
      }
      try {
        const res = await axios.get("http://localhost:5000/api/carts", {
          headers: { Authorization: `Bearer ${token}` },
        })
        setCartCount(res.data.length)
      } catch (err) {
        console.error("Error fetching cart count:", err)
        setCartCount(0)
      }
    }
    fetchCartCount()
  }, [token, setCartCount])
 
  const handleLogout = () => {
    logout()
    navigate("/login")
    setDropdownOpen(false)
    setMobileMenuOpen(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <>
      {/* Top announcement bar - Matching home page gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white text-xs py-1.5 px-4 text-center">
        🎉 Free shipping on orders over $50! Limited time offer.
      </div>

      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <div className="w-full px-4 sm:px-6 lg:px-8">

          {/* First row: logo, search, user actions */}
          <div className="flex items-center justify-between h-16">
            {/* Logo and Mobile Menu */}
            <div className="flex items-center">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden mr-3 p-2 rounded-md text-gray-700 hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <Link to="/" className="flex items-center space-x-2">
                <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-1.5 rounded">
                  <span className="text-white font-bold text-xl">SH</span>
                </div>
                <span className="text-xl font-bold text-gray-900 hidden sm:block">ShopHub</span>
              </Link>
            </div>

            {/* Search Bar (center) */}
            <div className="hidden md:flex flex-1 mx-4 max-w-2xl">
              <form onSubmit={handleSearch} className="relative w-full">
                <input
                  type="text"
                  placeholder="Search for products, brands and categories..."
                  className="w-full pl-4 pr-12 py-2.5 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 p-1.5 rounded-full hover:bg-blue-700 transition-colors"
                >
                  <Search className="w-4 h-4 text-white" />
                </button>
              </form>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3">
              {/* Wishlist */}
              {token && (
                <Link to="/wishlist" className="p-2 text-gray-700 hover:text-blue-600 relative hidden sm:block">
                  <Heart className="w-5 h-5" />
                </Link>
              )}
              
              {/* Notifications */}
              {token && (
                <button className="p-2 text-gray-700 hover:text-blue-600 relative hidden md:block">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
                </button>
              )}
              
              {/* Cart */}
              {token && (
                <Link to="/cart" className="p-2 text-gray-700 hover:text-blue-600 relative">
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              
              {/* User */}
              {token ? (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 p-2 text-gray-700 hover:text-blue-600"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center border border-blue-200">
                      <span className="text-blue-600 font-medium text-sm">
                        {user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
                      </span>
                    </div>
                    <span className="hidden lg:block text-sm font-medium">{user?.name || "User"}</span>
                    <ChevronDown className="w-4 h-4 hidden lg:block" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute z-50 right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl py-2">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user?.name || "User"}</p>
                        <p className="text-xs text-gray-500">{user?.email || ""}</p>
                      </div>
                      
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                      
                      <Link
                        to="/orders"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <Package className="w-4 h-4 mr-2" />
                        My Orders
                      </Link>
                      
                      {user?.role === "admin" && (
                        <Link
                          to="/admin"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Admin Dashboard
                        </Link>
                      )}
                      
                      <hr className="my-2 border-gray-100" />
                      
                      <button 
                        onClick={handleLogout}
                        className="flex items-center w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 text-sm"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex space-x-2">
                  <Link to="/login" className="px-3 py-1.5 text-sm text-gray-700 hover:text-blue-600 hidden sm:block">
                    Sign In
                  </Link>
                  <Link to="/register" className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-full hover:bg-blue-700 transition">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Second row: categories navigation */}
          <div className="hidden md:flex items-center justify-between h-12 border-t border-gray-100">
            <div className="flex items-center">
              <button 
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md mr-4 hover:bg-blue-700 transition-colors"
                onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
              >
                <Menu className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">All Categories</span>
                <ChevronDown className="w-4 h-4 ml-2" />
              </button>

              <nav className="flex space-x-6">
                <Link to="/home" className="text-sm font-medium text-gray-700 hover:text-blue-600 py-2 transition-colors">
                  Home
                </Link>
                {categories.map(category => (
                  <Link key={category.id} to={`/products/category/${category.id}`} className="text-sm font-medium text-gray-700 hover:text-blue-600 py-2 transition-colors">
                    {category.name}
                  </Link>
                ))}
                <Link to="/products" className="text-sm font-medium text-gray-700 hover:text-blue-600 py-2 transition-colors">
                  Products
                </Link>
                <Link to="/deals" className="text-sm font-medium text-gray-700 hover:text-blue-600 py-2 transition-colors flex items-center">
                  <Tag className="w-4 h-4 mr-1 text-blue-600" />
                  Today's Deals
                </Link>
                {user?.role === "admin" && (
                  <Link to="/admin" className="text-sm font-medium text-amber-600 hover:text-amber-700 py-2 transition-colors">
                    Admin
                  </Link>
                )}
              </nav>
            </div>

            <div className="text-xs text-gray-500">
              <span className="hidden lg:inline">Customer Support: </span>
              <span className="font-medium">1-800-SHOPHUB</span>
            </div>
          </div>
        </div>

        {/* Category dropdown menu */}
        {categoryMenuOpen && (
          <div className="absolute left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 hidden md:block">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="grid grid-cols-5 gap-4">
                {categories.map(category => (
                  <Link 
                    key={category.id} 
                    to={`/products/category/${category.id}`}
                    className="flex items-center p-3 rounded-lg hover:bg-blue-50 transition-colors"
                    onClick={() => setCategoryMenuOpen(false)}
                  >
                    <div className="bg-blue-100 p-2 rounded-md text-blue-600 mr-3">
                      {category.icon}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-50 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 md:hidden`}>
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setMobileMenuOpen(false)}></div>
        
        <div className="relative bg-white w-full h-full overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-1.5 rounded">
                <span className="text-white font-bold text-xl">SH</span>
              </div>
              <span className="text-xl font-bold text-gray-900">ShopHub</span>
            </div>
            
            <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
              <X className="w-5 h-5 text-gray-700" />
            </button>
          </div>
          
          {/* Mobile search */}
          <div className="p-4 border-b border-gray-200 md:hidden">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-4 pr-10 py-2.5 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
          
          <div className="p-4 border-b border-gray-200">
            {token ? (
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center border border-blue-200">
                  <span className="text-blue-600 font-medium text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || <User className="w-5 h-5" />}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{user?.name || "User"}</p>
                  <p className="text-xs text-gray-500">View your profile</p>
                </div>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link 
                  to="/login" 
                  className="flex-1 text-center px-4 py-2 text-gray-700 border border-gray-300 rounded-lg text-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="flex-1 text-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
          
          <nav className="p-4 space-y-1">
            <Link
              to="/home"
              className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home className="w-5 h-5 mr-3" />
              Home
            </Link>

            <Link
              to="/categories"
              className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Grid className="w-5 h-5 mr-3" />
              Categories
            </Link>

            <Link
              to="/products"
              className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Package className="w-5 h-5 mr-3" />
              Products
            </Link>
            
            <Link
              to="/deals"
              className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Tag className="w-5 h-5 mr-3" />
              Today's Deals
            </Link>
            
            {token && (
              <>
                <Link
                  to="/wishlist"
                  className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Heart className="w-5 h-5 mr-3" />
                  Wishlist
                </Link>
                
                <Link
                  to="/orders"
                  className="flex items-center px-3 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Package className="w-5 h-5 mr-3" />
                  My Orders
                </Link>
              </>
            )}

            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="flex items-center px-3 py-3 text-amber-700 hover:bg-amber-50 rounded-lg transition-all font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Settings className="w-5 h-5 mr-3" />
                Admin Dashboard
              </Link>
            )}
          </nav>
          
          {/* Categories in mobile menu */}
          <div className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Categories</h3>
            <div className="space-y-1">
              {categories.map(category => (
                <Link
                  key={category.id}
                  to={`/products/category/${category.id}`}
                  className="flex items-center px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-lg transition-all text-sm"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="bg-blue-100 p-1.5 rounded-md text-blue-600 mr-3">
                    {category.icon}
                  </div>
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
          
          {token && (
            <div className="p-4 border-t border-gray-200">
              <button 
                onClick={handleLogout}
                className="flex items-center w-full px-3 py-3 text-blue-600 hover:bg-blue-50 rounded-lg font-medium"
              >
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Header