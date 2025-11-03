const { body } = require('express-validator');

/**
 * Auth validation rules
 */
const authValidators = {
  register: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and a number'),
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  google: [
    body('email').isEmail().normalizeEmail(),
    body('name').notEmpty(),
    body('googleId').notEmpty(),
  ]
};

/**
 * Mood validation rules
 */
const moodValidators = {
  create: [
    body('mood').isInt({ min: 1, max: 5 }).withMessage('Mood must be between 1 and 5'),
    body('note').optional().isString().trim(),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date string'),
  ]
};

/**
 * Reminder validation rules
 */
const reminderValidators = {
  create: [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time must be in HH:MM format'),
    body('frequency').optional().isIn(['Daily', 'Weekly', 'Monthly', 'One-time']).withMessage('Invalid frequency'),
    body('active').optional().isBoolean().withMessage('Active must be a boolean'),
    body('date').optional({ checkFalsy: true }).isISO8601().withMessage('Date must be a valid ISO date string'),
  ],
  update: [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time must be in HH:MM format'),
    body('frequency').optional().isIn(['Daily', 'Weekly', 'Monthly', 'One-time']).withMessage('Invalid frequency'),
    body('active').optional().isBoolean().withMessage('Active must be a boolean'),
    body('date').optional({ checkFalsy: true }).isISO8601().withMessage('Date must be a valid ISO date string'),
  ]
};

/**
 * Community validation rules
 */
const communityValidators = {
  createTopic: [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
  ],
  sendMessage: [
    body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 1000 }).withMessage('Message too long'),
  ]
};

module.exports = {
  authValidators,
  moodValidators,
  reminderValidators,
  communityValidators
};
