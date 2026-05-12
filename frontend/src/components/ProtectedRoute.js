import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * ProtectedRoute
 *
 * Props:
 *   children   – component to render when access is granted
 *   roles      – optional array of allowed roles e.g. ["admin", "guide"]
 *                if omitted, any authenticated user may access the route
 *   redirectTo – where to send unauthenticated users (default: /login)
 */
const ProtectedRoute = ({
  children,
  roles = [],
  redirectTo = "/login",
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still resolving stored session – render nothing to avoid flash
  if (loading) return null;

  // Not authenticated
  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Authenticated but missing required role
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;