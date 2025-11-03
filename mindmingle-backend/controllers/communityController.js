const mongoose = require('mongoose');
const Topic = require('../models/Topic');
const Message = require('../models/Message');
const {
  generateAlias,
  getSessionId,
  addParticipant,
  removeParticipant,
  getParticipantCount,
  getActiveParticipants
} = require('../utils/community');
const { handleError } = require('../utils/errorHandler');

/**
 * Get all topics
 */
const getTopics = async (req, res) => {
  try {
    const topics = await Topic.find()
      .sort({ createdAt: -1 })
      .select('-__v')
      .populate('createdBy', 'name email')
      .lean();

    // Calculate active participants for each topic
    const topicsWithParticipants = topics.map(topic => {
      const participants = getParticipantCount(topic._id.toString());
      return {
        ...topic,
        id: topic._id.toString(),
        // Handle both 'name' (old data) and 'title' (new schema) fields
        title: topic.title || topic.name || '',
        description: topic.description || '',
        participants
      };
    });

    res.json({
      success: true,
      data: topicsWithParticipants
    });
  } catch (error) {
    handleError(error, res, 'Server error while fetching topics', 500);
  }
};

/**
 * Create a new topic
 */
const createTopic = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validate userId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const newTopic = new Topic({
      title: title.trim(),
      name: title.trim(), // Also set name for backwards compatibility (to avoid unique index issues)
      description: description ? description.trim() : '',
      createdBy: new mongoose.Types.ObjectId(req.userId)
    });

    await newTopic.save();

    // Initialize active participants set for this topic (handled by utils)
    // The first participant will create it automatically

    // Populate createdBy before sending (safely handle if user doesn't exist)
    try {
      await newTopic.populate('createdBy', 'name email');
    } catch (populateError) {
      // Continue without populate - not critical
    }

    // Get topic as plain object (with lean-like approach)
    const topicObj = newTopic.toObject({ virtuals: false });
    
    // Format createdBy if it was populated (handle both populated and non-populated)
    let createdByData = null;
    if (topicObj.createdBy) {
      try {
        if (typeof topicObj.createdBy === 'object' && topicObj.createdBy._id) {
          // Populated user object
          createdByData = {
            id: topicObj.createdBy._id.toString(),
            name: topicObj.createdBy.name || null,
            email: topicObj.createdBy.email || null
          };
        } else if (topicObj.createdBy.toString) {
          // Just ObjectId
          createdByData = topicObj.createdBy.toString();
        }
      } catch (e) {
        createdByData = topicObj.createdBy.toString ? topicObj.createdBy.toString() : null;
      }
    }
    
    // Build response data - simple and safe
    const responseData = {
      id: newTopic._id ? newTopic._id.toString() : topicObj._id.toString(),
      title: (topicObj.title || topicObj.name || '').trim(),
      description: (topicObj.description || '').trim(),
      createdBy: createdByData,
      participantCount: Number(topicObj.participantCount || 0),
      messageCount: Number(topicObj.messageCount || 0),
      createdAt: topicObj.createdAt || newTopic.createdAt,
      updatedAt: topicObj.updatedAt || newTopic.updatedAt,
      participants: 0
    };

    res.status(201).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Create topic error:', error.message);
    handleError(error, res, 'Server error while creating topic', 500);
  }
};

/**
 * Get messages for a topic
 */
const getMessages = async (req, res) => {
  try {
    const { topicId } = req.params;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid topic ID format'
      });
    }

    // Track participant
    const sessionId = getSessionId(req);
    addParticipant(topicId, sessionId);

    // Get messages - ensure topicId is converted to ObjectId for query
    const messages = await Message.find({ 
      topicId: new mongoose.Types.ObjectId(topicId)
    })
      .sort({ createdAt: 1 }) // Oldest first for chat display
      .select('-__v')
      .lean();

    const formattedMessages = messages.map(msg => ({
      id: msg._id.toString(),
      alias: msg.alias,
      message: msg.message,
      timestamp: new Date(msg.createdAt).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      topicId: msg.topicId.toString()
    }));

    res.json({
      success: true,
      data: formattedMessages
    });
  } catch (error) {
    handleError(error, res, 'Server error while fetching messages', 500);
  }
};

/**
 * Send a message to a topic
 */
const sendMessage = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { message } = req.body;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid topic ID format'
      });
    }

    // Verify topic exists
    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Track participant
    const sessionId = getSessionId(req);
    addParticipant(topicId, sessionId);

    // Create message
    const newMessage = new Message({
      topicId: new mongoose.Types.ObjectId(topicId),
      alias: generateAlias(),
      message: message.trim(),
      createdBy: req.userId
    });

    await newMessage.save();

    // Update topic message count (using updateOne to avoid validation issues with old data)
    await Topic.updateOne(
      { _id: topicId },
      { 
        $inc: { messageCount: 1 },
        $set: { updatedAt: new Date() }
      }
    );

    // Format response
    const formattedMessage = {
      id: newMessage._id.toString(),
      alias: newMessage.alias,
      message: newMessage.message,
      timestamp: new Date(newMessage.createdAt).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      topicId: topicId
    };

    res.status(201).json({
      success: true,
      data: formattedMessage
    });
  } catch (error) {
    handleError(error, res, 'Server error while sending message', 500);
  }
};

/**
 * Join a topic (track as active participant)
 */
const joinTopic = async (req, res) => {
  try {
    const { topicId } = req.params;
    const sessionId = getSessionId(req);

    addParticipant(topicId, sessionId);

    res.json({
      success: true,
      message: 'Joined topic'
    });
  } catch (error) {
    handleError(error, res, 'Server error', 500);
  }
};

/**
 * Leave a topic (remove from active participants)
 */
const leaveTopic = async (req, res) => {
  try {
    const { topicId } = req.params;
    const sessionId = getSessionId(req);

    removeParticipant(topicId, sessionId);

    res.json({
      success: true,
      message: 'Left topic'
    });
  } catch (error) {
    handleError(error, res, 'Server error', 500);
  }
};

module.exports = {
  getTopics,
  createTopic,
  getMessages,
  sendMessage,
  joinTopic,
  leaveTopic
};
