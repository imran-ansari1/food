import { Navigate } from "react-router-dom";
import { JSX } from "react";
import AccessDenied from "./AccessDenied";

interface ProtectedRouteProps {
  children: JSX.Element;
  requiredRole?: "admin" | "restaurant" | "user"; 
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const usertype = localStorage.getItem('userType');
  if (!token || !usertype) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && usertype !== requiredRole) {
    return <AccessDenied />;
  }

  return children;
};

export default ProtectedRoute;