const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authValidators } = require('../middleware/validators');
const {
  register,
  login,
  googleAuth,
  getCurrentUser,
  deleteAccount
} = require('../controllers/authController');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', authValidators.register, validate, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', authValidators.login, validate, login);

// @route   POST /api/auth/google
// @desc    Google OAuth login/signup
// @access  Public
router.post('/google', authValidators.google, validate, googleAuth);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticate, getCurrentUser);

// @route   DELETE /api/auth/account
// @desc    Delete user account
// @access  Private
router.delete('/account', authenticate, deleteAccount);

module.exports = router;