import React from 'react';

export const LoadingSpinner = ({ text = 'Loading...', size = 'medium' }) => {
  const sizeClasses = {
    small: 'spinner-sm',
    medium: 'spinner-md',
    large: 'spinner-lg'
  };

  return (
    <div className="spinner-container">
      <div className={`spinner-circle ${sizeClasses[size] || 'spinner-md'}`}></div>
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;

