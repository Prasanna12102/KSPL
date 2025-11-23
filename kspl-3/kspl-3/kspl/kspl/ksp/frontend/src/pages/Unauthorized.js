import React from 'react';

const Unauthorized = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      textAlign: 'center',
      backgroundColor: '#f8d7da',
      color: '#721c24',
      padding: '20px',
      borderRadius: '8px',
      margin: '20px'
    }}>
      <h1>403 - Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <p>Please contact your administrator if you believe this is an error.</p>
      <button 
        onClick={() => window.history.back()}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        Go Back
      </button>
    </div>
  );
};

export default Unauthorized;


