import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

function ProtectedRoute({ children, requiredRole }) {
  const { token, user } = useAuth();

  // Not logged in → redirect to login
  if (!token) return <Navigate to="/login" replace />;

  // Role-based access
  if (requiredRole && user?.role !== requiredRole) return <Navigate to="/" replace />;

  return children;
}

export default ProtectedRoute;
