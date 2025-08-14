import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [cartCount, setCartCount] = useState(0);

  // Fetch orders for the logged-in user
  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      try {
        const response = await axios.get("http://localhost:5000/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Count orders with status 'pending'
        const pendingOrders = response.data.filter(order => order.status === "pending");
        setCartCount(pendingOrders.length);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      }
    };
    fetchOrders();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md p-4 flex justify-between items-center text-white font-inter">
      <Link to="/" className="text-2xl font-bold hover:scale-105 transition-transform">
        MyStore
      </Link>

      <div className="flex items-center gap-4">
        {!token ? (
          <>
            <Link to="/login" className="hover:underline font-medium transition">
              Login
            </Link>
            <Link to="/register" className="hover:underline font-medium transition">
              Register
            </Link>
          </>
        ) : (
          <>
            {/* Basket icon with count */}
            <Link to="/orders" className="relative hover:scale-105 transition-transform">
              🛒
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white rounded-full px-2 text-xs font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md shadow-md transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
