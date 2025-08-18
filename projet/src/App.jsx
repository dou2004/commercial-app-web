"use client"

import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Login from "./components/pages/Login.jsx"
import Register from "./components/pages/Register.jsx"
import Home from "./components/pages/Home.jsx"
import Orders from "./components/pages/Orders.jsx"
import AdminPage from "./components/pages/AdminPage.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Navbar from "./components/Navbar.jsx"  

function App() {
  return (
    <Router>
      <Navbar />
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto mt-6 px-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App
