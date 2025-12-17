import { Navigate } from "react-router-dom";
import { getUserFromToken } from "../utils/auth";

export default function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/" />;
  }

  const user = getUserFromToken();
  if (roles && roles.length && !roles.includes(user?.rol)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
}
