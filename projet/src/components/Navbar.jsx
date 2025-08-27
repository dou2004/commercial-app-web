"use client"

import { useEffect, useState } from "react"
import { useAuth } from "./context/AuthContext.jsx"
import { Link } from "react-router-dom"
import { Menu, X } from "lucide-react"

function Sidebar() {
  const { token, cartCount, refreshCartCount, user } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Refresh cart count when component mounts and when token changes
  useEffect(() => {
    refreshCartCount();
  }, [token, refreshCartCount]);

  // Optional: Listen for storage events to update cart count in real-time
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "cart") {
        refreshCartCount();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [refreshCartCount]);

  return (
    <>
      {/* 🔘 Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-md border border-slate-200"
      >
        <Menu className="w-6 h-6 text-slate-700" />
      </button>

      {/* 🌐 Sidebar */}
      <aside
        className={`bg-gradient-to-b from-slate-50 to-white shadow-xl fixed top-0 left-0 h-screen w-64 border-r border-slate-200 flex flex-col z-40 backdrop-blur-sm transform transition-transform duration-300
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} 
          md:translate-x-0`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-white/80 backdrop-blur-sm flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            ShopHub
          </h1>

          {/* ❌ Close button for mobile */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100"
          >
            <X className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-col p-6 space-y-2 flex-1">
          <Link
            to="/home"
            className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
            Home
          </Link>

          <Link
            to="/categories"
            className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
            Categories
          </Link>

          <Link
            to="/products"
            className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
            Products
          </Link>

          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="group flex items-center px-4 py-3 text-slate-700 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-amber-100"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-amber-500 transition-colors"></span>
              Admin
            </Link>
          )}
        </nav>

        {/* Cart Section - Always visible if user is logged in */}
        
      </aside>
    </>
  )
}

export default Sidebar