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

  // Popup state
  const [modalOpen, setModalOpen] = useState(false)
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || []
    setCartItems(storedCart)
  }, [])

  useEffect(() => {
    if (!token) return
    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/orders", {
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

  const calculateCartTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  // Place order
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
      await axios.post("http://localhost:5000/api/orders", orderData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      localStorage.removeItem("cart")
      setCartItems([])
      refreshCartCount()
      setModalOpen(false)
      setPhone("")
      setAddress("")

      const res = await axios.get("http://localhost:5000/api/orders", {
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
    <div className="p-6">
      {/* CART SECTION */}
      <h2 className="text-2xl font-bold mb-4">My Cart</h2>
      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          <ul className="space-y-3">
            {cartItems.map((item) => (
              <li key={item.id} className="flex justify-between border-b pb-2">
                <span>{item.name} (x{item.quantity})</span>
                <span>{item.price * item.quantity} TND</span>
                
                <button
                  onClick={() => handleRemoveFromCart(item.id)}
                  className="text-red-500 hover:underline ml-4"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-semibold">Total: {calculateCartTotal().toFixed(2)} TND</p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Place Order
          </button>
        </div>
      )}

      {/* POPUP CONFIRMATION */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Confirm Your Order</h2>

            <div className="mb-4 max-h-40 overflow-y-auto border p-2">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm mb-1">
                  <span>{item.name} (x{item.quantity})</span>
                  <span>{item.price * item.quantity} TND</span>
                </div>
              ))}
            </div>
            <p className="font-semibold mb-4">Total: {calculateCartTotal()} TND</p>

            <input
              type="text"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border rounded p-2 mb-2"
            />
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border rounded p-2 mb-4"
            />

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handlePostOrder}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAST ORDERS SECTION */}
      <h2 className="text-2xl font-bold mt-10 mb-4">My Past Orders</h2>
      {orders.length === 0 ? (
        <p>No past orders found.</p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border p-4 rounded shadow-sm">
              <h3 className="font-semibold">
                Order #{order.id} - {order.status}
              </h3>
              <p>Total: {order.total_amount} TND</p>
              <p>Phone: {order.phone || "N/A"}</p>
              <p>Address: {order.address || "N/A"}</p>
              <p>Date: {new Date(order.created_at).toLocaleString()}</p>
              <ul className="mt-2 space-y-1 text-sm">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>Product {item.product_id} (x{item.quantity})</span>
                    <span>{item.price * item.quantity} TND</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
