"use client"
import { useState, useEffect } from "react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

export default function Profile() {
  const { token, user, logout, wishlistCount, cartCount } = useAuth()
  const [activeTab, setActiveTab] = useState("info")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [message] = useState("")

  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)

        // ✅ Fetch orders from API
        const [ordersRes] = await Promise.all([
          axios.get("http://localhost:5000/api/carts", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        setOrders(ordersRes.data)

        // ✅ Load wishlist from localStorage
        const storedWishlist = JSON.parse(localStorage.getItem("wishlist")) || []
        setWishlist(storedWishlist)

        // ✅ Load addresses (later from API, for now from localStorage if exists)
        const storedAddresses = JSON.parse(localStorage.getItem("addresses")) || []
        setAddresses(storedAddresses)

      } catch (err) {
        setError("Failed to load profile data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token, navigate])

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br p-6">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl p-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">{error}</div>}
        {message && <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-4">{message}</div>}

        {/* Tabs */}
        <div className="flex gap-4 border-b pb-2 mb-6">
          {[
            { key: "info", label: "Personal Info" },
            { key: "wishlist", label: `Wishlist (${wishlistCount})` },
            { key: "orders", label: `Orders (${orders.length})` },

            { key: "settings", label: "Settings" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg transition-all ${
                activeTab === tab.key
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="mt-4">
          {/* Info */}
          {activeTab === "info" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Personal Info</h2>
              <p><strong>Name:</strong> {user?.name}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Joined:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
            </div>
          )}

          

          {/* Wishlist */}
         {activeTab === "wishlist" && (
  <div className="p-4 bg-gray-50 rounded-lg">
    <h2 className="text-2xl font-semibold mb-6 text-gray-800">My Wishlist</h2>
    {wishlist.length === 0 ? (
      <p className="text-gray-500 text-sm">You haven't added any favorite items yet.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlist.map((item, i) => (
          <div
            key={i}
            className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
          >
            {/* Image placeholder or actual image */}
            <div className="aspect-w-1 aspect-h-1 overflow-hidden rounded-t-xl">
        <img
          src={`http://localhost:5000${item.image_url}`}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-2 truncate">{item.name}</h3>
              <div className="flex items-center justify-between">
                <span className="text-blue-600 font-bold">{item.price} TND</span>
                <button className="text-red-500 hover:text-red-600 transition">
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
 

          {/* Orders */}
          {activeTab === "orders" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">My Orders</h2>
              {orders.length === 0 ? (
                <p>No orders yet.</p>
              ) : (
                <ul className="space-y-3">
                  {orders.map((order) => (
                    <li key={order.id} className="border p-3 rounded-lg">
                      <p><strong>Order #{order.id}</strong></p>
                      <ul className="list-disc pl-5">
                        {order.items.map((item, idx) => (
                          <li key={idx}>
                            {item.name} (x{item.quantity})
                          </li>
                        ))}
                      </ul>
                      <p>Status: {order.status}</p>
                      <p>Total: {order.total_amount} TND</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Settings */}
          {activeTab === "settings" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Settings</h2>
              <ul className="space-y-2">
                <li>Change Password (coming soon)</li>
                <li>Notifications (coming soon)</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
