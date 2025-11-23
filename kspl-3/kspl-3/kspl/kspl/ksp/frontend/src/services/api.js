// API service for handling all dashboard data and backend communication
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

// Generic API utility functions
export const apiUtils = {
  // Handle API errors
  handleError: (error) => {
    console.error('API Error:', error);
    return {
      success: false,
      message: error.message || 'An unexpected error occurred',
      error: error
    };
  },

  // Format API response
  formatResponse: (data) => {
    return {
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    };
  }
};

// Dashboard API endpoints
export const dashboardAPI = {
  // Get user dashboard data
  getUserDashboard: async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/user/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user dashboard data');
      return await response.json();
    } catch (error) {
      console.error('Error fetching user dashboard:', error);
      throw error;
    }
  },

  // Get manager dashboard data
  getManagerDashboard: async (managerId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/manager/${managerId}`);
      if (!response.ok) throw new Error('Failed to fetch manager dashboard data');
      return await response.json();
    } catch (error) {
      console.error('Error fetching manager dashboard:', error);
      throw error;
    }
  },

  // Get admin dashboard data
  getAdminDashboard: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard/admin`);
      if (!response.ok) throw new Error('Failed to fetch admin dashboard data');
      return await response.json();
    } catch (error) {
      console.error('Error fetching admin dashboard:', error);
      throw error;
    }
  }
};

// Permissions API endpoints
export const permissionsAPI = {
  // Get all permission requests
  getAllPermissions: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/permissions`);
      if (!response.ok) throw new Error('Failed to fetch permissions');
      return await response.json();
    } catch (error) {
      console.error('Error fetching permissions:', error);
      throw error;
    }
  },

  // Get permission statistics
  getPermissionStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/permissions/stats`);
      if (!response.ok) throw new Error('Failed to fetch permission statistics');
      return await response.json();
    } catch (error) {
      console.error('Error fetching permission stats:', error);
      throw error;
    }
  },

  // Update permission status
  updatePermissionStatus: async (permissionId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/permissions/${permissionId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update permission status');
      return await response.json();
    } catch (error) {
      console.error('Error updating permission status:', error);
      throw error;
    }
  }
};

// Shift Adjustments API endpoints
export const shiftAdjustmentsAPI = {
  // Get all shift adjustments
  getAllShiftAdjustments: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/shift-adjustments`);
      if (!response.ok) throw new Error('Failed to fetch shift adjustments');
      return await response.json();
    } catch (error) {
      console.error('Error fetching shift adjustments:', error);
      throw error;
    }
  },

  // Get shift adjustment statistics
  getShiftAdjustmentStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/shift-adjustments/stats`);
      if (!response.ok) throw new Error('Failed to fetch shift adjustment statistics');
      return await response.json();
    } catch (error) {
      console.error('Error fetching shift adjustment stats:', error);
      throw error;
    }
  },

  // Update shift adjustment status
  updateShiftAdjustmentStatus: async (adjustmentId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/shift-adjustments/${adjustmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update shift adjustment status');
      return await response.json();
    } catch (error) {
      console.error('Error updating shift adjustment status:', error);
      throw error;
    }
  }
};

export default {
  dashboardAPI,
  permissionsAPI,
  shiftAdjustmentsAPI,
  apiUtils
};

