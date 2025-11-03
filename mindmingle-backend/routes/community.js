const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { communityValidators } = require('../middleware/validators');
const {
  getTopics,
  createTopic,
  getMessages,
  sendMessage,
  joinTopic,
  leaveTopic
} = require('../controllers/communityController');

// @route   GET /api/community/topics
// @desc    Get all topics
// @access  Public (no auth required for browsing)
router.get('/topics', getTopics);

// @route   POST /api/community/topics
// @desc    Create a new topic
// @access  Private
router.post('/topics', authenticate, communityValidators.createTopic, validate, createTopic);

// @route   GET /api/community/topics/:topicId/messages
// @desc    Get messages for a topic
// @access  Private (requires auth to track participants properly)
router.get('/topics/:topicId/messages', authenticate, getMessages);

// @route   POST /api/community/topics/:topicId/messages
// @desc    Send a message to a topic
// @access  Private
router.post('/topics/:topicId/messages', authenticate, communityValidators.sendMessage, validate, sendMessage);

// @route   POST /api/community/topics/:topicId/join
// @desc    Join a topic (track as active participant)
// @access  Private
router.post('/topics/:topicId/join', authenticate, joinTopic);

// @route   POST /api/community/topics/:topicId/leave
// @desc    Leave a topic (remove from active participants)
// @access  Private
router.post('/topics/:topicId/leave', authenticate, leaveTopic);

module.exports = router;