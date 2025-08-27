import { createContext, useState, useContext, useEffect } from "react";
import jwtDecode from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      const decoded = jwtDecode(savedToken);
      return { id: decoded.userId, name: decoded.name, role: decoded.role, email: decoded.email, createdAt: decoded.createdAt };
    }
    return null;
  });
  
  const [cartCount, setCartCount] = useState(0);

  // Function to calculate cart count from localStorage
  const calculateCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
      return totalItems;
    } catch (error) {
      console.error("Error calculating cart count:", error);
      return 0;
    }
  };

  // Update cart count on initial load and when token changes
  useEffect(() => {
    const count = calculateCartCount();
    setCartCount(count);
  }, [token]);

  // Login function
  const login = (token, user) => {
    localStorage.setItem("token", token);
    setToken(token);
    setUser(user);
    // Update cart count after login
    const count = calculateCartCount();
    setCartCount(count);
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCartCount(0);
  };

  // Refresh cart count function
  const refreshCartCount = () => {
    const count = calculateCartCount();
    setCartCount(count);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, cartCount, setCartCount, login, logout, refreshCartCount }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;