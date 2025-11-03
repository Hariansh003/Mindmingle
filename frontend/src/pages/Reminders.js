import React, { useEffect, useState, useRef } from 'react';
import { reminderService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';
import ReminderNotification from '../components/ReminderNotification';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    hour: '9',
    minute: '00',
    period: 'AM',
    frequency: 'Daily',
    date: '',
    active: true,
  });
  const [activeNotification, setActiveNotification] = useState(null);
  const { toasts, showToast, removeToast } = useToast();
  const notifiedRemindersRef = useRef(new Set());

  useEffect(() => {
    loadReminders();
  }, []);

  // Track last checked minute to avoid duplicate checks
  const lastCheckedMinuteRef = useRef(null);

  // Check reminders every few seconds to catch minute changes
  useEffect(() => {
    if (reminders.length === 0) return; // Don't check if no reminders

    const checkReminders = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentSecond = now.getSeconds();
      const currentDate = now.toDateString();

      // Create a unique key for this minute
      const currentMinuteKey = `${currentDate}-${currentHour}:${currentMinute}`;

      // Only check once per minute (when seconds are between 0-2, to catch the minute change)
      if (currentSecond > 2 && lastCheckedMinuteRef.current === currentMinuteKey) {
        return;
      }

      // Update last checked minute
      lastCheckedMinuteRef.current = currentMinuteKey;

      reminders.forEach((reminder) => {
        if (!reminder.active) return;

        const [reminderHour, reminderMinute] = reminder.time.split(':').map(Number);
        
        // Check if current time matches reminder time
        if (reminderHour === currentHour && reminderMinute === currentMinute) {
          const notificationKey = `${reminder.id}-${currentDate}-${reminderHour}:${reminderMinute}`;
          
          if (!notifiedRemindersRef.current.has(notificationKey)) {
            let shouldNotify = false;
            
            if (reminder.frequency === 'Daily') {
              shouldNotify = true;
            } else if (reminder.frequency === 'One-time' && reminder.date) {
              const reminderDate = new Date(reminder.date).toDateString();
              shouldNotify = reminderDate === currentDate;
            } else if (reminder.frequency === 'Weekly') {
              shouldNotify = true;
            }

            if (shouldNotify) {
              notifiedRemindersRef.current.add(notificationKey);
              setActiveNotification({
                ...reminder,
                time: convert24To12Hour(reminder.time)
              });
            }
          }
        }
      });
    };

    // Check immediately
    checkReminders();
    
    // Then check every 5 seconds to catch minute changes
    const interval = setInterval(checkReminders, 5000);
    
    return () => clearInterval(interval);
  }, [reminders]);

  const convert24To12Hour = (time24) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${period}`;
  };

  const convert12To24Hour = (hour, minute, period) => {
    let hour24 = parseInt(hour, 10);
    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
    return `${hour24.toString().padStart(2, '0')}:${minute.padStart(2, '0')}`;
  };

  const convert24ToFormData = (time24) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return {
      hour: hour12.toString(),
      minute: minutes,
      period: period
    };
  };

  const loadReminders = async () => {
    try {
      const response = await reminderService.getReminders();
      setReminders(response.data || []);
    } catch (error) {
      console.error('Load reminders error:', error);
      showToast('Failed to load reminders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (reminder = null) => {
    if (reminder) {
      const timeData = convert24ToFormData(reminder.time);
      setEditingReminder(reminder);
      setFormData({
        title: reminder.title,
        hour: timeData.hour,
        minute: timeData.minute,
        period: timeData.period,
        frequency: reminder.frequency,
        date: reminder.date ? new Date(reminder.date).toISOString().split('T')[0] : '',
        active: reminder.active,
      });
    } else {
      setEditingReminder(null);
      setFormData({
        title: '',
        hour: '9',
        minute: '00',
        period: 'AM',
        frequency: 'Daily',
        date: '',
        active: true,
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingReminder(null);
    setFormData({
      title: '',
      hour: '9',
      minute: '00',
      period: 'AM',
      frequency: 'Daily',
      date: '',
      active: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const time24 = convert12To24Hour(formData.hour, formData.minute, formData.period);
      
      const reminderPayload = {
        title: formData.title,
        time: time24,
        frequency: formData.frequency,
        active: formData.active
      };

      if (formData.frequency === 'One-time' && formData.date) {
        reminderPayload.date = formData.date;
      }

      console.log('📤 Sending reminder to backend:', reminderPayload);

      let updatedReminder;
      if (editingReminder) {
        const response = await reminderService.updateReminder(editingReminder.id, reminderPayload);
        updatedReminder = response.data;
        showToast('Reminder updated successfully!', 'success');
        setReminders(prev => prev.map(r => r.id === editingReminder.id ? updatedReminder : r));
      } else {
        const response = await reminderService.createReminder(reminderPayload);
        updatedReminder = response.data;
        showToast('Reminder created successfully!', 'success');
        setReminders(prev => [...prev, updatedReminder]);
      }
      handleCloseModal();
      setTimeout(() => loadReminders(), 100);
    } catch (error) {
      console.error('❌ Reminder save error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || error.message || 'Failed to save reminder';
      showToast(errorMessage, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this reminder?')) {
      try {
        await reminderService.deleteReminder(id);
        showToast('Reminder deleted successfully!', 'success');
        setReminders(prev => prev.filter(r => r.id !== id));
        setTimeout(() => loadReminders(), 100);
      } catch (error) {
        showToast('Failed to delete reminder', 'error');
      }
    }
  };

  const handleToggleActive = async (reminder) => {
    try {
      const updatedReminder = { ...reminder, active: !reminder.active };
      await reminderService.updateReminder(reminder.id, updatedReminder);
      showToast(`Reminder ${!reminder.active ? 'activated' : 'deactivated'}`, 'success');
      setReminders(prev => prev.map(r => r.id === reminder.id ? updatedReminder : r));
      setTimeout(() => loadReminders(), 100);
    } catch (error) {
      showToast('Failed to update reminder', 'error');
    }
  };

  const formatReminderTime = (reminder) => {
    const time12 = convert24To12Hour(reminder.time);
    if (reminder.frequency === 'One-time' && reminder.date) {
      const date = new Date(reminder.date);
      return `${date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}, ${time12}`;
    } else if (reminder.frequency === 'Daily') {
      return `Daily at ${time12}`;
    } else if (reminder.frequency === 'Weekly') {
      return `Weekly at ${time12}`;
    }
    return time12;
  };

  const handleDismissNotification = () => {
    setActiveNotification(null);
  };

  const hourOptions = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const minuteOptions = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="d-flex">
          <Sidebar />
          <div className="main-content flex-grow-1">
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {activeNotification && (
        <ReminderNotification
          reminder={activeNotification}
          onDismiss={handleDismissNotification}
        />
      )}
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="page-title">Reminders</h1>
            </div>
            <button className="btn btn-primary" onClick={() => handleOpenModal()}>
              📅 Add Reminder
            </button>
          </div>

          {reminders.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="mb-3" style={{ fontSize: '4rem' }}>🔔</div>
                <h4>No Reminders Set</h4>
                <p className="text-muted">You haven't set any reminders yet. Let's get some mindfulness exercises scheduled!</p>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                  Create Reminder
                </button>
              </div>
            </div>
          ) : (
            <div>
              {reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className={`reminder-item ${reminder.active ? 'active' : ''}`}
                >
                  <div className="flex-grow-1">
                    <h5 className="mb-1">{reminder.title}</h5>
                    <p className="text-muted small mb-1">{formatReminderTime(reminder)}</p>
                    <small className="text-muted">{reminder.frequency}</small>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={reminder.active}
                        onChange={() => handleToggleActive(reminder)}
                      />
                      <span className="toggle-switch-slider"></span>
                    </label>
                    <button
                      className="btn btn-link text-primary"
                      onClick={() => handleOpenModal(reminder)}
                      aria-label="Edit reminder"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-link text-danger"
                      onClick={() => handleDelete(reminder.id)}
                      aria-label="Delete reminder"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Reminder Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingReminder ? 'Edit Reminder' : 'Add Reminder'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                  aria-label="Close"
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Time</label>
                    <div className="d-flex gap-2 align-items-center">
                      <select
                        className="form-select"
                        value={formData.hour}
                        onChange={(e) => setFormData({ ...formData, hour: e.target.value })}
                        required
                      >
                        {hourOptions.map(hour => (
                          <option key={hour} value={hour}>{hour}</option>
                        ))}
                      </select>
                      <span>:</span>
                      <select
                        className="form-select"
                        value={formData.minute}
                        onChange={(e) => setFormData({ ...formData, minute: e.target.value })}
                        required
                      >
                        {minuteOptions.map(minute => (
                          <option key={minute} value={minute}>{minute}</option>
                        ))}
                      </select>
                      <select
                        className="form-select"
                        value={formData.period}
                        onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                        required
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="frequency" className="form-label">Frequency</label>
                    <select
                      className="form-select"
                      id="frequency"
                      value={formData.frequency}
                      onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="One-time">One-time</option>
                    </select>
                  </div>
                  {formData.frequency === 'One-time' && (
                    <div className="mb-3">
                      <label htmlFor="date" className="form-label">Date</label>
                      <input
                        type="date"
                        className="form-control"
                        id="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required={formData.frequency === 'One-time'}
                      />
                    </div>
                  )}
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="active"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    />
                    <label className="form-check-label" htmlFor="active">
                      Active
                    </label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingReminder ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Reminders;