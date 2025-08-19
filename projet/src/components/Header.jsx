"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

// ✅ Import icons from lucide-react
import { Search, ShoppingCart, User, X, Menu } from "lucide-react";

function Header() {
  const { token, logout, cartCount, setCartCount, user } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchCartCount = async () => {
      if (!token) {
        setCartCount(0);
        return;
      }
      try {
        const res = await axios.get("http://localhost:5000/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCartCount(res.data.length);
      } catch (err) {
        console.error("Error fetching cart count:", err);
        setCartCount(0);
      }
    };
    fetchCartCount();
  }, [token, setCartCount]);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white shadow sticky top-0 z-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold text-emerald-600">
            <span className="tracking-tight">ShopHub</span>
          </Link>

          {/* Search Bar (center) */}
          <div className="hidden md:flex flex-1 mx-6 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search for products..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-full focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            {token && (
              <button
                onClick={() => navigate("/orders")}
                className="relative p-2 text-slate-700 hover:text-emerald-600"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold h-5 w-5 flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* User */}
            {token ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-2 text-slate-700 hover:text-emerald-600"
                >
                  <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center">
                    <span className="text-emerald-600 font-medium text-sm">
                      {user?.name?.charAt(0)?.toUpperCase() || <User />}
                    </span>
                  </div>
                  <span className="hidden sm:block font-medium">{user?.name || "User"}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-2">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-slate-700 hover:bg-slate-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/dashboard"
                      className="block px-4 py-2 text-slate-700 hover:bg-slate-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Dashboard
                    </Link>
                    {user?.role === "admin" && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2 text-slate-700 hover:bg-slate-100"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-emerald-600"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Links */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-4 space-y-2">
            <Link to="/" className="block px-3 py-2 text-slate-700 hover:bg-emerald-50 rounded-md">
              Home
            </Link>
            <Link to="/categories" className="block px-3 py-2 text-slate-700 hover:bg-emerald-50 rounded-md">
              Categories
            </Link>
            <Link to="/products" className="block px-3 py-2 text-slate-700 hover:bg-emerald-50 rounded-md">
              Products
            </Link>
            {token && (
              <Link to="/dashboard" className="block px-3 py-2 text-slate-700 hover:bg-emerald-50 rounded-md">
                Dashboard
              </Link>
            )}
            {user?.role === "admin" && (
              <Link to="/admin" className="block px-3 py-2 text-slate-700 hover:bg-emerald-50 rounded-md">
                Admin
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
