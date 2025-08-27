"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { useAuth } from "../context/AuthContext.jsx"

function Orders() {
  const { token, refreshCartCount } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Popup states
  const [modalOpen, setModalOpen] = useState(false)
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  
  // Edit popup state
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [newQuantity, setNewQuantity] = useState(1)
  const [stockError, setStockError] = useState("")

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || []
    setCartItems(storedCart)
  }, [])

  useEffect(() => {
    if (!token) return
    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/carts", {
          headers: { Authorization: `Bearer ${token}` },
        })
        setOrders(res.data)
      } catch (err) {
        console.error("Error fetching orders:", err)
        setError("Failed to load past orders.")
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [token])

  const handleRemoveFromCart = (productId) => {
    const updatedCart = cartItems.filter((item) => item.id !== productId)
    setCartItems(updatedCart)
    localStorage.setItem("cart", JSON.stringify(updatedCart))
    refreshCartCount()
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setNewQuantity(item.quantity)
    setStockError("")
    setEditModalOpen(true)
  }

  const handleUpdateQuantity = () => {
    if (newQuantity <= 0) {
      setStockError("Quantity must be at least 1")
      return
    }

    if (newQuantity > editingItem.stock) {
      setStockError(`Only ${editingItem.stock} items available in stock`)
      return
    }

    const updatedCart = cartItems.map(item =>
      item.id === editingItem.id
        ? { ...item, quantity: parseInt(newQuantity) }
        : item
    )

    setCartItems(updatedCart)
    localStorage.setItem("cart", JSON.stringify(updatedCart))
    refreshCartCount()
    setEditModalOpen(false)
    setEditingItem(null)
    setNewQuantity(1)
  }

  const calculateCartTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handlePostOrder = async () => {
    if (!phone || !address) {
      alert("Please enter phone and address")
      return
    }
    if (cartItems.length === 0) return

    const orderData = {
      items: cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount: calculateCartTotal(),
      status: "pending",
      phone,
      address
    }

    try {
      await axios.post("http://localhost:5000/api/carts", orderData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      localStorage.removeItem("cart")
      setCartItems([])
      refreshCartCount()
      setModalOpen(false)
      setPhone("")
      setAddress("")

      const res = await axios.get("http://localhost:5000/api/carts", {
        headers: { Authorization: `Bearer ${token}` },
      })
      setOrders(res.data)
    } catch (err) {
      console.error("Error posting order:", err)
      setError("Failed to place order.")
    }
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-500">{error}</p>

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* CART SECTION */}
     

      {/* PAST ORDERS SECTION */}
      <h2 className="text-2xl font-bold mt-12 mb-6">My Past Orders</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No past orders found.</p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">
                    Order #{order.id}
                  </h3>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    order.status === 'completed' 
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-lg font-bold">{order.total_amount} TND</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                <div>
                  <p><strong>Phone:</strong> {order.phone || "N/A"}</p>
                  <p><strong>Address:</strong> {order.address || "N/A"}</p>
                </div>
                <div>
                  <p><strong>Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-2">Items:</h4>
                <ul className="space-y-2">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-sm">
                      <span>{item.name} (x{item.quantity})</span>
                      <span>{(item.price * item.quantity).toFixed(2)} TND</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders