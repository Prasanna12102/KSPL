import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import Navbar from "./components/Navbar";

// Public pages
import LoginPage from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/Unauthorized"; // Ensure this is imported

// Authenticated (any role) pages
import Dashboard from "./pages/Dashboard";
import NotificationsPage from "./pages/NotificationsPage";
import ShiftAdjustment from "./pages/ShiftAdjustment";
import Contact from "./pages/Contact";
import TeamDetails from "./pages/TeamDetails";
import AboutUs from "./pages/AboutUs";
import Permission from "./pages/Permission";
import Leave from "./pages/Leave";

// Role-specific Dashboard components (these are the targets for Dashboard.js's navigation)
import UserDashboard from "./pages/UserDashboard";     // Ensure you have this component
import ManagerDashboard from "./pages/ManagerDashboard"; // Ensure you have this component
import AdminDashboard from "./pages/AdminDashboard";   // Ensure you have this component

// Admin specific pages (these are separate pages, not dashboards)
import AdminNotifications from "./pages/AdminNotifications";
import AdminUsers from "./pages/AdminUsers";
import AdminShiftManagement from "./pages/AdminShiftManagement";


function App() {
  useEffect(() => {
    fetch("http://localhost:5000" )
      .then((res) => res.json())
      .then((data) => console.log("✅ Connected to backend:", data))
      .catch((err) => console.error("❌ Not connected to backend:", err));
  }, []);

  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} /> {/* Route for unauthorized access */}

          {/* Authenticated routes - main dashboard redirect */}
          {/* The Dashboard component will handle redirecting to /admin/dashboard, /manager/dashboard, or /user/dashboard */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

          {/* Direct page access for authenticated users (any role, unless further restricted by ProtectedRoute) */}
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/shift-adjustment" element={<ProtectedRoute><ShiftAdjustment /></ProtectedRoute>} />
          <Route path="/about-us" element={<ProtectedRoute><AboutUs /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/team-details" element={<ProtectedRoute><TeamDetails /></ProtectedRoute>} />
          <Route path="/permission" element={<ProtectedRoute><Permission /></ProtectedRoute>} />
          <Route path="/leave" element={<ProtectedRoute><Leave /></ProtectedRoute>} />

          {/* Role-specific dashboard components (these are the targets for Dashboard.js's navigation) */}
          <Route path="/admin/dashboard" element={<RoleProtectedRoute requiredRole="Admin"><AdminDashboard /></RoleProtectedRoute>} />
          <Route path="/manager/dashboard" element={<RoleProtectedRoute requiredRole="Manager"><ManagerDashboard /></RoleProtectedRoute>} />
          <Route path="/user/dashboard" element={<RoleProtectedRoute requiredRole="User"><UserDashboard /></RoleProtectedRoute>} />


          {/* Admin specific pages (these are separate pages, not dashboards) */}
          <Route
            path="/admin-notifications"
            element={<RoleProtectedRoute requiredRole="Admin"><AdminNotifications /></RoleProtectedRoute>}
          />
          <Route
            path="/admin/users"
            element={<RoleProtectedRoute requiredRole="Admin"><AdminUsers /></RoleProtectedRoute>}
          />
          <Route
            path="/admin/shifts"
            element={<RoleProtectedRoute requiredRole="Admin"><AdminShiftManagement /></RoleProtectedRoute>}
          />

          {/* If you had a specific "manager-notifications" page that was different from the generic NotificationsPage,
              you would keep it here. Based on your provided code, NotificationsPage seems to handle all roles.
              So, this line is commented out as it's likely redundant.
          <Route
            path="/manager-notifications"
            element={<RoleProtectedRoute requiredRole="Manager"><NotificationsPage role="manager" /></RoleProtectedRoute>}
          />
          */}

          {/* Fallback - redirect to home if no match */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
