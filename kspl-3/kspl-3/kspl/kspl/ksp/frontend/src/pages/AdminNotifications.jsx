import React, { useEffect, useState } from "react";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("notifications"); // "notifications" or "approvals"

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      const response = await fetch("http://localhost:5000/admin/notifications");
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  // Fetch pending users for approval
  const fetchPendingUsers = async () => {
    try {
      const response = await fetch("http://localhost:5000/admin/pending-users");
      const data = await response.json();
      setPendingUsers(data);
    } catch (error) {
      console.error("Error fetching pending users:", error);
    }
  };

  // Mark a notification as read
  const markAsRead = async (id) => {
    try {
      const response = await fetch("http://localhost:5000/admin/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      setMessage(result.message);
      fetchNotifications(); // Refresh list
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Approve or reject user
  const handleUserApproval = async (userId, approve) => {
    try {
      const response = await fetch("http://localhost:5000/admin/approve-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, approve }),
      });
      const result = await response.json();
      setMessage(result.message);
      fetchPendingUsers(); // Refresh pending users list
      fetchNotifications(); // Refresh notifications
    } catch (error) {
      console.error("Error processing user approval:", error);
      setMessage("Error processing user approval. Please try again.");
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchNotifications();
    fetchPendingUsers();
  }, []);

  // Clear message after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const tabStyle = {
    padding: "10px 20px",
    margin: "0 5px",
    backgroundColor: "#f8f9fa",
    border: "1px solid #dee2e6",
    borderRadius: "5px 5px 0 0",
    cursor: "pointer",
    borderBottom: "none"
  };

  const activeTabStyle = {
    ...tabStyle,
    backgroundColor: "#007bff",
    color: "white"
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
      <h2>📋 Admin Dashboard</h2>

      {message && (
        <div style={{ 
          color: "white", 
          backgroundColor: message.includes("Error") ? "#dc3545" : "#28a745",
          padding: "10px",
          borderRadius: "5px",
          marginBottom: "20px",
          fontWeight: "bold"
        }}>
          {message}
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ marginBottom: "20px", borderBottom: "1px solid #dee2e6" }}>
        <button
          style={activeTab === "notifications" ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab("notifications")}
        >
          📧 Notifications ({notifications.filter(n => n.notification_status === "Unread").length})
        </button>
        <button
          style={activeTab === "approvals" ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab("approvals")}
        >
          👥 Pending Approvals ({pendingUsers.length})
        </button>
      </div>

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <div>
          <h3>📧 System Notifications</h3>
          {notifications.length === 0 ? (
            <p>No notifications available.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "5px",
                  backgroundColor: n.notification_status === "Unread" ? "#fff3cd" : "#f9f9f9",
                  padding: "15px",
                  marginBottom: "15px",
                }}
              >
                <p>
                  <strong>📧 {n.username}</strong> ({n.email})
                </p>
                <p>Team: {n.team} | Role: {n.role}</p>
                <p>User Status: <strong>{n.user_status}</strong></p>
                <p>📝 Message: {n.message}</p>
                <p>📅 Date: {new Date(n.created_at).toLocaleString()}</p>
                <p>
                  Notification Status:{" "}
                  <span style={{ color: n.notification_status === "Unread" ? "red" : "green" }}>
                    {n.notification_status}
                  </span>
                </p>
                {n.notification_status === "Unread" && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* User Approvals Tab */}
      {activeTab === "approvals" && (
        <div>
          <h3>👥 Pending User Approvals</h3>
          {pendingUsers.length === 0 ? (
            <p>No pending user approvals.</p>
          ) : (
            pendingUsers.map((user) => (
              <div
                key={user.user_id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "5px",
                  backgroundColor: "#f8f9fa",
                  padding: "20px",
                  marginBottom: "15px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>
                      👤 {user.username}
                    </h4>
                    <p><strong>📧 Email:</strong> {user.email}</p>
                    <p><strong>🏢 Team:</strong> {user.team}</p>
                    <p><strong>👔 Role:</strong> {user.role}</p>
                    <p><strong>📅 Applied:</strong> {new Date(user.created_at).toLocaleString()}</p>
                    <p><strong>📊 Status:</strong> 
                      <span style={{ 
                        color: "#ffc107", 
                        fontWeight: "bold",
                        backgroundColor: "#fff3cd",
                        padding: "2px 8px",
                        borderRadius: "3px",
                        marginLeft: "5px"
                      }}>
                        {user.status}
                      </span>
                    </p>
                    {user.shift && <p><strong>🕐 Shift:</strong> {user.shift}</p>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <button
                      onClick={() => handleUserApproval(user.user_id, true)}
                      style={{
                        padding: "10px 20px",
                        backgroundColor: "#28a745",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        minWidth: "100px"
                      }}
                    >
                      ✅ Approve
                    </button>
                    <button
                      onClick={() => handleUserApproval(user.user_id, false)}
                      style={{
                        padding: "10px 20px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        minWidth: "100px"
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;
