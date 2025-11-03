import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [originalFormData, setOriginalFormData] = useState({
    name: '',
    email: '',
  });
  const [fontSize, setFontSize] = useState(() => {
    // Load font size from localStorage or default to 16
    const savedFontSize = localStorage.getItem('mindmingle_fontSize');
    return savedFontSize ? Number(savedFontSize) : 16;
  });
  const [loading, setLoading] = useState(false);
  const [emailVerificationCode, setEmailVerificationCode] = useState('');
  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (user) {
      const userData = {
        name: user.name || '',
        email: user.email || '',
      };
      setFormData(userData);
      setOriginalFormData(userData);
    }
  }, [user]);

  // Check if name can be changed (30 days restriction)
  const canChangeName = () => {
    const lastNameChange = localStorage.getItem('mindmingle_lastNameChange');
    if (!lastNameChange) return true; // First time changing name
    
    const lastChangeDate = new Date(lastNameChange);
    const now = new Date();
    const daysSinceLastChange = Math.floor((now - lastChangeDate) / (1000 * 60 * 60 * 24));
    
    return daysSinceLastChange >= 30;
  };

  const getDaysUntilNameChange = () => {
    const lastNameChange = localStorage.getItem('mindmingle_lastNameChange');
    if (!lastNameChange) return 0;
    
    const lastChangeDate = new Date(lastNameChange);
    const now = new Date();
    const daysSinceLastChange = Math.floor((now - lastChangeDate) / (1000 * 60 * 60 * 24));
    const daysRemaining = 30 - daysSinceLastChange;
    
    return daysRemaining > 0 ? daysRemaining : 0;
  };

  // Apply font size globally to the entire application
  useEffect(() => {
    // Apply to body element
    document.body.style.fontSize = `${fontSize}px`;
    // Also apply to html element for better coverage
    document.documentElement.style.fontSize = `${fontSize}px`;
    // Save to localStorage
    localStorage.setItem('mindmingle_fontSize', fontSize.toString());
  }, [fontSize]);

  const handleNameUpdate = async () => {
    if (!canChangeName()) {
      const daysRemaining = getDaysUntilNameChange();
      showToast(`Name can only be changed once every 30 days. Please wait ${daysRemaining} more day(s).`, 'error');
      return;
    }

    if (formData.name.trim() === originalFormData.name.trim()) {
      showToast('Name has not changed', 'info');
      return;
    }

    setLoading(true);
    try {
      // Mock API call - replace with actual API
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      // Save last name change date
      localStorage.setItem('mindmingle_lastNameChange', new Date().toISOString());
      
      setOriginalFormData({ ...originalFormData, name: formData.name });
      showToast('Name updated successfully!', 'success');
    } catch (error) {
      showToast('Failed to update name', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailUpdate = async () => {
    if (formData.email.trim() === originalFormData.email.trim()) {
      showToast('Email has not changed', 'info');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    const emailToVerify = formData.email.trim();
    // Set pending email and show verification modal
    setPendingEmail(emailToVerify);
    setShowEmailVerificationModal(true);
    setVerificationCode('');
    // Send verification code
    handleSendVerificationCode(emailToVerify);
  };

  const handleSendVerificationCode = async (email = pendingEmail) => {
    setSendingCode(true);
    try {
      // Mock: Generate and send verification code
      // In production, this would send an email
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Generate a 6-digit code for demo (in production, server generates this)
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      setEmailVerificationCode(generatedCode);
      
      // For demo purposes, show the code in console and toast (remove in production)
      console.log('Verification code:', generatedCode);
      showToast(`Verification code sent to ${email}. (Demo: Code is ${generatedCode})`, 'info');
    } catch (error) {
      showToast('Failed to send verification code', 'error');
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verificationCode.trim()) {
      showToast('Please enter the verification code', 'error');
      return;
    }

    if (verificationCode.trim() !== emailVerificationCode) {
      showToast('Invalid verification code. Please try again.', 'error');
      setVerificationCode('');
      return;
    }

    setVerificationLoading(true);
    try {
      // Mock API call - replace with actual API
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      setOriginalFormData({ ...originalFormData, email: pendingEmail });
      setFormData({ ...formData, email: pendingEmail });
      setShowEmailVerificationModal(false);
      setVerificationCode('');
      setEmailVerificationCode('');
      setPendingEmail('');
      showToast('Email verified and updated successfully!', 'success');
    } catch (error) {
      showToast('Failed to update email', 'error');
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }
    
    if (!window.confirm('This will permanently delete all your data. Are you absolutely sure?')) {
      return;
    }

    setLoading(true);
    try {
      // Delete account on backend
      await authService.deleteAccount();
      
      // Clear all user data from localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('mindmingle_fontSize');
      localStorage.removeItem('mindmingle_lastNameChange');
      localStorage.removeItem('mindmingle_moods');
      localStorage.removeItem('mindmingle_reminders');
      localStorage.removeItem('mindmingle_topics');
      localStorage.removeItem('mindmingle_messages');
      
      // Clear sessionStorage
      sessionStorage.removeItem('mindmingle_session_id');
      sessionStorage.clear();
      
      // Logout the user
      logout();
      
      // Show success message
      showToast('Account deleted successfully', 'success');
      
      // Redirect to home page after a short delay
      setTimeout(() => {
        navigate('/');
      }, 500);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete account. Please try again.';
      showToast(errorMessage, 'error');
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          <h1 className="page-title">
            ⚙️ Settings
          </h1>
          <p className="page-subtitle">
            Configure Mindmingle to personalize your emotional well-being journey.
          </p>

          {/* Profile Settings */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Profile Settings</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="name" className="form-label">Name</label>
                  <input
                    type="text"
                    className={`form-control ${!canChangeName() ? 'bg-light' : ''}`}
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={!canChangeName() || loading}
                    readOnly={!canChangeName()}
                  />
                  {!canChangeName() && (
                    <small className="text-muted d-block mt-1">
                      Name can only be changed once every 30 days. 
                      {getDaysUntilNameChange() > 0 && (
                        <span className="text-warning"> Please wait {getDaysUntilNameChange()} more day(s).</span>
                      )}
                    </small>
                  )}
                  {canChangeName() && formData.name.trim() !== originalFormData.name.trim() && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm mt-2"
                      onClick={handleNameUpdate}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Update Name'}
                    </button>
                  )}
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={loading || verificationLoading}
                  />
                  <small className="text-muted d-block mt-1">
                    Email changes require verification.
                  </small>
                  {formData.email.trim() !== originalFormData.email.trim() && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm mt-2"
                      onClick={handleEmailUpdate}
                      disabled={loading || verificationLoading}
                    >
                      Verify & Update Email
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Email Verification Modal */}
          {showEmailVerificationModal && (
            <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Verify Email Address</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => {
                        setShowEmailVerificationModal(false);
                        setVerificationCode('');
                        setFormData({ ...formData, email: originalFormData.email });
                      }}
                      disabled={verificationLoading}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <p>
                      We've sent a verification code to <strong>{pendingEmail}</strong>. 
                      Please enter the code below to verify your email address.
                    </p>
                    <div className="mb-3">
                      <label htmlFor="verificationCode" className="form-label">Verification Code</label>
                      <input
                        type="text"
                        className="form-control"
                        id="verificationCode"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit code"
                        maxLength="6"
                        disabled={verificationLoading || sendingCode}
                      />
                    </div>
                    <div className="text-center">
                      <button
                        type="button"
                        className="btn btn-link btn-sm"
                        onClick={() => handleSendVerificationCode(pendingEmail)}
                        disabled={sendingCode || verificationLoading}
                      >
                        {sendingCode ? 'Sending...' : "Didn't receive code? Resend"}
                      </button>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowEmailVerificationModal(false);
                        setVerificationCode('');
                        setFormData({ ...formData, email: originalFormData.email });
                      }}
                      disabled={verificationLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleVerifyEmail}
                      disabled={verificationLoading || !verificationCode.trim() || verificationCode.length !== 6}
                    >
                      {verificationLoading ? 'Verifying...' : 'Verify & Update'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Accessibility */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Accessibility</h5>
              <small className="text-muted">Adjust settings to enhance usability for diverse needs.</small>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label mb-0">Font Size</label>
                  <span className="text-muted">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  className="form-range"
                  min="12"
                  max="24"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
                <small className="text-muted d-block mt-2">
                  Adjust the font size for the entire application.
                </small>
              </div>
            </div>
          </div>

          {/* Linked Accounts */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Linked Accounts</h5>
              <small className="text-muted">Connect or disconnect external services to Mindmingle.</small>
            </div>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center">
                  <span className="me-3" style={{ fontSize: '2rem' }}>G</span>
                  <span>Google</span>
                </div>
                <button className="btn btn-secondary btn-sm">Disconnect</button>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <span className="me-3" style={{ fontSize: '2rem' }}>f</span>
                  <span>Facebook</span>
                </div>
                <button className="btn btn-primary btn-sm">Connect</button>
              </div>
            </div>
          </div>

          {/* Account Management */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Account Management</h5>
              <small className="text-muted">Manage your Mindmingle account and data.</small>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <button 
                  className="btn btn-danger" 
                  onClick={handleDeleteAccount}
                  disabled={loading}
                >
                  {loading ? 'Deleting Account...' : '🗑️ Delete Account'}
                </button>
                <small className="text-muted text-center mt-2">
                  This will permanently delete your account and all associated data. This action cannot be undone.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;

