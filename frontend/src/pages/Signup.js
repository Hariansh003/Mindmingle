import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';
import { initializeGoogleAuth, triggerGoogleSignIn, setGoogleCredentialCallback, decodeGoogleCredential } from '../utils/googleAuth';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signup, login, googleAuth } = useAuth();
  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);

  useEffect(() => {
    // Initialize Google Auth when component mounts
    initializeGoogleAuth().catch((error) => {
      console.error('Failed to initialize Google Auth:', error);
    });

    // Set up callback for Google credential response
    setGoogleCredentialCallback(handleGoogleResponse);

    return () => {
      setGoogleCredentialCallback(null);
    };
  }, []);

  const validatePassword = (pwd) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regex.test(pwd);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      showToast('Please fill in all fields', 'error');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      setLoading(false);
      return;
    }

    if (!validatePassword(password)) {
      showToast('Password must be at least 8 characters with uppercase, lowercase, and a number', 'error');
      setLoading(false);
      return;
    }

    if (!agreeToTerms) {
      showToast('Please agree to the Terms and Conditions', 'error');
      setLoading(false);
      return;
    }

    try {
      const result = await signup(name, email, password);
      if (result.success) {
        showToast('Account created successfully!', 'success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (error) {
      const errorMessage = error.message || error.errors?.[0]?.msg || 'Signup failed. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleResponse = async (response) => {
    if (response.error) {
      showToast('Google sign-up failed: ' + response.error, 'error');
      setGoogleLoading(false);
      return;
    }

    try {
      setGoogleLoading(true);
      
      let googleUser;
      
      if (response.credential) {
        // JWT credential from One Tap
        googleUser = await decodeGoogleCredential(response.credential);
      } else if (response.userProfile) {
        // User profile from OAuth2 token
        googleUser = response.userProfile;
      } else {
        throw new Error('Invalid response from Google');
      }

      // Validate email is Gmail
      if (!googleUser.email || !googleUser.email.endsWith('@gmail.com')) {
        showToast('Please sign up with a Gmail account', 'error');
        setGoogleLoading(false);
        return;
      }

      // Authenticate with backend using Google OAuth
      const googleId = googleUser.id || googleUser.sub;
      const result = await googleAuth(
        googleUser.email,
        googleUser.name,
        googleId,
        googleUser.picture
      );

      if (result.success) {
        showToast('Signed up with Google successfully!', 'success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (error) {
      console.error('Google sign-up error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Google sign-up failed. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!window.google?.accounts) {
      showToast('Google authentication is loading. Please wait a moment and try again.', 'error');
      return;
    }

    setGoogleLoading(true);
    try {
      // Use OAuth2 flow to get user profile
      triggerGoogleSignIn();
    } catch (error) {
      console.error('Error triggering Google sign-in:', error);
      
      if (error.message.includes('Google Client ID not configured')) {
        showToast(
          'Google Client ID not configured. Please add REACT_APP_GOOGLE_CLIENT_ID to your .env file. See README for setup instructions.',
          'error'
        );
      } else if (error.message.includes('not loaded')) {
        showToast('Google authentication is still loading. Please wait and try again.', 'error');
      } else {
        showToast('Failed to initiate Google sign-up: ' + error.message, 'error');
      }
      setGoogleLoading(false);
    }
  };

  const handleFacebookSignup = async () => {
    setLoading(true);
    try {
      // Mock Facebook OAuth flow
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      const mockFacebookUser = {
        id: Date.now().toString(),
        name: 'Facebook User',
        email: `facebook.user.${Date.now()}@facebook.com`,
      };
      const mockToken = 'mock-facebook-token-' + Date.now();
      
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user', JSON.stringify(mockFacebookUser));
      
      await login(mockFacebookUser.email, 'facebook-oauth-token');
      
      showToast('Signed up with Facebook successfully!', 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } catch (error) {
      showToast('Facebook sign-up failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1A1A2E', padding: '2rem' }}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
        <div className="card-body p-5">
          <h2 className="card-title mb-2">Create Your Account</h2>
          <p className="text-muted mb-4">Join Mindmingle to start your wellness journey.</p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                id="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                aria-label="Full name"
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email address"
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-label="Password"
              />
              <small className="text-muted">Must be at least 8 characters with uppercase, lowercase, and a number</small>
            </div>

            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-control"
                id="confirmPassword"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                aria-label="Confirm password"
              />
            </div>

            <div className="mb-4">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="agreeToTerms"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  required
                />
                <label className="form-check-label" htmlFor="agreeToTerms">
                  I agree to the{' '}
                  <Link to="/terms" className="text-primary" style={{ color: '#6FCF97' }}>
                    Terms and Conditions
                  </Link>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mb-3"
              disabled={loading}
              style={{ backgroundColor: '#6FCF97', borderColor: '#6FCF97' }}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="text-center my-4">
            <div className="d-flex align-items-center">
              <hr className="flex-grow-1" />
              <span className="px-3 text-muted">OR</span>
              <hr className="flex-grow-1" />
            </div>
          </div>

          <div className="d-grid gap-2">
            <button 
              className="btn btn-outline-secondary" 
              type="button"
              onClick={handleGoogleSignup}
              disabled={loading || googleLoading}
              ref={googleButtonRef}
            >
              {googleLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Signing up with Google...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 18 18" className="me-2" style={{ verticalAlign: 'middle' }}>
                    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
                    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
                    <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.348 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"/>
                    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
                  </svg>
                  Sign up with Google
                </>
              )}
            </button>
            <button 
              className="btn btn-outline-secondary" 
              type="button"
              onClick={handleFacebookSignup}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Signing up...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 18 18" className="me-2" style={{ verticalAlign: 'middle' }}>
                    <path fill="#1877F2" d="M18 9a9 9 0 1 0-10.406 8.89v-6.288H5.309V9h2.285V7.017c0-2.255 1.343-3.501 3.4-3.501.984 0 2.014.175 2.014.175v2.215h-1.135c-1.118 0-1.467.694-1.467 1.406V9h2.494l-.399 2.602h-2.095v6.288A9.001 9.001 0 0 0 18 9z"/>
                  </svg>
                  Sign up with Facebook
                </>
              )}
            </button>
          </div>

          <div className="text-center mt-4">
            <p className="mb-0">
              Already have an account?{' '}
              <Link to="/login" className="text-primary text-decoration-none" style={{ color: '#6FCF97' }}>
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

