// Enhanced ShiftAdjustment.js with improved UI and better error handling
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./ShiftAdjustment.css";

const ShiftAdjustment = () => {
  // Hardcoded shifts for the dropdown options
  const allShifts = ["Shift A", "Shift B", "Shift C"];

  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    team: "",
    requestDate: new Date().toISOString().slice(0, 10),
    currentShift: "",
    desiredShift: "",
    swapWithUserId: "",
    reason: "",
  });

  const [popupMessage, setPopupMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allTeammates, setAllTeammates] = useState([]);
  const [loadingTeammates, setLoadingTeammates] = useState(false);
  const [shiftHistory, setShiftHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Effect to load user data from localStorage and fetch current shift
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
      setFormData((prev) => ({
        ...prev,
        name: storedUser.username || storedUser.name || "",
        team: storedUser.team || "",
      }));

      // If the user has the 'User' role, fetch their current shift
      if (storedUser.role === 'User') {
        fetchUserCurrentShift(storedUser.id);
        fetchShiftHistory(storedUser.id);
      }
    } else {
      setPopupMessage("❌ User not found. Please log in again.");
    }
  }, []);

  // Function to fetch user's current shift
  const fetchUserCurrentShift = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/users/${userId}/shift`);
      if (response.data.shift) {
        setFormData(prev => ({ ...prev, currentShift: response.data.shift }));
        console.log("✅ Current shift loaded:", response.data.shift);
      } else {
        console.log("⚠️ No shift assigned to user");
      }
    } catch (err) {
      console.error("Failed to fetch user's current shift:", err);
      setPopupMessage("⚠️ Could not load your current shift. Please select it manually.");
    }
  };

  // Function to fetch shift adjustment history
  const fetchShiftHistory = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/shift-adjustments/history/${userId}`);
      setShiftHistory(response.data.data || []);
      console.log("✅ Shift history loaded:", response.data.data?.length || 0, "records");
    } catch (err) {
      console.error("Failed to fetch shift history:", err);
    }
  };

  // Callback to fetch potential swap partners
  const fetchAllTeammates = useCallback(async () => {
    if (!user || !user.team || !formData.desiredShift) {
      setAllTeammates([]);
      return;
    }

    setLoadingTeammates(true);
    try {
      const response = await axios.get(
        "http://localhost:5000/api/team-members-for-swap",
        {
          params: {
            team: user.team,
            currentUserId: user.id,
            targetShift: formData.desiredShift,
          },
        }
      );
      setAllTeammates(response.data.data);
      console.log("✅ Found", response.data.data.length, "potential swap partners");
    } catch (error) {
      console.error("Error fetching teammates:", error);
      setAllTeammates([]);
      setPopupMessage("⚠️ Could not load teammates for swap. You can still submit a direct request to your manager.");
    } finally {
      setLoadingTeammates(false);
    }
  }, [user, formData.desiredShift]);

  // Effect to trigger fetching teammates when user or desiredShift changes
  useEffect(() => {
    if (user && formData.desiredShift) {
      fetchAllTeammates();
    } else {
      setAllTeammates([]);
      setFormData(prev => ({ ...prev, swapWithUserId: "" }));
    }
  }, [user, formData.desiredShift, fetchAllTeammates]);

  // Handles changes in form input fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Reset desired shift and swap partner when current shift changes
    if (name === "currentShift") {
      setFormData((prev) => ({ ...prev, desiredShift: "", swapWithUserId: "" }));
    }
    // Reset swap partner when desired shift changes
    if (name === "desiredShift") {
      setFormData((prev) => ({ ...prev, swapWithUserId: "" }));
    }
  };

  // Clears the form fields
  const handleClear = () => {
    setFormData({
      name: user?.username || user?.name || "",
      team: user?.team || "",
      requestDate: new Date().toISOString().slice(0, 10),
      currentShift: "",
      desiredShift: "",
      swapWithUserId: "",
      reason: "",
    });
    setPopupMessage("");
    setSubmittedMessage("");
    setAllTeammates([]);
    
    // Reload current shift
    if (user && user.role === 'User') {
      fetchUserCurrentShift(user.id);
    }
  };

  // Handles form submission
  const handleSubmit = async () => {
    const { name, team, requestDate, currentShift, desiredShift, swapWithUserId, reason } = formData;

    // Enhanced validation
    if (!name || !team || !requestDate || !currentShift || !desiredShift) {
      setPopupMessage("❌ Please fill out all required fields.");
      return;
    }

    if (currentShift === desiredShift) {
      setPopupMessage("❌ Current shift and desired shift cannot be the same.");
      return;
    }

    if (!user || !user.id) {
      setPopupMessage("❌ User information not available. Please log in again.");
      return;
    }

    // Find the username of the selected swap partner for submission
    const selectedSwapTeammate = allTeammates.find(
      (tm) => tm.id === parseInt(swapWithUserId)
    );
    const swapWithUsername = selectedSwapTeammate ? selectedSwapTeammate.username : null;

    setIsSubmitting(true);
    setPopupMessage("");
    setSubmittedMessage("");

    try {
      const response = await axios.post("http://localhost:5000/shift-adjustments/submit", {
        name,
        team,
        requestDate,
        currentShift,
        desiredShift,
        swapWithUserId: swapWithUserId || null,
        swapWithUsername: swapWithUsername || null,
        reason,
        userId: user.id,
      });

      const data = response.data;

      if (response.status === 200) {
        setSubmittedMessage("✅ " + data.message);
        
        // Show success message based on request type
        if (swapWithUsername) {
          alert(`✅ Shift swap request sent to ${swapWithUsername}! They will be notified to review your request.`);
        } else {
          alert("✅ Shift adjustment request sent to your manager for approval!");
        }
        
        handleClear();
        
        // Refresh shift history
        if (user && user.id) {
          fetchShiftHistory(user.id);
        }
      } else {
        setPopupMessage("❌ " + (data.message || "Something went wrong"));
      }
    } catch (err) {
      console.error("Error submitting shift adjustment:", err);
      const errorMessage = err.response?.data?.message || err.message || "Server error occurred";
      setPopupMessage("❌ " + errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter desired shift options to exclude the current shift
  const desiredShiftOptions = allShifts.filter(
    (shift) => shift !== formData.currentShift
  );

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusColors = {
      'Pending Swap Partner Approval': 'status-pending',
      'Swap Partner Approved': 'status-approved',
      'Swap Partner Rejected': 'status-rejected',
      'Pending Manager Approval': 'status-pending',
      'Manager Approved': 'status-approved',
      'Manager Rejected': 'status-rejected',
    };
    
    return (
      <span className={`status-badge ${statusColors[status] || 'status-unknown'}`}>
        {status}
      </span>
    );
  };

  // Render loading state if user data is not available
  if (!user) {
    return (
      <div className="shift-adjustment-container">
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Loading user information...</p>
        </div>
      </div>
    );
  }

  // Do not render the form if the user is not a 'User'
  if (user.role !== 'User') {
    return (
      <div className="shift-adjustment-container">
        <div className="access-denied-message">
          <h2>Access Denied</h2>
          <p>Only users with the 'User' role can submit shift adjustment requests.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shift-adjustment-container">
      <div className="shift-adjustment-header">
        <h2>🔄 Shift Adjustment Request</h2>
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

      {/* History Toggle Button */}
      <div className="history-toggle">
        <button 
          onClick={() => setShowHistory(!showHistory)} 
          className="history-button"
          type="button"
        >
          📋 {showHistory ? 'Hide' : 'Show'} Request History ({shiftHistory.length})
        </button>
      </div>

      {/* History Section */}
      {showHistory && (
        <div className="history-section">
          <h3>📋 Your Shift Request History</h3>
          {shiftHistory.length === 0 ? (
            <p className="no-history">No previous shift requests found.</p>
          ) : (
            <div className="history-list">
              {shiftHistory.map((request) => (
                <div key={request.id} className="history-item">
                  <div className="history-header">
                    <span className="history-date">
                      {new Date(request.request_date).toLocaleDateString()}
                    </span>
                    {getStatusBadge(request.status)}
                  </div>
                  <div className="history-details">
                    <p><strong>From:</strong> {request.current_shift} <strong>To:</strong> {request.desired_shift}</p>
                    {request.swap_with_username && (
                      <p><strong>Swap Partner:</strong> {request.swap_with_username}</p>
                    )}
                    {request.reason && (
                      <p><strong>Reason:</strong> {request.reason}</p>
                    )}
                    <p><strong>Submitted:</strong> {new Date(request.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="shift-adjustment-form">
        <div className="form-group">
          <label className="form-label">Name: <span className="required">*</span></label>
          <input 
            name="name" 
            type="text" 
            value={formData.name} 
            className="form-input" 
            disabled 
          />
        </div>

        <div className="form-group">
          <label className="form-label">Team: <span className="required">*</span></label>
          <input 
            name="team" 
            type="text" 
            value={formData.team} 
            className="form-input" 
            disabled 
          />
        </div>

        <div className="form-group">
          <label className="form-label">Request Date: <span className="required">*</span></label>
          <input 
            name="requestDate" 
            type="date" 
            value={formData.requestDate} 
            onChange={handleChange} 
            className="form-input"
            min={new Date().toISOString().slice(0, 10)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Current Shift: <span className="required">*</span></label>
          <select 
            name="currentShift" 
            value={formData.currentShift} 
            onChange={handleChange} 
            className="form-input"
          >
            <option value="">Select Current Shift</option>
            {allShifts.map((shift) => (
              <option key={shift} value={shift}>{shift}</option>
            ))}
          </select>
          {/* <small className="form-hint">
            This should match your currently assigned shift.
          </small> */}
        </div>

        <div className="form-group">
          <label className="form-label">Desired Shift: <span className="required">*</span></label>
          <select 
            name="desiredShift" 
            value={formData.desiredShift} 
            onChange={handleChange} 
            className="form-input" 
            disabled={!formData.currentShift}
          >
            <option value="">Select Desired Shift</option>
            {desiredShiftOptions.map((shift) => (
              <option key={shift} value={shift}>{shift}</option>
            ))}
          </select>
          {!formData.currentShift && (
            <small className="warning-text">Select your current shift first.</small>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Person to Swap With :</label>
          <select 
            name="swapWithUserId" 
            value={formData.swapWithUserId} 
            onChange={handleChange} 
            className="form-input" 
            disabled={!formData.desiredShift || loadingTeammates}
          >
            <option value="">
              {loadingTeammates ? "Loading teammates..." : "Select Teammate "}
            </option>
            {allTeammates.map((teammate) => (
              <option key={teammate.id} value={teammate.id}>
                {teammate.username}
              </option>
            ))}
          </select>
          
          {!formData.desiredShift && (
            <small className="info-text">Select a desired shift to see available teammates.</small>
          )}
          
          {formData.desiredShift && !loadingTeammates && allTeammates.length === 0 && (
            <small className="warning-text">
              No teammates found on {formData.desiredShift}. Your request will go directly to your manager.
            </small>
          )}
          
          {/* {formData.desiredShift && allTeammates.length > 0 && (
            <small className="info-text">
              Select a teammate to swap shifts with, or leave blank to request a direct shift change from your manager.
            </small>
          )} */}
        </div>

        <div className="form-group">
          <label className="form-label">Reason for Request:</label>
          <textarea 
            name="reason" 
            value={formData.reason} 
            onChange={handleChange} 
            className="form-textarea" 
            maxLength={1000} 
            placeholder="Please provide a reason for your shift adjustment request ..."
            rows={10}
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

        {/* <div className="form-info">
          <div className="info-box">
            <h4>📋 How it works:</h4>
            <ul>
              <li><strong>With Swap Partner:</strong> If you select a teammate, they'll be notified to approve/reject the swap. If approved, your manager will then review it.</li>
              <li><strong>Direct Request:</strong> If no teammate is selected, your request goes directly to your manager for approval.</li>
              <li><strong>Notifications:</strong> You'll receive notifications about the status of your request at each step.</li>
            </ul>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default ShiftAdjustment;

