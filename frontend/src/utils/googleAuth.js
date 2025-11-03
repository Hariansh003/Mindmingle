// Google OAuth 2.0 Helper Functions
// IMPORTANT: To use Google Sign-In, you need to:
// 1. Create a project in Google Cloud Console
// 2. Enable Google+ API
// 3. Create OAuth 2.0 credentials
// 4. Add your domain to authorized origins
// 5. Set REACT_APP_GOOGLE_CLIENT_ID in your .env file

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

let tokenClient = null;
let credentialCallback = null;

export const setGoogleCredentialCallback = (callback) => {
  credentialCallback = callback;
};

export const initializeGoogleAuth = () => {
  return new Promise((resolve, reject) => {
    // Don't reject if Client ID is not configured - just warn
    // The actual check happens when user tries to sign in
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === '') {
      console.warn('⚠️ Google Client ID not configured. Please set REACT_APP_GOOGLE_CLIENT_ID in .env file');
      console.warn('📝 See .env.example for instructions');
    }

    // Wait for Google script to load
    const checkGoogle = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        clearInterval(checkGoogle);
        resolve();
      }
    }, 100);
    
    setTimeout(() => {
      clearInterval(checkGoogle);
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google Identity Services failed to load'));
      } else {
        // Resolve even if Client ID is not set yet
        resolve();
      }
    }, 10000);
  });
};

export const triggerGoogleSignIn = () => {
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services not loaded');
  }

  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === '') {
    throw new Error('Google Client ID not configured');
  }

  // Initialize the token client
  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error) {
          if (credentialCallback) {
            credentialCallback({ error: tokenResponse.error });
          }
          return;
        }

        if (tokenResponse.access_token) {
          try {
            // Fetch user profile from Google
            const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
              headers: {
                Authorization: `Bearer ${tokenResponse.access_token}`,
              },
            });
            
            if (profileResponse.ok) {
              const userProfile = await profileResponse.json();
              if (credentialCallback) {
                credentialCallback({
                  userProfile: userProfile,
                });
              }
            } else {
              const errorData = await profileResponse.json();
              throw new Error(errorData.error?.message || 'Failed to fetch user profile');
            }
          } catch (error) {
            console.error('Error fetching user profile:', error);
            if (credentialCallback) {
              credentialCallback({ error: error.message });
            }
          }
        }
      },
    });
  }

  // Request access token
  tokenClient.requestAccessToken({ prompt: 'consent' });
};

// Decode JWT credential (for One Tap)
export const decodeGoogleCredential = async (credential) => {
  try {
    // For JWT credential, decode it
    const base64Url = credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    const decoded = JSON.parse(jsonPayload);
    return {
      sub: decoded.sub,
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture,
      emailVerified: decoded.email_verified,
    };
  } catch (error) {
    console.error('Error decoding credential:', error);
    throw error;
  }
};

