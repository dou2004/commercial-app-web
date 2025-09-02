"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Dashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categorie: "",
    image_url: [], // Use lowercase to match backend
  });
  const [tempImageUrls, setTempImageUrls] = useState([]); // Track new uploads for cleanup
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filter, setFilter] = useState("");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedUserOrders, setSelectedUserOrders] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const viewUserOrders = (userId) => {
    const userOrders = orders.filter((order) => order.user_id === userId);
    const user = users.find((u) => u.id === userId);
    setSelectedUserOrders(userOrders);
    setSelectedUser(user);
    setIsUserModalOpen(true);
  };

  const openOrderModal = (order) => {
    console.log(order);
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const closeOrderModal = () => {
    setSelectedOrder(null);
    setShowOrderModal(false);
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [ordersResponse, productsResponse, usersResponse] = await Promise.all([
          axios.get("http://localhost:5000/api/carts/admin", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/products", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/users", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        console.log(productsResponse.data)
        const ordersData = ordersResponse.data;
        const productsData = productsResponse.data;
        const usersData = usersResponse.data;

        setOrders(ordersData);
        setProducts(productsData);
        setUsers(usersData);

        const totalOrders = ordersData.length;
        const pendingOrders = ordersData.filter((order) => order.status === "pending").length;
        const completedOrders = ordersData.filter((order) => order.status === "completed").length;
        const totalSpent = ordersData.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);

        setStats({
          totalOrders,
          pendingOrders,
          completedOrders,
          totalSpent,
        });
      } catch (err) {
        setError("Failed to load dashboard data. Please try again.");
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token, navigate]);

  const handleCancelOrder = async (orderId) => {
    try {
      await axios.delete(`http://localhost:5000/api/carts/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const updatedOrders = orders.filter((order) => order.id !== orderId);
      setOrders(updatedOrders);

      const totalOrders = updatedOrders.length;
      const pendingOrders = updatedOrders.filter((order) => order.status === "pending").length;
      const completedOrders = updatedOrders.filter((order) => order.status === "completed").length;
      const totalSpent = updatedOrders.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);

      setStats({
        totalOrders,
        pendingOrders,
        completedOrders,
        totalSpent,
      });
    } catch (err) {
      setError("Failed to cancel order. Please try again.");
      console.error("Error canceling order:", err);
    }
  };

const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (productForm.image_url.length + files.length > 5) {
      setError("Maximum 5 images allowed");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    try {
      const response = await axios.post("http://localhost:5000/api/uploads", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      const newImageUrls = response.data.filePaths;
      setTempImageUrls((prev) => [...prev, ...newImageUrls]);
      setProductForm((prev) => ({
        ...prev,
        image_url: [...prev.image_url, ...newImageUrls], // Changed to image_url
      }));
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload images");
      console.error("Error uploading images:", err);
    }
  };

  const handleRemoveImage = async (index, url) => {
    try {
      if (tempImageUrls.includes(url)) {
        await axios.delete("http://localhost:5000/api/uploads/image", {
          data: { imagePath: url },
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setProductForm((prev) => ({
        ...prev,
        image_url: prev.image_url.filter((_, i) => i !== index), // Changed to image_url
      }));
      setTempImageUrls((prev) => prev.filter((tempUrl) => tempUrl !== url));
    } catch (err) {
      setError("Failed to remove image");
      console.error("Error removing image:", err);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5000/api/products",
        { ...productForm, image_url: productForm.image_url }, // Changed to image_url
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts([...products, response.data.data]);
      setShowProductModal(false);
      setProductForm({ name: "", description: "", price: "", stock: "", categorie: "", image_url: [] }); // Changed to image_url
      setTempImageUrls([]);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add product. Please try again.");
      console.error("Error adding product:", err);
      if (tempImageUrls.length > 0) {
        await axios.delete("http://localhost:5000/api/uploads/image", {
          data: { imagePath: tempImageUrls },
          headers: { Authorization: `Bearer ${token}` },
        });
        setTempImageUrls([]);
      }
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    console.log("Sending productForm:", productForm); // Log for debugging
    try {
      const response = await axios.put(
        `http://localhost:5000/api/products/${editingProduct.id}`,
        { ...productForm, image_url: productForm.image_url }, // Changed to image_url
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts(products.map((p) => (p.id === editingProduct.id ? response.data.data : p)));
      setShowProductModal(false);
      setEditingProduct(null);
      setProductForm({ name: "", description: "", price: "", stock: "", categorie: "", image_url: [] }); // Changed to image_url
      setTempImageUrls([]);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update product. Please try again.");
      console.error("Error updating product:", err);
      if (tempImageUrls.length > 0) {
        await axios.delete("http://localhost:5000/api/uploads/image", {
          data: { imagePath: tempImageUrls },
          headers: { Authorization: `Bearer ${token}` },
        });
        setTempImageUrls([]);
      }
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter((p) => p.id !== productId));
    } catch (err) {
      setError("Failed to delete product. Please try again.");
      console.error("Error deleting product:", err);
    }
  };

  const openProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categorie: product.categorie || "",
        image_url: product.image_url || [], // Changed to image_url
      });
    } else {
      setEditingProduct(null);
      setProductForm({ name: "", description: "", price: "", stock: "", categorie: "", image_url: [] }); // Changed to image_url
    }
    setTempImageUrls([]);
    setShowProductModal(true);
  };

  const handleCancelProductModal = async () => {
    try {
      if (tempImageUrls.length > 0) {
        await axios.delete("http://localhost:5000/api/uploads/image", {
          data: { imagePath: tempImageUrls },
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setTempImageUrls([]);
      setShowProductModal(false);
      setEditingProduct(null);
      setProductForm({ name: "", description: "", price: "", stock: "", categorie: "", image_url: [] }); // Changed to image_url
    } catch (err) {
      setError("Failed to clean up images");
      console.error("Cleanup failed:", err);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const order = orders.find((o) => o.id === orderId);
      await axios.put(
        `http://localhost:5000/api/carts/${orderId}`,
        {
          product_id: order.product_id,
          status: newStatus,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)));
    } catch (err) {
      setError("Failed to update order status. Please try again.");
      console.error("Error updating order status:", err);
    }
  };

  const renderSidebar = () => (
    <div className="w-64 bg-white shadow-sm border-r border-slate-200 p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Admin Panel</h1>
        <p className="text-slate-600 text-sm mt-1">Management Dashboard</p>
      </div>
      <nav className="space-y-2">
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "dashboard" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("dashboard")}
        >
          📊 Dashboard Home
        </button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "products" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("products")}
        >
          📦 Products Management
        </button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "orders" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("orders")}
        >
          📋 Orders Management
        </button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "users" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("users")}
        >
          👥 Users Management
        </button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "analytics" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("analytics")}
        >
          📈 Reports & Analytics
        </button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "settings" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("settings")}
        >
          ⚙️ Settings
        </button>
        <button
        ></button>
        <button
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center ${
            activeTab === "logout" ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
          }`}
          onClick={() => setActiveTab("logout")}
        >
          🚪 Logout
        </button>
      </nav>
    </div>
  );

  const renderDashboardHome = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Total Orders</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalOrders}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <span className="text-blue-600 text-xl">📋</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Pending Orders</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <span className="text-yellow-600 text-xl">⏳</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Completed Orders</p>
              <p className="text-2xl font-bold text-green-600">{stats.completedOrders}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <span className="text-green-600 text-xl">✅</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-purple-600">{(Number(stats.totalSpent) || 0).toFixed(2)} TND</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <span className="text-purple-600 text-xl">💰</span>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.slice(0, 5).map((order) => {
                const customer = users.find((u) => u.id === order.user_id);
                const totalAmount = order.total_amount ? Number(order.total_amount).toFixed(2) : "0.00";
                return (
                  <tr key={order.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">#{order.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {customer ? customer.name : "Unknown User"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          order.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : order.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{totalAmount} TND</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderProductsManagement = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h1 className="text-3xl font-bold text-slate-800">Products Management</h1>
      <button
        onClick={() => openProductModal()}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Add New Product
      </button>
    </div>
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">All Products ({products.length})</h2>
      {products.length === 0 ? (
        <p className="text-slate-600 text-center py-8">No products found. Add your first product!</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Images</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{product?.name}</div>
                      <div className="text-sm text-slate-500">{product?.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {Number(product?.price).toFixed(2)} TND
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        product.stock > 10
                          ? "bg-green-100 text-green-800"
                          : product.stock > 0
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {product?.stock} units
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      {/* FIXED: Added safe array access with optional chaining and null coalescing */}
                      {(product.image_url || []).map((url, index) => (
                        <img
                          key={`${index}-${url}`}
                          src={`http://localhost:5000${url}`}
                          alt={`${product.name} image`}
                          className="w-12 h-12 object-cover rounded"
                          
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onClick={() => openProductModal(product)} className="text-blue-600 hover:text-blue-900">
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    {showProductModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-full overflow-y-auto">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {editingProduct ? "Edit Product" : "Add New Product"}
          </h3>
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <form onSubmit={editingProduct ? handleEditProduct : handleAddProduct}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  rows="3"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
                <input
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  value={productForm.categorie}
                  onChange={(e) => setProductForm({ ...productForm, categorie: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Images</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
                {productForm.image_url && productForm.image_url.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {productForm.image_url.map((url, index) => (
                      <div key={`${index}-${url}`} className="relative">
                        <img
                          src={`http://localhost:5000${url}`}
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded"
                          
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index, url)}
                          className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={handleCancelProductModal}
                className="px-4 py-2 text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                {editingProduct ? "Update" : "Add"} Product
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </div>
);

  const renderOrdersManagement = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold text-slate-800">Orders Management</h1>
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-slate-800">All Orders ({orders.length})</h2>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      {orders.length === 0 ? (
        <p className="text-slate-600 text-center py-8">No orders found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Address</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Phone Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders
                .filter((order) => !filter || order.status === filter)
                .map((order) => {
                  const customer = users.find((u) => u.id === order.user_id);
                  return (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">#{order.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-slate-900">
                            {customer ? customer.name : "Unknown User"}
                          </div>
                          <div className="text-sm text-slate-500">{customer ? customer.email : "N/A"}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{order.address || "Unknown Address"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{order.phone || "Unknown Phone"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          className={`text-xs font-semibold rounded-full px-2 py-1 border-0 ${
                            order.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => openOrderModal(order)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View Details
                        </button>
                        {order.status === "pending" && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {showOrderModal && selectedOrder && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg w-full max-w-md">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Order Details</h3>
                <p>
                  <strong>Order ID:</strong> #{selectedOrder.id}
                </p>
                <p>
                  <strong>Status:</strong> {selectedOrder.status}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedOrder.phone}
                </p>
                <p>
                  <strong>Address:</strong> {selectedOrder.address}
                </p>
                <p>
                  <strong>Total Amount:</strong> {selectedOrder.total_amount} TND
                </p>
                <h4 className="mt-4 font-semibold">Products:</h4>
                <ul className="list-disc list-inside">
                  {/* FIXED: Add safe access to items array */}
                  {selectedOrder.items?.map((item, index) => {
                    const product = products.find((p) => p.id === item.product_id);
                    return (
                      <li key={item.product_id || index}>
                        {product ? product.name : "Unknown Product"} - {item.quantity} x {item.price} TND
                      </li>
                    );
                  }) || <li>No items found</li>}
                </ul>
                <div className="flex justify-end mt-6">
                  <button
                    onClick={closeOrderModal}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
);

  const renderUsersManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Users Management</h1>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">All Users ({users.length})</h2>
        {users.length === 0 ? (
          <p className="text-slate-600 text-center py-8">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Orders</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((user) => {
                  const userOrders = orders.filter((order) => order.user_id === user.id);
                  return (
                    <tr key={user.id}>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-slate-900">{user.name}</div>
                          <div className="text-sm text-slate-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{userOrders.length} orders</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => viewUserOrders(user.id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View Orders
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {isUserModalOpen && selectedUser && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg shadow-lg p-6 w-96 max-h-[80vh] overflow-y-auto">
                  <h2 className="text-xl font-bold mb-4">{selectedUser.name}'s Orders</h2>
                  {selectedUserOrders.length === 0 ? (
                    <p className="text-slate-600">No orders found.</p>
                  ) : (
                    <ul className="space-y-2">
                      {selectedUserOrders.map((order) => (
                        <li key={order.id} className="border p-2 rounded">
                          <p>Order ID: {order.id}</p>
                          <p>Status: {order.status}</p>
                          <p>Total: {order.total_amount} TND</p>
                          <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
                          <p>Items:</p>
                          <ul className="list-disc list-inside">
                            {order.items.map((item) => (
                              <li key={item.id}>
                                {item.name} - {item.price} TND x {item.quantity}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    onClick={() => setIsUserModalOpen(false)}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Reports & Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Sales Reports</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2">
              <span className="text-slate-600">This Month</span>
              <span className="font-semibold text-blue-600">{(Number(stats.totalSpent) || 0).toFixed(2)} TND</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-600">Total Orders</span>
              <span className="font-semibold text-green-600">{stats.totalOrders}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-600">Average Order</span>
              <span className="font-semibold text-purple-600">
                {stats.totalOrders > 0 ? ((Number(stats.totalSpent) || 0) / stats.totalOrders).toFixed(2) : "0.00"} TND
              </span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Customer Analytics</h3>
          <div className="text-center py-8 text-slate-500">
            <p>Customer analytics charts will be displayed here</p>
            <p className="text-sm mt-2">Connect analytics service for detailed insights</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Payment Integration</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>Stripe</span>
              <span className="text-green-600 text-sm">Connected</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>PayPal</span>
              <span className="text-slate-400 text-sm">Not Connected</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Shipping Methods</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>Standard Shipping</span>
              <span className="text-blue-600 text-sm">5.99 TND</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>Express Shipping</span>
              <span className="text-blue-600 text-sm">12.99 TND</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Admin Roles & Permissions</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>Super Admin</span>
              <span className="text-green-600 text-sm">Full Access</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span>Manager</span>
              <span className="text-yellow-600 text-sm">Limited Access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMainContent = () => {
    switch (activeTab) {
      case "dashboard":
        return renderDashboardHome();
      case "products":
        return renderProductsManagement();
      case "orders":
        return renderOrdersManagement();
      case "users":
        return renderUsersManagement();
      case "analytics":
        return renderAnalytics();
      case "settings":
        return renderSettings();
      case "logout":
        logout();
        return null;
      default:
        return renderDashboardHome();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {renderSidebar()}
      <div className="flex-1 p-8">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>}
        {renderMainContent()}
      </div>
    </div>
  );
}

export default Dashboard;