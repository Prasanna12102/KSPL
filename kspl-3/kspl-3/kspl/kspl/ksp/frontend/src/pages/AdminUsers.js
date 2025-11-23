// File: frontend/src/pages/AdminUsers.js

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import './AdminUsers.css';

const AdminUsers = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedShifts, setSelectedShifts] = useState({});
  const [processingUserId, setProcessingUserId] = useState(null);

  // ✅ Hardcoded shift options
  const hardcodedShifts = ['Shift A', 'Shift B', 'Shift C'];

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('http://localhost:5000/api/team-members', {
        params: {
          team: user.team,
          role: user.role,
        },
      });
      setUsers(response.data.data);

      const initialSelectedShifts = {};
      response.data.data.forEach(u => {
        initialSelectedShifts[u.id] = u.shift || '';
      });
      setSelectedShifts(initialSelectedShifts);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to fetch users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'Admin') {
      fetchUsers();
    }
  }, [user, fetchUsers]);

  const handleShiftChangeAndAssign = async (userId, newShiftName) => {
    setSelectedShifts(prev => ({ ...prev, [userId]: newShiftName }));
    setProcessingUserId(userId);
    setMessage('');
    setError('');

    try {
      const response = await axios.put(
        `http://localhost:5000/api/admin/users/${userId}/assign-shift`,
        { shift_name: newShiftName, role: user.role }
      );
      setMessage(response.data.message);
      fetchUsers();
    } catch (err) {
      console.error('Error assigning shift:', err);
      setError(err.response?.data?.message || 'Failed to assign shift.');
    } finally {
      setProcessingUserId(null);
      setTimeout(() => setMessage(''), 3000);
      setTimeout(() => setError(''), 3000);
    }
  };

  if (!user || user.role !== 'Admin') {
    return (
      <div className="admin-users-container">
        <div className="access-denied-message">
          <h2>Access Denied</h2>
          <p>Only users with the 'Admin' role can manage users and assign shifts.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-users-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error && !message) {
    return (
      <div className="admin-users-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchUsers} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-users-container">
      <div className="admin-users-header">
        <h2>👥 Admin User Management</h2>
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

      <div className="users-table-container">
        {users.length === 0 ? (
          <div className="empty-state">
            <p>No users found.</p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Team</th>
                <th>Shift Assignment</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`role-badge ${u.role?.toLowerCase()}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <span className="team-badge">{u.team}</span>
                  </td>
                  <td>
                    {u.role === 'User' ? (
                      <select
                        value={selectedShifts[u.id] || ''}
                        onChange={(e) => handleShiftChangeAndAssign(u.id, e.target.value)}
                        className="shift-select"
                        disabled={processingUserId === u.id}
                      >
                        <option value="" disabled>
                          {u.shift ? `Current: ${u.shift}` : 'Select Shift'}
                        </option>
                        {hardcodedShifts.map(shiftName => (
                          <option key={shiftName} value={shiftName}>
                            {shiftName}
                          </option>
                        ))}
                      </select>
                    ) : (
                      u.shift || 'N/A'
                    )}
                    {processingUserId === u.id && (
                      <span style={{ marginLeft: '10px', fontSize: '0.8em', color: '#4299e1' }}>
                        Processing...
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
