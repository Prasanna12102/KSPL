import React, { useState, useEffect } from "react";
import "./Permission.css";

const Permission = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    team: "",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5),
    reason: "",
    hours: "",
    number: "",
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
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      reason: "",
      hours: "",
      number: "",
    });
    setPopupMessage("");
    setSubmittedMessage("");
  };

  const handleSubmit = async () => {
    const { name, number, team, date, time, reason, hours } = formData;

    // Validation
    if (!name || !team) {
      setPopupMessage("❌ Please fill out all required fields including Name and Team.");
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
      const response = await fetch("http://localhost:5000/permissions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          team, 
          date, 
          time, 
          reason, 
          hours: parseInt(hours) || 0, 
          number: parseInt(number) || 0,
          userId: user.id // Include user ID for proper tracking
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmittedMessage("✅ " + data.message);
        // Clear form after successful submission
        handleClear();
        // Show success alert
        alert("✅ Permission request submitted successfully! Your manager will be notified.");
      } else {
        setPopupMessage("❌ " + (data.message || "Something went wrong"));
      }
    } catch (err) {
      console.error("Error submitting permission:", err);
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
        <h2>📝 Permission Request Form</h2>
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
            <label className="form-label">Date:</label>
            <input
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className="form-input"
            />
          </div>
          <br></br>
          <div className="form-group">
            <label className="form-label">Time:</label>
            <input
              name="time"
              type="time"
              value={formData.time}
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
            placeholder="Please provide a detailed reason for your permission request..."
          />
          <div className="char-count">{formData.reason.length} / 1000 characters</div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Hours:</label>
            <input
              name="hours"
              type="number"
              value={formData.hours}
              onChange={handleChange}
              className="form-input"
              min="0"
              max="24"
              placeholder="Number of hours"
            />
          </div>
          <br></br>
          <div className="form-group">
            <label className="form-label">Permission No:</label>
            <input
              name="number"
              type="number"
              value={formData.number}
              onChange={handleChange}
              className="form-input"
              min="0"
              // placeholder="Permission number (if applicable)"
            />
          </div>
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
          <p><strong>Note:</strong> Your permission request will be sent to your team manager for approval. You will receive a notification once it has been reviewed.</p>
        </div>
      </div>
    </div>
  );
};

export default Permission;