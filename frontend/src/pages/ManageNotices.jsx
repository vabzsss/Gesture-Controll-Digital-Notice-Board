import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle,
  EyeOff,
  AlertCircle,
  Clock,
  RefreshCw,
  FileText
} from 'lucide-react';
import { getAllNotices, deleteNotice, updateNotice } from '../services/noticeService';
import { useSocket } from '../context/SocketContext';
import ConfirmationModal from '../components/ConfirmationModal';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import { formatDate, isDateExpired } from '../utils/dateFormatter';

export const ManageNotices = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { socket } = useSocket();

  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Filters state
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedStatus, setSelectedStatus] = useState(
    searchParams.get('status') || 'All'
  );

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchNotices = async () => {
    try {
      setIsLoading(true);
      const data = await getAllNotices({
        search: searchTerm,
        status: selectedStatus
      });
      setNotices(data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Failed to load notices. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [selectedStatus]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotices();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Listen for socket events to auto-refresh table
  useEffect(() => {
    if (socket) {
      const handleSocketRefresh = () => {
        fetchNotices();
      };

      socket.on('notice:created', handleSocketRefresh);
      socket.on('notice:updated', handleSocketRefresh);
      socket.on('notice:deleted', handleSocketRefresh);

      return () => {
        socket.off('notice:created', handleSocketRefresh);
        socket.off('notice:updated', handleSocketRefresh);
        socket.off('notice:deleted', handleSocketRefresh);
      };
    }
  }, [socket, searchTerm, selectedStatus]);

  const handleToggleStatus = async (notice) => {
    try {
      const updated = await updateNotice(notice._id, {
        isActive: !notice.isActive
      });
      setNotices((prev) =>
        prev.map((n) => (n._id === notice._id ? updated : n))
      );
      setAlert({
        type: 'success',
        message: `Notice '${notice.title.slice(0, 30)}...' is now ${
          updated.isActive ? 'Active' : 'Inactive'
        }.`
      });
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Failed to update notice status.'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await deleteNotice(deleteTarget._id);
      setNotices((prev) => prev.filter((n) => n._id !== deleteTarget._id));
      setAlert({
        type: 'success',
        message: `Notice '${deleteTarget.title}' was deleted successfully.`
      });
      setDeleteTarget(null);
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Failed to delete notice.'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="manage-notices-page">
      {/* Header Row */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Notices</h1>
          <p className="page-subtitle">
            Create, edit, filter, or delete institutional announcements.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/admin/notices/new" className="btn btn-primary">
            <PlusCircle size={17} />
            <span>Add New Notice</span>
          </Link>
          <button
            type="button"
            onClick={fetchNotices}
            className="btn btn-secondary btn-icon-only"
            title="Reload notices"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filter and Search Bar */}
      <div className="table-controls-card">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search notices by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {/* Status Filter */}
          <div className="select-wrapper">
            <span className="select-label">Status:</span>
            <select
              className="filter-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-container-card">
        {isLoading ? (
          <div className="table-loading-box">
            <LoadingSpinner text="Fetching notices..." />
          </div>
        ) : notices.length === 0 ? (
          <div className="empty-state-box">
            <FileText size={40} className="empty-icon" />
            <h3 className="empty-title">No notices found</h3>
            <p className="empty-text">
              Try adjusting your search criteria or create a new notice.
            </p>
            <Link to="/admin/notices/new" className="btn btn-primary mt-3">
              <PlusCircle size={16} />
              <span>Create New Notice</span>
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="notices-table">
              <thead>
                <tr>
                  <th style={{ width: '110px' }}>Notice ID</th>
                  <th>Title</th>
                  <th style={{ width: '110px' }}>Status</th>
                  <th style={{ width: '130px' }}>Created Date</th>
                  <th style={{ width: '130px' }}>Expiry Date</th>
                  <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {notices.map((notice) => {
                  const expired = isDateExpired(notice.expiryDate);
                  return (
                    <tr key={notice._id}>
                      {/* Short ID badge */}
                      <td>
                        <code className="notice-id-badge" title={notice._id}>
                          #{notice._id.slice(-6).toUpperCase()}
                        </code>
                      </td>

                      {/* Title */}
                      <td>
                        <div className="notice-title-cell">
                          <span className="notice-cell-title">{notice.title}</span>
                          <span className="notice-cell-desc">
                            {notice.description.length > 90
                              ? `${notice.description.slice(0, 90)}...`
                              : notice.description}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        <button
                          type="button"
                          className={`status-toggle-pill ${
                            notice.isActive ? 'status-active' : 'status-inactive'
                          }`}
                          onClick={() => handleToggleStatus(notice)}
                          title="Click to toggle status"
                        >
                          {notice.isActive ? (
                            <>
                              <CheckCircle size={13} />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <EyeOff size={13} />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Created Date */}
                      <td>
                        <span className="date-cell-text">
                          {formatDate(notice.createdAt)}
                        </span>
                      </td>

                      {/* Expiry Date */}
                      <td>
                        {notice.expiryDate ? (
                          <span
                            className={`date-cell-text ${
                              expired ? 'text-expired' : ''
                            }`}
                          >
                            {formatDate(notice.expiryDate)}
                            {expired && <span className="expired-label">(Expired)</span>}
                          </span>
                        ) : (
                          <span className="date-cell-none">No Expiry</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="table-action-buttons">
                          <Link
                            to={`/admin/notices/edit/${notice._id}`}
                            className="action-btn edit-action"
                            title="Edit notice"
                          >
                            <Edit2 size={16} />
                          </Link>
                          <button
                            type="button"
                            className="action-btn delete-action"
                            title="Delete notice"
                            onClick={() => setDeleteTarget(notice)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Notice"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Notice"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ManageNotices;

