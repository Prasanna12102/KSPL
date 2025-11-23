// File: frontend/src/components/RoleProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Assuming your AuthContext is here

const RoleProtectedRoute = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    // Optional: Show a loading spinner or message while authentication status is being determined
    return (
      <div style={{ textAlign: 'center', padding: '50px', fontSize: '1.2em', color: '#4a5568' }}>
        Loading authentication...
      </div>
    );
  }

  if (!isAuthenticated) {
    // User is not authenticated, redirect to login page
    return <Navigate to="/login" replace />;
  }

  // If a requiredRole is specified, check if the user has that role
  if (requiredRole && (!user || user.role !== requiredRole)) {
    // User is authenticated but does not have the required role
    // Display an access denied message or redirect to a general dashboard
    return (
      <div style={{ textAlign: 'center', padding: '50px', background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', maxWidth: '600px', margin: '50px auto' }}>
        <h2 style={{ color: '#e53e3e', marginBottom: '1rem' }}>Access Denied</h2>
        <p style={{ color: '#4a5568', fontSize: '1.1em', marginBottom: '1.5rem' }}>
          You do not have the necessary permissions to view this page.
        </p>
        <p style={{ color: '#718096', fontSize: '0.9em', marginBottom: '1rem' }}>
          Required role: <strong style={{ color: '#2d3748' }}>{requiredRole}</strong>
        </p>
        <p style={{ color: '#718096', fontSize: '0.9em', marginBottom: '2rem' }}>
          Your role: <strong style={{ color: '#2d3748' }}>{user?.role || 'N/A'}</strong>
        </p>
        <button
          onClick={() => window.history.back()}
          style={{
            backgroundColor: '#3182ce',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1em',
            fontWeight: '600',
            transition: 'background-color 0.3s ease',
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  // User is authenticated and has the required role (if specified), render children
  return children;
};

export default RoleProtectedRoute;
