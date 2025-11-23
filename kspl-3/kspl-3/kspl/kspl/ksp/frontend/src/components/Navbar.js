import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LogoutModal from "./LogoutModal";
import "./Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  // Toggle mobile menu
  const toggleMenu = () => setIsOpen(!isOpen);

  // Check mobile size
  const checkMobile = () => setIsMobile(window.innerWidth <= 768);

  useEffect(() => {
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(".navbar") && !event.target.closest(".menu-icon")) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isOpen]);

  // ✅ Fetch notification count from backend AND localStorage
  // useEffect(() => {
  //   const fetchNotifications = async () => {
  //     if (!isAuthenticated) {
  //       setNotificationCount(0);
  //       return;
  //     }

  //     try {
  //       const response = await fetch(`http://localhost:5000/api/notifications?userId=${user.id}`);
  //       const data = await response.json();
  //       const unreadCount = data.data?.filter(n => n.status === 'unread').length || 0;

  //       // Save to localStorage so NotificationsPage can update it too
  //       localStorage.setItem('notificationCount', unreadCount);

  //       setNotificationCount(unreadCount);
  //     } catch (error) {
  //       console.error("Failed to fetch notifications:", error);
  //       setNotificationCount(0);
  //     }
  //   };
    // ✅ Fetch notification count from backend AND localStorage
  useEffect(() => {
    const fetchNotifications = async () => {
      // Add more robust checks for user data before making the API call
      if (!isAuthenticated || !user || !user.id || !user.role || !user.team) {
        setNotificationCount(0);
        return; // Exit early if user data is not ready
      }

      try {
        // Corrected fetch call to include role and team
        const response = await fetch(`http://localhost:5000/api/notifications?userId=${user.id}&role=${user.role}&team=${user.team}` );
        const data = await response.json();
        const unreadCount = data.data?.filter(n => n.status === 'unread').length || 0;

        // Save to localStorage so NotificationsPage can update it too
        localStorage.setItem('notificationCount', unreadCount);

        setNotificationCount(unreadCount);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
        setNotificationCount(0);
      }
    };


    // ✅ Load from localStorage first (fast)
    const savedCount = localStorage.getItem('notificationCount');
    if (savedCount) {
      setNotificationCount(parseInt(savedCount));
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000); // every 30s
    return () => clearInterval(interval);
  }, [isAuthenticated, user]);

  const handleLogoutClick = () => setShowLogoutModal(true);

  const handleLogoutConfirm = () => {
    logout();
    setShowLogoutModal(false);
    navigate("/login");
  };

  const handleLogoutCancel = () => setShowLogoutModal(false);

  const handleNotificationClick = () => {
    navigate("/notifications");
    if (isMobile) setIsOpen(false);
  };

  if (!isAuthenticated) return null;

  return (
    <>
      <nav className="navbar">
        {isMobile && (
          <div className="menu-icon" onClick={toggleMenu}>
            <div className={`menu-line ${isOpen ? "open" : ""}`}></div>
            <div className={`menu-line ${isOpen ? "open" : ""}`}></div>
            <div className={`menu-line ${isOpen ? "open" : ""}`}></div>
          </div>
        )}

        <ul className={`nav-links ${isMobile ? "mobile" : ""} ${isOpen ? "open" : ""}`}>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/">DashBoard</Link></li>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/team-details">Team Details</Link></li>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/permission">Permission</Link></li>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/leave">Leaves</Link></li>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/shift-adjustment">Shift Adjustment</Link></li>
          <li onClick={() => isMobile && setIsOpen(false)}><Link to="/contact">Contact Us</Link></li>
        </ul>

        <div className="user-actions">
          <span className="user-name">
            Welcome, {user?.name || user?.email}
          </span>

          <div className="notification-icon" onClick={handleNotificationClick}>
            <span className="notification-bell">🔔</span>
            {notificationCount > 0 && (
              <span className="notification-count">{notificationCount}</span>
            )}
          </div>

          <div className="logout-icon" onClick={handleLogoutClick}>
            <span className="logout-symbol">⏻</span>
          </div>
        </div>
      </nav>

      <LogoutModal
        isOpen={showLogoutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
      />
    </>
  );
};

export default Navbar;
