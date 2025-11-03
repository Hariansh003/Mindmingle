import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const bgColor = type === 'success' ? '#6FCF97' : type === 'error' ? '#dc3545' : '#6FCF97';
  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';

  return (
    <div
      className="toast show align-items-center text-white border-0"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={{ backgroundColor: bgColor, minWidth: '300px' }}
    >
      <div className="d-flex">
        <div className="toast-body d-flex align-items-center">
          <span className="me-2" style={{ fontSize: '1.2rem' }}>{icon}</span>
          {message}
        </div>
        <button
          type="button"
          className="btn-close btn-close-white me-2 m-auto"
          onClick={onClose}
          aria-label="Close"
        ></button>
      </div>
    </div>
  );
};

export default Toast;

