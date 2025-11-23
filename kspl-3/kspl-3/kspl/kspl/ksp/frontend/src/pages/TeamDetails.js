import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import './TeamDetails.css'; // Your existing CSS
 // A new CSS file for the modals (code provided below)

// Modal Component for Add/Edit User
const UserModal = ({ user, onClose, onSave, isNewUser }) => {
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    password: '', // Only for new users
    phone_no: user?.phone_no || '',
    address: user?.address || '',
    team: user?.team || '',
    role: user?.role || 'User',
    status: user?.status || 'Approved',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Remove password field if it's empty (for edits)
    const dataToSave = { ...formData };
    if (!dataToSave.password) {
      delete dataToSave.password;
    }
    onSave(dataToSave);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2>{isNewUser ? 'Add New User' : `Edit User: ${user.username}`}</h2>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Username" required />
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
            {isNewUser && (
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Password" required />
            )}
            <input type="text" name="phone_no" value={formData.phone_no} onChange={handleChange} placeholder="Phone Number (Optional)" />
            <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Address (Optional)" />
            <select name="team" value={formData.team} onChange={handleChange} required>
              <option value="">Select Team</option>
              <option value="Team A">Team A</option>
              <option value="Team B">Team B</option>
              <option value="Team C">Team C</option>
              <option value="Admin">Admin Team</option>
            </select>
            <select name="role" value={formData.role} onChange={handleChange} required>
              <option value="">Select Role</option>
              <option value="User">User</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
            <select name="status" value={formData.status} onChange={handleChange} required>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-cancel">Cancel</button>
            <button type="submit" className="btn-save">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};


const TeamDetails = () => {
  const { user: currentUser } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for Admin actions
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // User object for editing, or null for adding
  const [isNewUser, setIsNewUser] = useState(false);
  const [message, setMessage] = useState(''); // For success/error feedback

  const API_URL = 'http://localhost:5000';

  const fetchTeamMembers = useCallback(async ( ) => {
    if (!currentUser?.team || !currentUser?.role) return;
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/team-members`, {
        params: { team: currentUser.team, role: currentUser.role },
      });
      // The backend uses 'name', let's standardize to 'username' for consistency with forms
      setTeamMembers(response.data.data.map(m => ({ ...m, username: m.name })));
    } catch (err) {
      setError('Failed to fetch team members.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchTeamMembers();
  }, [fetchTeamMembers]);

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  // --- ADMIN ACTION HANDLERS ---
  const handleOpenModal = (userToEdit = null) => {
    if (userToEdit) {
      setEditingUser(userToEdit);
      setIsNewUser(false);
    } else {
      setEditingUser({}); // Empty object for a new user
      setIsNewUser(true);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleSaveUser = async (userData) => {
    try {
      if (isNewUser) {
        // ADD USER
        await axios.post(`${API_URL}/api/admin/users`, userData, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        showMessage('User added successfully!');
      } else {
        // UPDATE USER
        await axios.put(`${API_URL}/api/admin/users/${editingUser.id}`, userData, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        showMessage('User updated successfully!');
      }
      handleCloseModal();
      fetchTeamMembers(); // Refresh the list
    } catch (err) {
      console.error('Failed to save user:', err);
      showMessage(err.response?.data?.message || 'An error occurred.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_URL}/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        showMessage('User deleted successfully.');
        fetchTeamMembers(); // Refresh the list
      } catch (err) {
        console.error('Failed to delete user:', err);
        showMessage(err.response?.data?.message || 'Failed to delete user.');
      }
    }
  };

  const filteredMembers = teamMembers.filter(
    (member) =>
      (member.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.role || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.team || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadgeColor = (role) => `role-badge ${role?.toLowerCase()}`;

  if (loading) return <div className="loading-spinner"><div className="spinner"></div><p>Loading...</p></div>;
  if (error) return <div className="error-message"><h2>Error</h2><p>{error}</p></div>;

  return (
    <div className="team-details-container">
      {isModalOpen && <UserModal user={editingUser} onClose={handleCloseModal} onSave={handleSaveUser} isNewUser={isNewUser} />}
      
      <div className="team-header">
        <h1>Team Details</h1>
        {message && <div className="action-message">{message}</div>}
        {currentUser.role === 'Admin' && (
          <div className="admin-actions-header">
            {/* <p>As an Admin, you can manage all users.</p> */}
            <button onClick={() => handleOpenModal()} className="add-user-btn">
              + Add New User
            </button>
          </div>
        )}
      </div>

      <div className="search-section">
        <input
          type="text"
          placeholder="Search by name, role, email, or team..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="team-members-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Team</th>
              <th>Date Joined</th>
              {currentUser.role === 'Admin' && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((member) => (
              <tr key={member.id}>
                <td>{member.username}{member.id === currentUser.id && <span className="you-badge">You</span>}</td>
                <td><span className={getRoleBadgeColor(member.role)}>{member.role}</span></td>
                <td>{member.email}</td>
                <td><span className="team-badge">{member.team}</span></td>
                <td>{new Date(member.created_at).toLocaleDateString()}</td>
                {currentUser.role === 'Admin' && (
                  <td className="actions-cell">
                    <button onClick={() => handleOpenModal(member)} className="btn-edit">Edit</button>
                    <button onClick={() => handleDeleteUser(member.id)} className="btn-delete">Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamDetails;
