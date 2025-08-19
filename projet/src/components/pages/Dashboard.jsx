"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import axios from "axios"


function Dashboard() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const ordersResponse = await axios.get("http://localhost:5000/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        })

        const ordersData = ordersResponse.data
        setOrders(ordersData)

        // Calculate stats
        const totalOrders = ordersData.length
        const pendingOrders = ordersData.filter((order) => order.status === "pending").length
        const completedOrders = ordersData.filter((order) => order.status === "completed").length
        const totalSpent = ordersData.reduce((sum, order) => sum + (order.total || 0), 0)

        setStats({
          totalOrders,
          pendingOrders,
          completedOrders,
          totalSpent,
        })
      } catch (err) {
        setError("Failed to load dashboard data. Please try again.")
        console.error("Error fetching dashboard data:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [token, navigate])

  const handleCancelOrder = async (orderId) => {
    try {
      await axios.delete(`http://localhost:5000/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      // Refresh orders
      setOrders(orders.filter((order) => order.id !== orderId))

      // Update stats
      const updatedOrders = orders.filter((order) => order.id !== orderId)
      const totalOrders = updatedOrders.length
      const pendingOrders = updatedOrders.filter((order) => order.status === "pending").length
      const completedOrders = updatedOrders.filter((order) => order.status === "completed").length
      const totalSpent = updatedOrders.reduce((sum, order) => sum + (order.total || 0), 0)

      setStats({
        totalOrders,
        pendingOrders,
        completedOrders,
        totalSpent,
      })
    } catch (err) {
      setError("Failed to cancel order. Please try again.")
      console.error("Error canceling order:", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      

         {/* Sidebar */}
<div className="w-64 bg-white shadow-sm border-r border-slate-200 p-6">
  <div className="mb-8">
    <h1 className="text-2xl font-bold text-slate-800">Thynk Unlimited</h1>
    <p className="text-slate-600 text-sm mt-1">Combined learning</p>
  </div>

  <nav className="space-y-2">
    <button
      className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
        activeTab === 'home' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
      onClick={() => setActiveTab('home')}
    >
      Home
    </button>

    <button
      className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
        activeTab === 'categories' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
      onClick={() => setActiveTab('categories')}
    >
      Categories
    </button>

    <button
      className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
        activeTab === 'products' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
      onClick={() => setActiveTab('products')}
    >
      Products
    </button>

    <button
      className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
        activeTab === 'about' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
      onClick={() => setActiveTab('about')}
    >
      About Us
    </button>

    <button
      className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
        activeTab === 'contact' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
      }`}
      onClick={() => setActiveTab('contact')}
    >
      Contact Us
    </button>
  </nav>
</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">Dashboard Stats</h2>
              <ul className="space-y-4">
                <li className="flex justify-between">
                  <span>Total Orders:</span>
                  <span>{stats.totalOrders}</span>
                </li>
                <li className="flex justify-between">
                  <span>Pending Orders:</span>
                  <span>{stats.pendingOrders}</span>
                </li>
                <li className="flex justify-between">
                  <span>Completed Orders:</span>
                  <span>{stats.completedOrders}</span>
                </li>
                <li className="flex justify-between">
                  <span>Total Spent:</span>
                  
                </li>
              </ul>
            </div>

            {/* Orders List */}
            <div className="bg-white p-6 rounded-lg shadow-sm col-span-1 md:col-span-2 lg:col-span-3">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">My Orders</h2>
              {orders.length === 0 ? (
                <p className="text-slate-600">No orders found.</p>
              ) : (
                <table className="min-w-full divide-y divide-slate-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-6"></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      
    
  )
}

export default Dashboard;