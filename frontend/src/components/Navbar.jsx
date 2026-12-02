import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ExternalLink, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <header className="admin-navbar">
      <div className="navbar-brand">
        <Link to="/admin/dashboard" className="brand-link">
          <div className="brand-logo-icon">
            <LayoutDashboard size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-title">NoticeBoard</span>
            <span className="brand-subtitle">Admin Workspace</span>
          </div>
        </Link>
      </div>

      <div className="navbar-actions">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm navbar-public-link"
          title="Open Public Notice Board in new tab"
        >
          <ExternalLink size={15} />
          <span>View Public Board</span>
        </Link>

        {admin && (
          <div className="user-profile-badge">
            <ShieldCheck size={16} className="admin-badge-icon" />
            <div className="user-info">
              <span className="user-name">{admin.name}</span>
              <span className="user-email">{admin.email}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-secondary btn-sm logout-btn"
          title="Logout of admin session"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;

