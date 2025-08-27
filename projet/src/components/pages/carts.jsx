// components/pages/Cart.jsx
"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useAuth } from "../context/AuthContext.jsx"

function Cart() {
  const { token, refreshCartCount } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [newQuantity, setNewQuantity] = useState(1)
  const [stockError, setStockError] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || []
    setCartItems(storedCart)
  }, [])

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
  }

  const calculateCartTotal = () =>
    cartItems.reduce((total, item) => total + item.price * item.quantity, 0)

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
      alert("Order placed successfully!")
    } catch (err) {
      console.error("Error posting order:", err)
      alert("Failed to place order.")
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">My Cart</h2>
      {cartItems.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Your cart is empty.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b pb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{item.name}</h3>
                  <p className="text-gray-600">Price: {item.price} TND each</p>
                  <p className="text-sm text-gray-500">
                    Stock: {item.stock} available
                  </p>
                </div>
                
                <div className="flex items-center space-x-4">
                  <span className="font-medium">x{item.quantity}</span>
                  
                  <button
                    onClick={() => openEditModal(item)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Edit
                  </button>
                  
                  <button
                    onClick={() => handleRemoveFromCart(item.id)}
                    className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                  >
                    Remove
                  </button>
                  
                  <span className="font-bold text-lg min-w-[80px] text-right">
                    {(item.price * item.quantity).toFixed(2)} TND
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t">
            <p className="text-xl font-bold text-right">
              Total: {calculateCartTotal().toFixed(2)} TND
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
            >
              Place Order
            </button>
          </div>
        </div>
      )}

      {/* EDIT QUANTITY POPUP */}
      {editModalOpen && editingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Edit Quantity</h2>
            
            <div className="mb-4">
              <h3 className="font-semibold text-lg">{editingItem.name}</h3>
              <p className="text-gray-600">Current price: {editingItem.price} TND</p>
              
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity:
              </label>
              <input
                type="number"
                min="1"
                max={editingItem.stock}
                value={newQuantity}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 0
                  setNewQuantity(value)
                  
                  if (value > editingItem.stock) {
                    setStockError(`Only ${editingItem.stock} items available`)
                  } else if (value <= 0) {
                    setStockError("Quantity must be at least 1")
                  } else {
                    setStockError("")
                  }
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              {stockError && (
                <p className="text-red-500 text-sm mt-2">{stockError}</p>
              )}
            </div>

            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-600">New total:</span>
              <span className="font-bold text-lg">
                {(editingItem.price * newQuantity).toFixed(2)} TND
              </span>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setEditModalOpen(false)
                  setStockError("")
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateQuantity}
                disabled={!!stockError || newQuantity <= 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORDER CONFIRMATION POPUP */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Confirm Your Order</h2>

            <div className="mb-4 max-h-40 overflow-y-auto border p-3 rounded-lg">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm mb-2">
                  <span>{item.name} (x{item.quantity})</span>
                  <span>{(item.price * item.quantity).toFixed(2)} TND</span>
                </div>
              ))}
            </div>
            
            <p className="font-semibold text-lg mb-4 text-right">
              Total: {calculateCartTotal().toFixed(2)} TND
            </p>

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone number *
                </label>
                <input
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address *
                </label>
                <textarea
                  placeholder="Enter your delivery address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePostOrder}
                disabled={!phone || !address}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Cart
