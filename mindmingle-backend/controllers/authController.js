const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { handleError } = require('../utils/errorHandler');

/**
 * Register a new user
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      provider: 'local'
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    handleError(error, res, 'Server error during registration', 500);
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user has password (OAuth users might not have one)
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'Please use social login for this account'
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider,
        picture: user.picture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    handleError(error, res, 'Server error during login', 500);
  }
};

/**
 * Google OAuth login/signup
 */
const googleAuth = async (req, res) => {
  try {
    const { email, name, googleId, picture } = req.body;

    // Validate Gmail
    if (!email.endsWith('@gmail.com')) {
      return res.status(400).json({
        success: false,
        message: 'Please use a Gmail account'
      });
    }

    // Find or create user
    let user = await User.findOne({ 
      $or: [
        { email },
        { providerId: googleId, provider: 'google' }
      ]
    });

    if (user) {
      // Update user if needed
      if (!user.providerId) {
        user.providerId = googleId;
        user.provider = 'google';
      }
      if (picture) user.picture = picture;
      user.emailVerified = true;
    } else {
      // Create new user
      user = new User({
        name,
        email,
        provider: 'google',
        providerId: googleId,
        picture,
        emailVerified: true
      });
    }

    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Google authentication successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider,
        picture: user.picture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    handleError(error, res, 'Server error during Google authentication', 500);
  }
};

/**
 * Get current user
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        provider: user.provider,
        picture: user.picture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    handleError(error, res, 'Server error', 500);
  }
};

/**
 * Delete user account
 */
const deleteAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.userId);
    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    handleError(error, res, 'Server error during account deletion', 500);
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  getCurrentUser,
  deleteAccount
};
