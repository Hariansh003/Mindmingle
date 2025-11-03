import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';
import { initializeGoogleAuth, triggerGoogleSignIn, setGoogleCredentialCallback, decodeGoogleCredential } from '../utils/googleAuth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { login, googleAuth } = useAuth();
  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!email || !password) {
      showToast('Please fill in all fields', 'error');
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        showToast('Login successful!', 'success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleResponse = async (response) => {
    if (response.error) {
      showToast('Google login failed: ' + response.error, 'error');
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
        showToast('Please login with a Gmail account', 'error');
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
        showToast('Logged in with Google successfully!', 'success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (error) {
      console.error('Google login error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Google login failed. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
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
        showToast('Failed to initiate Google login: ' + error.message, 'error');
      }
      setGoogleLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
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
      
      showToast('Logged in with Facebook successfully!', 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } catch (error) {
      showToast('Facebook login failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1A1A2E', padding: '2rem' }}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
        <div className="card-body p-5">
          <h2 className="card-title mb-2">Welcome Back</h2>
          <p className="text-muted mb-4">Login to your Mindmingle account.</p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="your@example.com"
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-label="Password"
              />
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="rememberMe">
                  Remember Me
                </label>
              </div>
              <Link to="/forgot-password" className="text-primary text-decoration-none" style={{ color: '#6FCF97' }}>
                Forgot Password?
              </Link>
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
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <div className="text-center my-4">
            <div className="d-flex align-items-center">
              <hr className="flex-grow-1" />
              <span className="px-3 text-muted">OR CONTINUE WITH</span>
              <hr className="flex-grow-1" />
            </div>
          </div>

          <div className="d-grid gap-2">
            <button 
              className="btn btn-outline-secondary" 
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
            >
              {googleLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in with Google...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 18 18" className="me-2" style={{ verticalAlign: 'middle' }}>
                    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
                    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
                    <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.348 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"/>
                    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </button>
            <button 
              className="btn btn-outline-secondary" 
              type="button"
              onClick={handleFacebookLogin}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 18 18" className="me-2" style={{ verticalAlign: 'middle' }}>
                    <path fill="#1877F2" d="M18 9a9 9 0 1 0-10.406 8.89v-6.288H5.309V9h2.285V7.017c0-2.255 1.343-3.501 3.4-3.501.984 0 2.014.175 2.014.175v2.215h-1.135c-1.118 0-1.467.694-1.467 1.406V9h2.494l-.399 2.602h-2.095v6.288A9.001 9.001 0 0 0 18 9z"/>
                  </svg>
                  Continue with Facebook
                </>
              )}
            </button>
          </div>

          <div className="text-center mt-4">
            <p className="mb-0">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary text-decoration-none" style={{ color: '#6FCF97' }}>
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

