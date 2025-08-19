import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Navbar() {
  const { token, logout, cartCount, setCartCount, user } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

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
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          MyShop
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center space-x-8">
          <Link
            to="/"
            className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
          >
            Home
          </Link>

          {/* New Categories & Products */}
          <Link
            to="/categories"
            className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
          >
            Categories
          </Link>

          <Link
            to="/products"
            className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
          >
            Products
          </Link>

          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
            >
              Admin
            </Link>
          )}

          {token && (
            <button
              onClick={() => navigate("/orders")}
              className="relative text-gray-600 hover:text-indigo-600 transition-colors font-medium flex items-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="absolute -top-2 -right-4 bg-indigo-600 text-white text-xs font-semibold h-5 w-5 flex items-center justify-center rounded-full">
                {cartCount ?? 0}
              </span>
            </button>
          )}

          {/* User Menu */}
          {token ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 text-gray-700 font-medium hover:text-indigo-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>{user?.name ?? "User"}</span>
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;