import { createContext, useState, useContext, useEffect } from "react";
import jwtDecode from "jwt-decode";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      try {
        const decoded = jwtDecode(savedToken);
        return {
          id: decoded.userId,
          name: decoded.name,
          role: decoded.role,
          email: decoded.email,
          createdAt: decoded.createdAt,
        };
      } catch (err) {
        console.error("❌ Invalid token:", err.message);
        return null;
      }
    }
    return null;
  });
  const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem("cart")) || []);
  const [cartCount, setCartCount] = useState(
    JSON.parse(localStorage.getItem("cart"))?.reduce((total, item) => total + (item.quantity || 1), 0) || 0
  );
  const [wishlistCount, setWishlistCount] = useState(0);

  const updateCartItems = (items) => {
    setCartItems(items);
    setCartCount(items.reduce((total, item) => total + (item.quantity || 1), 0));
    localStorage.setItem("cart", JSON.stringify(items));
  };

  const fetchWishlistCount = async () => {
    if (!token || !user?.id) return;
    try {
      const res = await axios.get("http://localhost:5000/api/wishlist", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWishlistCount(res.data.product_id?.length || 0);
    } catch (err) {
      console.error("❌ Failed to fetch wishlist count", err.response?.data || err.message);
      setWishlistCount(0);
    }
  };

  useEffect(() => {
    if (user?.id && token) {
      fetchWishlistCount();
    } else {
      setWishlistCount(0);
      updateCartItems([]);
    }
  }, [token, user]);

  const login = (token, userData) => {
    localStorage.setItem("token", token);
    setToken(token);
    setUser(userData);
    fetchWishlistCount();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.setItem("cart", JSON.stringify([]));
    setToken(null);
    setUser(null);
    setCartItems([]);
    setCartCount(0);
    setWishlistCount(0);
  };

  const refreshCartCount = () => {
    const items = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(items.reduce((total, item) => total + (item.quantity || 1), 0));
  };
  const refreshWishlistCount = () => fetchWishlistCount();

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        cartItems,
        cartCount,
        wishlistCount,
        login,
        logout,
        refreshCartCount,
        refreshWishlistCount,
        updateCartItems,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;