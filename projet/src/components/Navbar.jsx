import { useEffect } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Navbar() {
  const { token, logout, cartCount, setCartCount, user } = useAuth();
  const navigate = useNavigate();
  console.log(user)

  // Fetch cart count whenever token changes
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
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-blue-600">
          MyShop
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="text-gray-700 hover:text-blue-600 transition-colors"
          >
            Home
          </Link>

          {token && (
            <button
              onClick={() => navigate("/orders")}
              className="relative text-gray-700 hover:text-blue-600 transition-colors"
            >
              Cart
              <span className="ml-1 bg-blue-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {cartCount ?? 0}
              </span>
            </button>
          )}

          {token ? (
            <>
              <span className="text-gray-600">{user?.username ?? "User"}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Login
            </Link>
          )}
          {user?.role === "admin" && (
  <Link to="/admin" className="text-gray-700 hover:text-blue-600">Admin</Link>
)}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
