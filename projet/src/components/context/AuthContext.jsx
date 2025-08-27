import { createContext, useState, useContext, useEffect } from "react";
import jwtDecode from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      const decoded = jwtDecode(savedToken);
      return { 
        id: decoded.userId, 
        name: decoded.name, 
        role: decoded.role, 
        email: decoded.email, 
        createdAt: decoded.createdAt 
      };
    }
    return null;
  });

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // --- Cart ---
  const calculateCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      return cart.reduce((total, item) => total + (item.quantity || 1), 0);
    } catch (error) {
      console.error("Error calculating cart count:", error);
      return 0;
    }
  };

  // --- Wishlist ---
  const calculateWishlistCount = () => {
    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      return wishlist.length;
    } catch (error) {
      console.error("Error calculating wishlist count:", error);
      return 0;
    }
  };

  // Load counts on mount
  useEffect(() => {
    setCartCount(calculateCartCount());
    setWishlistCount(calculateWishlistCount());
  }, [token]);

  // --- Auth functions ---
  const login = (token, user) => {
    localStorage.setItem("token", token);
    setToken(token);
    setUser(user);
    setCartCount(calculateCartCount());
    setWishlistCount(calculateWishlistCount());
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCartCount(0);
    setWishlistCount(0);
  };

  // Helpers
  const refreshCartCount = () => setCartCount(calculateCartCount());
  const refreshWishlistCount = () => setWishlistCount(calculateWishlistCount());

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        cartCount,
        setCartCount,
        wishlistCount,
        setWishlistCount,
        login,
        logout,
        refreshCartCount,
        refreshWishlistCount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
