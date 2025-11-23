import React, { useEffect, useState } from "react";

const AdminNotifications = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [message, setMessage] = useState("");

  // ✅ Fetch pending users from backend on component mount
  useEffect(() => {
    fetch("http://localhost:5000/admin/pending-users")
      .then((res) => res.json())
      .then((data) => setPendingUsers(data))
      .catch((err) => console.error("Error fetching pending users:", err));
  }, []);

  // ✅ Handle approval or rejection
  const handleApproval = async (userId, approve) => {
    try {
      const res = await fetch("http://localhost:5000/admin/approve-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, approve }),
      });

      const data = await res.json();
      setMessage(data.message);

      // ✅ Remove user from the list after approval/rejection
      setPendingUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
    } catch (error) {
      console.error("Error updating user status:", error);
      setMessage("Failed to update user status.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Pending User Approvals</h2>

      {/* ✅ Display result message */}
      {message && (
        <p style={{ color: "green", fontWeight: "bold", marginTop: "10px" }}>{message}</p>
      )}


<button
  onClick={() => window.location.reload()}
  style={{
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    padding: "8px 12px",
    borderRadius: "4px",
    marginBottom: "15px",
    cursor: "pointer",
  }}
>
  🔄 Refresh
</button>

      {/* ✅ List pending users */}
      {pendingUsers.length === 0 ? (
        <p>No pending users at the moment.</p>
      ) : (
        pendingUsers.map((user) => (
          <div
            key={user.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "5px",
              margin: "10px 0",
              padding: "15px",
              backgroundColor: "#f9f9f9",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <p><strong>Username:</strong> {user.username}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Team:</strong> {user.team}</p>
            <p><strong>Role:</strong> {user.role}</p>

            <button
              onClick={() => handleApproval(user.id, true)}
              style={{
                marginRight: "10px",
                backgroundColor: "#4CAF50",
                color: "white",
                padding: "8px 14px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              ✅ Accept
            </button>

            <button
              onClick={() => handleApproval(user.id, false)}
              style={{
                backgroundColor: "#f44336",
                color: "white",
                padding: "8px 14px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              ❌ Reject
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminNotifications;
