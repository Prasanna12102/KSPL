import React, { useEffect, useState } from "react";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [message, setMessage] = useState("");

  const fetchNotifications = async () => {
    try {
      const response = await fetch("http://localhost:5000/admin/notifications");
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      const response = await fetch("http://localhost:5000/admin/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      setMessage(result.message);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>📋 Admin Notifications</h2>
      {message && <p style={{ color: "green", fontWeight: "bold" }}>{message}</p>}
      {notifications.length === 0 ? (
        <p>No notifications available.</p>
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "5px",
              backgroundColor: "#f9f9f9",
              padding: "15px",
              marginBottom: "15px",
            }}
          >
            <p><strong>📧 {n.username}</strong> ({n.email})</p>
            <p>Team: {n.team} | Role: {n.role}</p>
            <p>Status: <strong>{n.user_status}</strong></p>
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
  );
};

export default AdminNotifications;
