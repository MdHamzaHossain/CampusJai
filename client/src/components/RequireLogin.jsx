// Wrap a page with this to send logged-out visitors to the login page.
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";

export default function RequireLogin({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
