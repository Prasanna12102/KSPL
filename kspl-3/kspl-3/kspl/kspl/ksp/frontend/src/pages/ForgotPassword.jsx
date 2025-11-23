import React from 'react';
import { Link } from 'react-router-dom';
import './Login.css'; // reuse styles

const ForgotPassword = () => {
  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">Reset Password</h2>
        <form>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your registered email" />
          </div>
          <button type="submit" className="login-btn">Send Reset Link</button>
          <div className="login-links">
            <Link to="/">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
