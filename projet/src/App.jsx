import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Home from './components/Home.jsx';
import Orders from './components/Orders.jsx';
import AdminPage from './components/AdminPage.jsx';
import AdminLogin from './components/AdminLogin.jsx';
import Navbar from './components/Navbar.jsx';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [cartCount, setCartCount] = useState(0);

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Navbar cartCount={cartCount} />

        <div className="container mx-auto mt-6 px-4">
          <Routes>
            <Route path="/" element={<Home setCartCount={setCartCount} />} />
            <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/orders" element={<Orders setCartCount={setCartCount} />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
