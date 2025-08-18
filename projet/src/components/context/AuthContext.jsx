import { createContext, useState, useContext } from "react";
import jwtDecode from "jwt-decode"; // make sure you installed jwt-decode

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      const decoded = jwtDecode(savedToken); // decode JWT
      return { id: decoded.userId, role: decoded.role, username: decoded.username };
    }
    return null;
  });

  const [cartCount, setCartCount] = useState(0);

  // Login function
  const login = (token,user) => {
    localStorage.setItem("token", token);
    setToken(token);
    setUser(user);
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCartCount(0);
  };

  // Optional: refresh cart count if needed
  const refreshCartCount = (count) => {
    setCartCount(count ?? cartCount);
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
