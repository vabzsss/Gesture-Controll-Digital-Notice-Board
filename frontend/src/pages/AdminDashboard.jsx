import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  CheckCircle,
  EyeOff,
  Clock,
  AlertTriangle,
  PlusCircle,
  ExternalLink,
  ListFilter,
  RefreshCw,
  LogOut,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { getDashboardStats } from '../services/noticeService';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import { formatDate } from '../utils/dateFormatter';

export const AdminDashboard = () => {
  const { logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setError('');
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('Failed to fetch dashboard statistics. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Listen to real-time socket events to update dashboard stats live!
    if (socket) {
      const handleLiveUpdate = () => {
        fetchStats();
      };

      socket.on('notice:created', handleLiveUpdate);
      socket.on('notice:updated', handleLiveUpdate);
      socket.on('notice:deleted', handleLiveUpdate);

      return () => {
        socket.off('notice:created', handleLiveUpdate);
        socket.off('notice:updated', handleLiveUpdate);
        socket.off('notice:deleted', handleLiveUpdate);
      };
    }
  }, [socket]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading dashboard statistics..." size="large" />;
  }

  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">
            Notice board analytics, active distributions, and quick management actions.
          </p>
        </div>

        {/* Navigation Action Buttons */}
        <div className="page-actions">
          <Link to="/admin/notices/new" className="btn btn-primary">
            <PlusCircle size={17} />
            <span>Add New Notice</span>
          </Link>
          <Link to="/admin/notices" className="btn btn-secondary">
            <ListFilter size={17} />
            <span>Manage Notices</span>
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <ExternalLink size={17} />
            <span>View Public Board</span>
          </a>
          <button
            type="button"
            onClick={fetchStats}
            className="btn btn-secondary btn-icon-only"
            title="Refresh statistics"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}

      {/* Analytics Stat Cards Grid */}
      <div className="stat-cards-grid">
        <StatCard
          title="Total Notices"
          value={stats?.totalNotices ?? 0}
          icon={FileText}
          color="blue"
          subtitle="All notices in system"
          onClick={() => navigate('/admin/notices')}
        />
        <StatCard
          title="Active Notices"
          value={stats?.activeNotices ?? 0}
          icon={CheckCircle}
          color="green"
          subtitle="Displayed on public board"
          onClick={() => navigate('/admin/notices?status=Active')}
        />
        <StatCard
          title="Inactive Notices"
          value={stats?.inactiveNotices ?? 0}
          icon={EyeOff}
          color="gray"
          subtitle="Draft or deactivated"
          onClick={() => navigate('/admin/notices?status=Inactive')}
        />
        <StatCard
          title="Expired Notices"
          value={stats?.expiredNotices ?? 0}
          icon={Clock}
          color="purple"
          subtitle="Past validity date"
          onClick={() => navigate('/admin/notices?status=Expired')}
        />
      </div>

      {/* Recent Notices Section */}
      <div className="dashboard-section recent-notices-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Recent Notices</h2>
            <p className="section-subtitle">Last 5 created announcements</p>
          </div>
          <Link to="/admin/notices" className="section-link">
            <span>View all notices</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {stats?.recentNotices?.length === 0 ? (
          <div className="empty-state-box">
            <FileText size={36} className="empty-icon" />
            <p className="empty-text">No notices created yet.</p>
            <Link to="/admin/notices/new" className="btn btn-sm btn-primary mt-2">
              Create your first notice
            </Link>
          </div>
        ) : (
          <div className="recent-notices-list">
            {stats?.recentNotices?.map((notice) => (
              <div key={notice._id} className="recent-notice-item">
                <div className="recent-notice-main">
                  <div className="recent-notice-tags">
                    <span className={`status-tag ${notice.isActive ? 'active' : 'inactive'}`}>
                      {notice.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <h3 className="recent-notice-title">{notice.title}</h3>
                  <div className="recent-notice-date">
                    <Calendar size={13} />
                    <span>{formatDate(notice.createdAt)}</span>
                  </div>
                </div>

                <div className="recent-notice-actions">
                  <Link
                    to={`/admin/notices/edit/${notice._id}`}
                    className="btn btn-sm btn-secondary"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

