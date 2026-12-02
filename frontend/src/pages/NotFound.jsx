import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <AlertCircle size={60} className="not-found-icon" />
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Page Not Found</h2>
        <p className="not-found-text">
          The page you requested does not exist or may have been relocated.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            <Home size={18} />
            <span>Public Notice Board</span>
          </Link>
          <Link to="/admin/dashboard" className="btn btn-secondary">
            <ArrowLeft size={18} />
            <span>Admin Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

