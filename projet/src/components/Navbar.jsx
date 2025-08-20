"use client"

import { useEffect, useState } from "react"
import { useAuth } from "./context/AuthContext.jsx"
import {Link,useNavigate} from "react-router-dom"

import axios from "axios"

function Sidebar() {
  const { token, logout, cartCount, setCartCount, user } = useAuth()
  const navigate = useNavigate()


  useEffect(() => {
    const fetchCartCount = async () => {
      if (!token) {
        setCartCount(0)
        return
      }
      try {
        const res = await axios.get("http://localhost:5000/api/orders", {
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



  return (
    <aside className="bg-gradient-to-b from-slate-50 to-white shadow-xl fixed top-0 left-0 h-screen w-64 border-r border-slate-200 flex flex-col z-50 backdrop-blur-sm">
      <div className="p-6 border-b border-slate-100 bg-white/80 backdrop-blur-sm">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          ShopHub
        </h1>
        <p className="text-xs text-slate-500 mt-1">Your shopping destination</p>
      </div>

      <nav className="flex flex-col p-6 space-y-2 flex-1">
        <Link
          to="/home"
          className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
        >
          <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
          Home
        </Link>

        <Link
          to="/categories"
          className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
        >
          <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
          Categories
        </Link>

        <Link
          to="/products"
          className="group flex items-center px-4 py-3 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-indigo-100"
        >
          <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-indigo-500 transition-colors"></span>
          Products
        </Link>

        {user?.role === "admin" && (
          <Link
            to="/admin"
            className="group flex items-center px-4 py-3 text-slate-700 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-200 font-medium border border-transparent hover:border-amber-100"
          >
            <span className="w-2 h-2 bg-slate-400 rounded-full mr-3 group-hover:bg-amber-500 transition-colors"></span>
            Admin
          </Link>
        )}
      </nav>

      {token && (
        <div className="p-6 border-t border-slate-100 bg-white/50 backdrop-blur-sm">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <span className="text-indigo-600 font-semibold text-sm">🛒</span>
              </div>
              <div>
                <Link to="/orders">
                  <p className="text-xs text-slate-500 font-medium">Cart Items</p>
                  <p className="text-lg font-bold text-slate-800">{cartCount}</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
