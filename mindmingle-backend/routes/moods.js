const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { moodValidators } = require('../middleware/validators');
const {
  getMoods,
  createMood,
  deleteMood
} = require('../controllers/moodController');

// All routes require authentication
router.use(authenticate);

// @route   GET /api/moods
// @desc    Get all moods for the authenticated user
// @access  Private
router.get('/', getMoods);

// @route   POST /api/moods
// @desc    Create a new mood entry
// @access  Private
router.post('/', moodValidators.create, validate, createMood);

// @route   DELETE /api/moods/:id
// @desc    Delete a mood entry
// @access  Private
router.delete('/:id', deleteMood);

module.exports = router;