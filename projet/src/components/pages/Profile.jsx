"use client"
import { useState, useEffect } from "react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

export default function Profile() {
  const { token, user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState("info")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [message] = useState("")

  // Données dynamiques (API)
  const [addresses] = useState([])
  const [orders, setOrders] = useState([])

  const navigate = useNavigate()
  console.log("user :",user)
  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const [ ordersRes] = await Promise.all([
          axios.get("http://localhost:5000/api/carts", { headers: { Authorization: `Bearer ${token}` } }),
        ])

        setOrders(ordersRes.data)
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
    <div className="min-h-screen bg-gradient-to-br  p-6">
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
            { key: "addresses", label: "Addresses" },
            { key: "wishlist", label: "Wishlist" },
            { key: "orders", label: "Orders" },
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
          {activeTab === "info" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Personal Info</h2>
              <p><strong>Name:</strong> {user?.name}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Joined:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
            </div>
          )}

          {activeTab === "addresses" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Addresses</h2>
              {addresses.length === 0 ? (
                <p>No addresses found.</p>
              ) : (
                <ul className="space-y-2">
                  {addresses.map((addr) => (
                    <li key={addr.id} className="border p-3 rounded-lg">
                      {addr.street}, {addr.city}, {addr.country}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === "wishlist" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Wishlist</h2>
              {wishlist.length === 0 ? (
                <p>No favorite items yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlist.map((item) => (
                    <div key={item.id} className="bg-white shadow rounded-lg p-4">
                      <h3 className="font-bold">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.price} TND</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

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
                      <p>Status: {order.status}</p>
                      <p>Total: {order.total} TND</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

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
