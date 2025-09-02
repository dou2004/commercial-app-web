"use client"
import { useState, useEffect } from "react"
import axios from "axios"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify";

export default function Profile() {
  const { token, user, logout, wishlistCount,setUser } = useAuth()
  const [activeTab, setActiveTab] = useState("info")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [message] = useState("")
  const [editMode, setEditMode] = useState(false)
const [formData, setFormData] = useState({
  name: user?.name || "",
  email: user?.email || "",
  createdAt: user?.createdAt || "",
})


  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])

  const navigate = useNavigate()
    useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/wishlist", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setWishlist(res.data); // Expecting { product_id: [], products: [] }
      } catch (err) {
        console.error("❌ Failed to fetch wishlist", err.response?.data || err.message);
        toast.error("Failed to load wishlist");
      }
    };

    if (token) fetchWishlist();
  }, [token]);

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
    const handleRemove = (id) => {
    // Filter out the removed product
    const updated = wishlist.filter((item) => item.id !== id)

    // Update state
    setWishlist(updated)

    
   

  }
  const handleSave = async () => {
  try {
    const res = await axios.put(
      `http://localhost:5000/api/users/${user.id}`, // Adjust base URL if needed
      {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`, // if you're using JWT
        },
      }
    )

    // Update local user state after success
    setUser(res.data)
    setEditMode(false)
  } catch (err) {
    console.error("Error updating user:", err)
    alert("Failed to update profile")
  }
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

    {editMode ? (
      <div className="space-y-3">
        <div>
          <label className="block text-sm">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border rounded-lg p-2"
          />
        </div>
        <div>
          <label className="block text-sm">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full border rounded-lg p-2"
          />
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Save
          </button>
          <button
            onClick={() => setEditMode(false)}
            className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    ) : (
      <div className="space-y-2">
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p>
          <strong>Joined:</strong>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
        </p>

        <button
          onClick={() => {
            setFormData({
              name: user?.name || "",
              email: user?.email || "",
              phone: user?.phone || "",
              address: user?.address || "",
              createdAt: user?.createdAt || "",
            })
            setEditMode(true)
          }}
          className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Edit
        </button>
      </div>
    )}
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
          {wishlist.products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
            >
              {/* Product image */}
              <div className="w-full h-64 overflow-hidden rounded-t-xl">
                <img
                  src={`http://localhost:5000${product.image_url}`}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Product info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 truncate">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-blue-600 font-bold">{product.price} TND</span>
                  <button
                    className="text-red-500 hover:text-red-600 transition"
                    onClick={() => handleRemove(product.id)}
                  >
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
