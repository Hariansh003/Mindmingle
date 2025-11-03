import React from 'react';
import './ReminderNotification.css';

const ReminderNotification = ({ reminder, onDismiss }) => {
  if (!reminder) return null;

  return (
    <div className="reminder-notification-overlay">
      <div className="reminder-notification-popup">
        <div className="reminder-notification-header">
          <div className="reminder-notification-icon">🔔</div>
          <h4>Reminder Alert</h4>
        </div>
        <div className="reminder-notification-body">
          <p className="reminder-notification-title">{reminder.title}</p>
          <p className="reminder-notification-time">{reminder.time}</p>
        </div>
        <div className="reminder-notification-footer">
          <button 
            className="btn btn-danger btn-sm"
            onClick={onDismiss}
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderNotification;
