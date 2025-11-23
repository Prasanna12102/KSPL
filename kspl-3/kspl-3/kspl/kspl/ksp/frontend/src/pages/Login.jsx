import React, { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // adjust this path if needed

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { isAuthenticated, login } = useAuth(); // Get the login function from useAuth
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setMessage('');

    try {
      // Call the login function from AuthContext, passing email and password
      const result = await login(formData.email, formData.password);

      if (result.success) {
        setMessage('Login successful!');
        // AuthContext's useEffect will handle navigation to '/'
        // You might want to navigate based on role here if you prefer,
        // but AuthContext already handles the base navigation to '/'
        // and Dashboard.js handles the role-specific redirect.
      } else {
        setMessage(result.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setMessage('Server error during login. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif',
    },
    loginBox: {
      backgroundColor: 'white',
      padding: '40px',
      borderRadius: '10px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      width: '100%',
      maxWidth: '400px',
      textAlign: 'center',
    },
    logo: {
      display: 'block',
      margin: '0 auto 20px auto',
      maxWidth: '150px',
      height: 'auto',
      objectFit: 'contain',
    },
    title: {
      marginBottom: '30px',
      color: '#003366',
      fontSize: '28px',
      fontWeight: 'bold',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
    },
    input: {
      width: '100%',
      padding: '12px',
      paddingRight: '50px', // ✅ So the password field has space for eye icon
      marginBottom: '15px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '16px',
      outline: 'none',
      boxSizing: 'border-box',
    },
    passwordContainer: {
      position: 'relative',
      width: '100%',
      marginBottom: '15px',
    },
    toggleButton: {
      position: 'absolute',
      right: '10px',
      top: '50%',
      transform: 'translateY(-50%)',
      backgroundColor: 'transparent',
      border: 'none',
      cursor: 'pointer',
      fontSize: '18px',
      color: '#666',
    },
    button: {
      padding: '12px',
      backgroundColor: '#003366',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      cursor: 'pointer',
      transition: 'background-color 0.3s',
      marginTop: '10px',
    },
    buttonDisabled: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed',
    },
    message: {
      textAlign: 'center',
      marginTop: '15px',
      padding: '10px',
      borderRadius: '5px',
    },
    errorMessage: {
      backgroundColor: '#ffebee',
      color: '#c62828',
      border: '1px solid #ffcdd2',
    },
    successMessage: {
      backgroundColor: '#e8f5e8',
      color: '#2e7d32',
      border: '1px solid #c8e6c9',
    },
    linkContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '15px',
      fontSize: '14px',
    },
    link: {
      color: '#003366',
      textDecoration: 'none',
      fontWeight: 'bold',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>
        {/* ✅ KSPL Logo */}
        <img
          src="/kspl_images/ksp-image.png"
          alt="Kakinada Seaport Limited Logo"
          style={styles.logo}
        />

        {/* <h1 style={styles.title}>Login</h1> */}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            style={{ ...styles.input, paddingRight: '12px' }} // no eye icon for email
            disabled={loading}
          />
          {errors.email && (
            <div style={{ ...styles.message, ...styles.errorMessage }}>
              {errors.email}
            </div>
          )}

          <div style={styles.passwordContainer}>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              disabled={loading}
            />
            <button
  type="button"
  style={styles.toggleButton}
  onClick={togglePasswordVisibility}
  disabled={loading}
  aria-label={showPassword ? 'Hide password' : 'Show password'}
>
  <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
</button>

          </div>
          {errors.password && (
            <div style={{ ...styles.message, ...styles.errorMessage }}>
              {errors.password}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {}),
            }}
          >
            {loading ? 'Logging in...' : 'Sign in'}
          </button>
        </form>

        {message && (
          <div
            style={{
              ...styles.message,
              ...(message.includes('successful')
                ? styles.successMessage
                : styles.errorMessage),
            }}
          >
            {message}
          </div>
        )}

        <div style={styles.linkContainer}>
          <Link to="/forgot-password" style={styles.link}>
            Forgot Password?
          </Link>
          <Link to="/signup" style={styles.link}>
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
