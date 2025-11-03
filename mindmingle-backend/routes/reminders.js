const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { reminderValidators } = require('../middleware/validators');
const {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
} = require('../controllers/reminderController');

// All routes require authentication
router.use(authenticate);

// @route   GET /api/reminders
// @desc    Get all reminders for the authenticated user
// @access  Private
router.get('/', getReminders);

// @route   POST /api/reminders
// @desc    Create a new reminder
// @access  Private
router.post('/', reminderValidators.create, validate, createReminder);

// @route   PUT /api/reminders/:id
// @desc    Update a reminder
// @access  Private
router.put('/:id', reminderValidators.update, validate, updateReminder);

// @route   DELETE /api/reminders/:id
// @desc    Delete a reminder
// @access  Private
router.delete('/:id', deleteReminder);

module.exports = router;