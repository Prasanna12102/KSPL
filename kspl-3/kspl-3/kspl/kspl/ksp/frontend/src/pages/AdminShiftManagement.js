// File: src/components/AdminShiftManagement.js
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext"; // Assuming you have an AuthContext
import "./AdminShiftManagement.css";

const AdminShiftManagement = () => {
  const { user } = useAuth(); // Get current user from AuthContext
  const [shifts, setShifts] = useState([]);
  const [newShiftName, setNewShiftName] = useState("");
  const [editingShift, setEditingShift] = useState(null); // { id, shift_name }
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchShifts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("http://localhost:5000/api/shifts" );
      setShifts(response.data.data);
    } catch (err) {
      console.error("Error fetching shifts:", err);
      setError("Failed to fetch shifts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShifts();
  }, [fetchShifts]);

  const handleAddShift = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!newShiftName.trim()) {
      setError("Shift name cannot be empty.");
      return;
    }

    try {
      // Pass user role for simplified admin check on backend (replace with proper auth)
      const response = await axios.post("http://localhost:5000/api/shifts", {
        shift_name: newShiftName,
        role: user?.role, // For simplified backend check
      } );
      setMessage(response.data.message);
      setNewShiftName("");
      fetchShifts(); // Refresh the list
    } catch (err) {
      console.error("Error adding shift:", err);
      setError(err.response?.data?.message || "Failed to add shift.");
    }
  };

  const handleUpdateShift = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!editingShift || !editingShift.shift_name.trim()) {
      setError("Shift name cannot be empty.");
      return;
    }

    try {
      // Pass user role for simplified admin check on backend (replace with proper auth)
      const response = await axios.put(
        `http://localhost:5000/api/shifts/${editingShift.id}`,
        {
          shift_name: editingShift.shift_name,
          role: user?.role, // For simplified backend check
        }
       );
      setMessage(response.data.message);
      setEditingShift(null); // Exit editing mode
      fetchShifts(); // Refresh the list
    } catch (err) {
      console.error("Error updating shift:", err);
      setError(err.response?.data?.message || "Failed to update shift.");
    }
  };

  const handleDeleteShift = async (id) => {
    setError("");
    setMessage("");
    if (window.confirm("Are you sure you want to delete this shift?")) {
      try {
        // Pass user role for simplified admin check on backend (replace with proper auth)
        const response = await axios.delete(
          `http://localhost:5000/api/shifts/${id}`,
          {
            data: { role: user?.role }, // For DELETE, body needs to be in 'data'
          }
         );
        setMessage(response.data.message);
        fetchShifts(); // Refresh the list
      } catch (err) {
        console.error("Error deleting shift:", err);
        setError(err.response?.data?.message || "Failed to delete shift.");
      }
    }
  };

  if (!user || user.role !== "Admin") {
    return (
      <div className="admin-shift-container">
        <div className="access-denied-message">
          <h2>Access Denied</h2>
          <p>Only users with the 'Admin' role can manage shifts.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shift-container">
      <div className="admin-shift-header">
        <h2>⚙️ Admin Shift Management</h2>
        <div className="user-info">
          <span className="current-user">
            Welcome, <strong>{user?.username || user?.name}</strong>
          </span>
          <span className={`role-badge ${user?.role?.toLowerCase()}`}>
            {user?.role}
          </span>
        </div>
      </div>

      {message && <div className="message success-message">{message}</div>}
      {error && <div className="message error-message">{error}</div>}

      <div className="admin-shift-form-section">
        <h3>{editingShift ? "Edit Shift" : "Add New Shift"}</h3>
        <form onSubmit={editingShift ? handleUpdateShift : handleAddShift}>
          <div className="form-group">
            <label className="form-label">Shift Name:</label>
            <input
              type="text"
              className="form-input"
              value={editingShift ? editingShift.shift_name : newShiftName}
              onChange={(e) =>
                editingShift
                  ? setEditingShift({ ...editingShift, shift_name: e.target.value })
                  : setNewShiftName(e.target.value)
              }
              placeholder="e.g., Morning Shift, Night Shift"
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="submit-button">
              {editingShift ? "Update Shift" : "Add Shift"}
            </button>
            {editingShift && (
              <button
                type="button"
                className="clear-button"
                onClick={() => setEditingShift(null)}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-shift-list-section">
        <h3>Existing Shifts</h3>
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading shifts...</p>
          </div>
        ) : shifts.length === 0 ? (
          <div className="empty-state">
            <p>No shifts defined yet.</p>
            <small>Add new shifts using the form above.</small>
          </div>
        ) : (
          <div className="shifts-table-container">
            <table className="shifts-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Shift Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((shift) => (
                  <tr key={shift.id}>
                    <td>{shift.id}</td>
                    <td>{shift.shift_name}</td>
                    <td className="shift-actions">
                      <button
                        className="edit-button"
                        onClick={() => setEditingShift(shift)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => handleDeleteShift(shift.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminShiftManagement;
