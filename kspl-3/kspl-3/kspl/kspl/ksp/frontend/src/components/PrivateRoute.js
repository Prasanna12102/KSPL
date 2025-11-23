// File: src/components/PrivateRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Assuming your AuthContext is here

const PrivateRoute = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    // You might want a loading spinner here
    return <div>Loading authentication...</div>;
  }

  if (!isAuthenticated) {
    // User is not authenticated, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    // User is authenticated but does not have the required role
    // You can redirect to a different page or show an access denied message
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#e53e3e' }}>
        <h2>Access Denied</h2>
        <p>You do not have the necessary permissions to view this page.</p>
        <p>Required role: <strong>{requiredRole}</strong></p>
        <p>Your role: <strong>{user?.role || 'N/A'}</strong></p>
        <button onClick={() => window.history.back()} style={{
          backgroundColor: '#3182ce', color: 'white', border: 'none',
          padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', marginTop: '20px'
        }}>Go Back</button>
      </div>
    );
  }

  // User is authenticated and has the required role (if specified)
  return children;
};

export default PrivateRoute;
