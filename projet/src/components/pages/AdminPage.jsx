"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

function AdminPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  // Form state for Add/Edit product
  const [form, setForm] = useState({
    id: null,
    name: "",
    description: "",
    price: "",
    stock: "",
    image: "",
  });

  const [editing, setEditing] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");

  // Redirect non-admins
  useEffect(() => {
    if (!token || user?.role !== "admin") navigate("/");
  }, [navigate, token, user]);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProducts();
      fetchOrders();
    }
  }, [token]);

  // Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Edit product
        await axios.put(
          `http://localhost:5000/api/products/${form.id}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage("Product updated successfully!");
      } else {
        // Add product
        await axios.post(
          "http://localhost:5000/api/products",
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage("Product added successfully!");
      }
      setForm({ id: null, name: "", description: "", price: "", stock: "", image: "" });
      setEditing(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      setMessage("Failed to submit product.");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Product deleted successfully!");
      fetchProducts();
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete product.");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  // Edit product
  const handleEditProduct = (product) => {
    setForm({ ...product });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filter orders by status
  const filteredOrders = orders.filter((o) =>
    orderFilter === "all" ? true : o.status === orderFilter
  );

  return (
    <div className="max-w-6xl mx-auto mt-12 p-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold text-center mb-6">Admin Dashboard</h2>

      {/* Message */}
      {message && (
        <p className={`text-center mb-4 ${message.includes("success") ? "text-green-500" : "text-red-500"}`}>
          {message}
        </p>
      )}

      {/* Product Form */}
      <div className="mb-8 border p-4 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold mb-4">{editing ? "Edit Product" : "Add New Product"}</h3>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Product Name" className="border p-2 rounded" required />
          <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Price" className="border p-2 rounded" required />
          <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="Stock" className="border p-2 rounded" required />
          <input name="image" value={form.image} onChange={handleChange} placeholder="Image URL" className="border p-2 rounded" required />
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="border p-2 rounded md:col-span-2" required />
          <button className="bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 md:col-span-2">
            {editing ? "Update Product" : "Add Product"}
          </button>
        </form>
      </div>

      {/* Products Table */}
      <h3 className="text-2xl font-semibold mb-4">All Products</h3>
      <div className="overflow-x-auto mb-8">
        <table className="min-w-full border border-gray-200 rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border-b">ID</th>
              <th className="px-4 py-2 border-b">Name</th>
              <th className="px-4 py-2 border-b">Price</th>
              <th className="px-4 py-2 border-b">Stock</th>
              <th className="px-4 py-2 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="text-center">
                <td className="px-4 py-2 border-b">{p.id}</td>
                <td className="px-4 py-2 border-b">{p.name}</td>
                <td className="px-4 py-2 border-b">${p.price}</td>
                <td className="px-4 py-2 border-b">{p.stock}</td>
                <td className="px-4 py-2 border-b flex justify-center gap-2">
                  <button onClick={() => handleEditProduct(p)} className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600">Edit</button>
                  <button onClick={() => handleDeleteProduct(p.id)} className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Orders Table */}
      <h3 className="text-2xl font-semibold mb-4">All Orders</h3>
      <div className="mb-4">
        <label className="mr-2 font-semibold">Filter by status:</label>
        <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)} className="border p-1 rounded">
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="canceled">Canceled</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border-b">Order ID</th>
              <th className="px-4 py-2 border-b">User ID</th>
              <th className="px-4 py-2 border-b">Product ID</th>
              <th className="px-4 py-2 border-b">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((o) => (
              <tr key={o.id} className="text-center">
                <td className="px-4 py-2 border-b">{o.id}</td>
                <td className="px-4 py-2 border-b">{o.user_id}</td>
                <td className="px-4 py-2 border-b">{o.product_id}</td>
                <td className="px-4 py-2 border-b">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminPage;
