import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// roles = optional list, e.g. ["admin"]
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/admin/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/admin" replace />;
  return children;
}
