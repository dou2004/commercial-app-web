"use client"
import { useState } from "react"

export default function Profile() {
  const [activeTab, setActiveTab] = useState("info")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-6">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-4xl p-6">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Profile</h1>

        {/* Tabs */}
        <div className="flex gap-4 border-b pb-2 mb-6">
          {["info", "addresses", "wishlist", "orders", "settings"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg transition-all ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="mt-4">
          {activeTab === "info" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">Personal Info</h2>
              <p>Edit your profile details here.</p>
            </div>
          )}
          {activeTab === "addresses" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">Addresses</h2>
              <p>Manage your addresses here.</p>
            </div>
          )}
          {activeTab === "wishlist" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">Wishlist</h2>
              <p>View and manage your favorite items.</p>
            </div>
          )}
          {activeTab === "orders" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">My Orders</h2>
              <p>Check your order history and tracking.</p>
            </div>
          )}
          {activeTab === "settings" && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h2 className="text-xl font-semibold mb-2">Settings</h2>
              <ul className="space-y-2">
                <li>Change Password</li>
                <li>Notifications</li>
                <li>Logout</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
