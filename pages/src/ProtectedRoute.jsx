import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

const ProtectedRoute = ({ children, roles = [] }) => {
  const { token, student } = useAuth();
  const location = useLocation();
  const userRole = student?.role;

  if (!token) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  if (roles.length > 0 && !roles.includes(userRole)) {
    return <Navigate to="/" replace />; // Redirect to home if role is not allowed
  }

  return children;
};

export default ProtectedRoute;
