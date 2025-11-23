import React, { useEffect, useState, useCallback } from 'react';
import './Dashboard.css'; 
import axios from 'axios'; 
import { useAuth } from '../contexts/AuthContext'; 

const AdminDashboard = () => {
  // --- STATE MANAGEMENT ---
  // Kept only the state needed for displaying data
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [users, setUsers] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- API CONFIGURATION ---
  const API_URL = 'http://localhost:5000';

  // --- DATA FETCHING ---
  // Fetches summary cards data (Total Users, Teams, etc. )
  const fetchDashboardData = useCallback(async () => {
    if (!user?.token) return;
    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setDashboardData(response.data);
    } catch (err) {
      console.error("❌ Error fetching admin dashboard data:", err);
      setError("Failed to load admin dashboard data. " + (err.response?.data?.message || err.message));
    }
  }, [user?.token]);

  // Fetches the list of all users
  const fetchUsers = useCallback(async () => {
    if (!user?.token) {
      setError("User not authenticated.");
      return;
    }
    try {
      // This endpoint correctly points to your backend route
      const response = await axios.get(`${API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      // The user ID from this route is `user_id`, which we map to `id` for React's key prop
      setUsers(response.data.map(u => ({ ...u, id: u.user_id })));
    } catch (err) {
      console.error("❌ Error fetching users:", err);
      setError("Failed to load user list. " + (err.response?.data?.message || err.message));
    }
  }, [user?.token]);

  // --- COMPONENT LIFECYCLE ---
  // Runs once when the component mounts to load all necessary data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      // Fetch both sets of data concurrently for better performance
      await Promise.all([
        fetchDashboardData(),
        fetchUsers()
      ]);
      setLoading(false);
    };

    if (user?.token) {
      loadData();
    } else {
      setLoading(false);
      setError("User not authenticated.");
    }
  }, [user, fetchDashboardData, fetchUsers]);

  // --- RENDER LOGIC ---
  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading Admin Dashboard...</div>;
  }

  if (error) {
    return <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Admin Dashboard</h1>

      {/* Dashboard Summary Cards */}
      {dashboardData && (
        <div className="admin-summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div className="dashboard-card">
            <h3>Total Users</h3>
            <p>{dashboardData.totalUsers}</p>
          </div>
          <div className="dashboard-card">
            <h3>Number of Teams</h3>
            <p>{dashboardData.numberOfTeams}</p>
          </div>
          <div className="dashboard-card">
            <h3>New Signups (Last Month)</h3>
            <p>{dashboardData.newSignupsLastMonth}</p>
          </div>
        </div>
      )}

      {/* User List Table (Simplified) */}
      <div className="user-list-section" style={{ marginBottom: '40px', padding: '20px', border: '1px solid #eee', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
        <h2>All Users</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              {/* ✅ MODIFIED: Removed Shift and Actions headers */}
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Username</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Team</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Role</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                {/* ✅ MODIFIED: colSpan is now 5 */}
                <td colSpan="5" style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>No users found.</td>
              </tr>
            ) : (
              users.map(userItem => (
                <tr key={userItem.id}>
                  {/* ✅ MODIFIED: Removed Shift and Actions cells */}
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{userItem.username}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{userItem.email}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{userItem.team}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{userItem.role}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{userItem.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;