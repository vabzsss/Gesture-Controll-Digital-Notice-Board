import React from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export const AlertBanner = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const icons = {
    error: <AlertCircle className="alert-icon" size={20} />,
    success: <CheckCircle className="alert-icon" size={20} />,
    info: <Info className="alert-icon" size={20} />
  };

  return (
    <div className={`alert-banner alert-${type}`}>
      <div className="alert-content">
        {icons[type] || icons.info}
        <span className="alert-message">{message}</span>
      </div>
      {onClose && (
        <button type="button" className="alert-close-btn" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;

