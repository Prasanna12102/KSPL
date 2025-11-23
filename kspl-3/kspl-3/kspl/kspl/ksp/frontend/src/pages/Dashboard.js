
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();

  // useEffect(() => {
  //   if (!loading) {
  //     if (userRole === 'Admin') {
  //       navigate('/admin/dashboard');
  //     } else if (userRole === 'Manager') {
  //       navigate('/manager/dashboard');
  //     } else if (userRole === 'User') {
  //       navigate('/user/dashboard');
  //     } else {
  //       // If no specific role or unauthenticated, redirect to login
  //       navigate('/login');
  //     }
  //   }
  // }, [userRole, loading, navigate]);
  useEffect(() => {
    if (!loading) {
      if (userRole === 'Admin') {
        navigate('/admin/dashboard', { replace: true }); // Add { replace: true }
      } else if (userRole === 'Manager') {
        navigate('/manager/dashboard', { replace: true }); // Add { replace: true }
      } else if (userRole === 'User') {
        navigate('/user/dashboard', { replace: true }); // Add { replace: true }
      } else {
        // If no specific role or unauthenticated, redirect to login
        navigate('/login', { replace: true }); // Add { replace: true }
      }
    }
  }, [userRole, loading, navigate]);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div>
      <h1>Redirecting to your dashboard...</h1>
    </div>
  );
};

export default Dashboard;


