import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Save,
  X,
  ArrowLeft,
  Calendar,
  AlertCircle,
  FileText,
  Clock,
  Sparkles
} from 'lucide-react';
import {
  createNotice,
  getNoticeById,
  updateNotice
} from '../services/noticeService';
import { validateNoticeForm } from '../utils/validators';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';

export const NoticeForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isActive: true,
    expiryDate: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoadingNotice, setIsLoadingNotice] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const loadNotice = async () => {
        try {
          setIsLoadingNotice(true);
          const notice = await getNoticeById(id);
          setFormData({
            title: notice.title || '',
            description: notice.description || '',
            isActive: typeof notice.isActive === 'boolean' ? notice.isActive : true,
            expiryDate: notice.expiryDate
              ? new Date(notice.expiryDate).toISOString().split('T')[0]
              : ''
          });
        } catch (err) {
          setServerError('Failed to fetch notice details. It may have been deleted.');
        } finally {
          setIsLoadingNotice(false);
        }
      };

      loadNotice();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const { errors, isValid } = validateNoticeForm(formData);
    setFormErrors(errors);
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        isActive: formData.isActive,
        expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null
      };

      if (isEditMode) {
        await updateNotice(id, payload);
      } else {
        await createNotice(payload);
      }

      navigate('/admin/notices', { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors ? err.response.data.errors.join(', ') : null) ||
        'An error occurred while saving the notice.';
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingNotice) {
    return <LoadingSpinner text="Loading notice details..." size="large" />;
  }

  return (
    <div className="notice-form-page">
      <div className="form-page-header">
        <Link to="/admin/notices" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Manage Notices</span>
        </Link>
        <h1 className="page-title">
          {isEditMode ? 'Edit Institutional Notice' : 'Create New Institutional Notice'}
        </h1>
        <p className="page-subtitle">
          {isEditMode
            ? 'Update the announcement details below. Changes reflect instantly across public boards.'
            : 'Fill in the notice details to publish a new announcement on the digital board.'}
        </p>
      </div>

      {serverError && (
        <AlertBanner
          type="error"
          message={serverError}
          onClose={() => setServerError('')}
        />
      )}

      <div className="form-card-container">
        <form onSubmit={handleSubmit} className="notice-form" noValidate>
          {/* Title Field */}
          <div className="form-group">
            <label htmlFor="notice-title" className="form-label required">
              Notice Title
            </label>
            <input
              id="notice-title"
              name="title"
              type="text"
              className={`form-input ${formErrors.title ? 'has-error' : ''}`}
              placeholder="e.g., Campus Placement Drive Schedule - Batch 2026"
              value={formData.title}
              onChange={handleChange}
              maxLength={200}
              required
            />
            {formErrors.title ? (
              <span className="field-error-text">{formErrors.title}</span>
            ) : (
              <span className="field-hint-text">
                Character count: {formData.title.length}/200
              </span>
            )}
          </div>

          {/* Description Field */}
          <div className="form-group">
            <label htmlFor="notice-description" className="form-label required">
              Notice Description / Full Content
            </label>
            <textarea
              id="notice-description"
              name="description"
              className={`form-textarea ${formErrors.description ? 'has-error' : ''}`}
              placeholder="Enter full notice body. You can write multiple paragraphs. Users will be able to scroll through long notices using the Swipe Up gesture on the digital board."
              rows={6}
              value={formData.description}
              onChange={handleChange}
              required
            />
            {formErrors.description && (
              <span className="field-error-text">{formErrors.description}</span>
            )}
          </div>

          {/* Expiry Date (Optional) */}
          <div className="form-group">
            <label htmlFor="notice-expiry" className="form-label">
              Expiry Date (Optional)
            </label>
            <div className="input-wrapper">
              <Calendar size={18} className="input-icon" />
              <input
                id="notice-expiry"
                name="expiryDate"
                type="date"
                className="form-input"
                value={formData.expiryDate}
                onChange={handleChange}
              />
            </div>
            <span className="field-hint-text">
              Leave empty for permanent notices without automatic expiration.
            </span>
          </div>

          {/* Active Status Checkbox / Toggle */}
          <div className="form-group status-toggle-group">
            <label className="checkbox-toggle-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="checkbox-input"
              />
              <span className="toggle-switch-ui"></span>
              <span className="toggle-text-wrap">
                <span className="toggle-main-title">
                  Notice Active Status ({formData.isActive ? 'Active' : 'Inactive'})
                </span>
                <span className="toggle-sub-text">
                  When enabled, this notice is visible on the public digital notice board.
                </span>
              </span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="form-action-row">
            <Link to="/admin/notices" className="btn btn-secondary">
              <X size={16} />
              <span>Cancel</span>
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Save size={16} />
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : isEditMode
                  ? 'Update Notice'
                  : 'Save Notice'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoticeForm;

