// src/components/LogoutModal.js
import React from 'react';

const LogoutModal = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modal: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '10px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      maxWidth: '400px',
      width: '90%',
      textAlign: 'center'
    },
    title: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#003366',
      marginBottom: '15px'
    },
    message: {
      fontSize: '16px',
      color: '#333',
      marginBottom: '25px',
      lineHeight: '1.5'
    },
    buttonContainer: {
      display: 'flex',
      gap: '15px',
      justifyContent: 'center'
    },
    button: {
      padding: '10px 20px',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      cursor: 'pointer',
      minWidth: '80px',
      transition: 'background-color 0.3s'
    },
    confirmButton: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    cancelButton: {
      backgroundColor: '#6c757d',
      color: 'white'
    }
  };

  return (
    <div style={styles.overlay} onClick={onCancel}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>Confirm Logout</h3>
        <p style={styles.message}>
          Are you sure you want to logout?
        </p>
        <div style={styles.buttonContainer}>
          <button
            onClick={onConfirm}
            style={{...styles.button, ...styles.confirmButton}}
          >
            Yes
          </button>
          <button
            onClick={onCancel}
            style={{...styles.button, ...styles.cancelButton}}
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;

