import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';
import AlertBanner from '../components/AlertBanner';

export const AdminLogin = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // Field-level validations
    const errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;

    const passErr = validatePassword(password);
    if (passErr) errors.password = passErr;

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await login(email.trim(), password.trim());
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      if (!err.response) {
        setServerError(
          'Cannot reach the backend server at http://localhost:5000. Please ensure the backend server is running ("cd backend && npm start").'
        );
      } else if (err.response.status === 401) {
        setServerError(
          'Invalid email or password. Please use default credentials: admin@example.com and Admin@12345 (case-sensitive).'
        );
      } else {
        const msg =
          err.response?.data?.message ||
          (err.response?.data?.errors ? err.response.data.errors.join(', ') : null) ||
          'Failed to log in. Please check your credentials.';
        setServerError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@example.com');
    setPassword('Admin@12345');
    setFormErrors({});
  };

  return (
    <div className="login-page-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-brand-icon">
            <Lock size={26} />
          </div>
          <h1 className="login-title">Administrator Login</h1>
          <p className="login-subtitle">
            Secure administrative control portal for Digital Notice Board
          </p>
        </div>

        {serverError && (
          <AlertBanner
            type="error"
            message={serverError}
            onClose={() => setServerError('')}
          />
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Admin Email Address
            </label>
            <div className={`input-wrapper ${formErrors.email ? 'has-error' : ''}`}>
              <Mail className="input-icon" size={18} />
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formErrors.email) setFormErrors({ ...formErrors, email: null });
                }}
                autoComplete="email"
                required
              />
            </div>
            {formErrors.email && (
              <span className="field-error-text">{formErrors.email}</span>
            )}
          </div>

          {/* Password Field with Show/Hide */}
          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <div className={`input-wrapper ${formErrors.password ? 'has-error' : ''}`}>
              <Lock className="input-icon" size={18} />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (formErrors.password) setFormErrors({ ...formErrors, password: null });
                }}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {formErrors.password && (
              <span className="field-error-text">{formErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block login-btn"
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Demo Credentials Helper Pill */}
        <div className="demo-credentials-box">
          <div className="demo-title">
            {/* <ShieldAlert size={14} /> */}
            {/* <span>Default Seed Credentials</span> */}
          </div>
          <div className="demo-details">
            {/* <code>admin@example.com</code> / <code>Admin@12345</code> */}
          </div>
          {/* <button
            type="button"
            className="demo-fill-btn"
            onClick={fillDemoCredentials}
          >
            Click to auto-fill demo credentials
          </button> */}
        </div>

        <div className="login-footer">
          <a href="/" className="back-to-public-link">
            ← Return to Public Notice Board
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

