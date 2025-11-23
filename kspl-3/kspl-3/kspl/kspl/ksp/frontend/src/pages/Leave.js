import React, { useState, useEffect } from "react";
import "./Permission.css"; // Reusing the same CSS for now

const Leave = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    team: "",
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const [popupMessage, setPopupMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get user info from localStorage on component mount
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
      // Pre-fill form with user data
      setFormData(prev => ({
        ...prev,
        name: storedUser.username || storedUser.name || "",
        team: storedUser.team || ""
      }));
    } else {
      setPopupMessage("❌ User not found. Please log in again.");
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "reason" && value.length > 500) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    setFormData({
      name: user?.username || user?.name || "",
      team: user?.team || "",
      fromDate: new Date().toISOString().slice(0, 10),
      toDate: new Date().toISOString().slice(0, 10),
      reason: "",
    });
    setPopupMessage("");
    setSubmittedMessage("");
  };

  const handleSubmit = async () => {
    const { name, team, fromDate, toDate, reason } = formData;

    // Validation
    if (!name || !team || !fromDate || !toDate) {
      setPopupMessage("❌ Please fill out all required fields including Name, Team, From Date, and To Date.");
      return;
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setPopupMessage("❌ 'From Date' cannot be after 'To Date'.");
      return;
    }

    if (!user || !user.id) {
      setPopupMessage("❌ User information not available. Please log in again.");
      return;
    }

    setIsSubmitting(true);
    setPopupMessage("");
    setSubmittedMessage("");

    try {
      const response = await fetch("http://localhost:5000/leaves/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          team, 
          fromDate, 
          toDate, 
          reason,
          userId: user.id // Include user ID for proper tracking
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmittedMessage("✅ " + data.message);
        // Clear form after successful submission
        handleClear();
        // Show success alert
        alert("✅ Leave request submitted successfully! Your manager will be notified.");
      } else {
        setPopupMessage("❌ " + (data.message || "Something went wrong"));
      }
    } catch (err) {
      console.error("Error submitting leave:", err);
      setPopupMessage("❌ Server error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state if user data is not available
  if (!user) {
    return (
      <div className="permission-container">
        <div className="loading-message">
          <p>Loading user information...</p>
          {popupMessage && <p className="error-text">{popupMessage}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="permission-container">
      <div className="permission-header">
        <h2>Leave Request Form</h2>
        <div className="user-info">
          <span className="current-user">
            Logged in as: <strong>{user.username || user.name}</strong>
          </span>
          <span className={`role-badge ${user.role?.toLowerCase()}`}>
            {user.role}
          </span>
          <span className="team-badge">
            {user.team}
          </span>
        </div>
      </div>

      <div className="permission-form">
        <div className="form-group">
          <label className="form-label">Name: <span className="required">*</span></label>
          <input
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className="form-input"
            placeholder="Enter your name"
            disabled={true} // Disable since it's auto-filled from user data
          />
        </div>

        <div className="form-group">
          <label className="form-label">Team: <span className="required">*</span></label>
          <select
            name="team"
            value={formData.team}
            onChange={handleChange}
            className="form-input"
            disabled={true} // Disable since it's auto-filled from user data
          >
            <option value="">Select your team</option>
            <option value="Team A">Team A</option>
            <option value="Team B">Team B</option>
            <option value="Team C">Team C</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">From Date: <span className="required">*</span></label>
            <input
              name="fromDate"
              type="date"
              value={formData.fromDate}
              onChange={handleChange}
              className="form-input"
            />
          </div>
          <br></br>
          <div className="form-group">
            <label className="form-label">To Date: <span className="required">*</span></label>
            <input
              name="toDate"
              type="date"
              value={formData.toDate}
              onChange={handleChange}
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Reason:</label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="form-textarea"
            maxLength={1000}
            placeholder="Please provide a detailed reason for your leave request..."
          />
          <div className="char-count">{formData.reason.length} / 1000 characters</div>
        </div>

        {popupMessage && (
          <div className="message error-message">
            {popupMessage}
          </div>
        )}

        {submittedMessage && (
          <div className="message success-message">
            {submittedMessage}
          </div>
        )}

        <div className="form-actions">
          <button 
            onClick={handleSubmit} 
            className="submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "📤 Submit Request"}
          </button>
          <button 
            onClick={handleClear} 
            className="clear-button"
            disabled={isSubmitting}
          >
            🗑️ Clear Form
          </button>
        </div>

        <div className="form-info">
          <p><strong>Note:</strong> Your leave request will be sent to your team manager for approval. You will receive a notification once it has been reviewed.</p>
        </div>
      </div>
    </div>
  );
};

export default Leave;


