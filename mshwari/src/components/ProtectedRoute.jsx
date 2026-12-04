import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ role }) {
  const { isLoggedIn, role: userRole } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  if (role && role !== userRole) {
    return <Navigate to={userRole === "admin" ? "/admin" : userRole === "captain" ? "/captain/jobs" : "/client/profile"} replace />;
  }

  return <Outlet />;
}
