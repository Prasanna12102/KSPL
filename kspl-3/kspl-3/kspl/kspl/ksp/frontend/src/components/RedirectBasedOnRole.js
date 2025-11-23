// File: src/components/RedirectBasedOnRole.js
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const RedirectBasedOnRole = () => {
  const { user } = useAuth();  // ✅ Correct usage of custom hook

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case "Admin":
      return <Navigate to="/admin-notifications" replace />;
    case "Manager":
      return <Navigate to="/manager-notifications" replace />;
    default:
      return <Navigate to="/user-dashboard" replace />; // Or NotificationsPage if preferred
  }
};

export default RedirectBasedOnRole;
