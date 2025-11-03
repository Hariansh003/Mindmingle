// Track active participants (in-memory, per server instance)
// This could be moved to Redis in production for multi-instance support
const activeParticipants = {}; // { topicId: Set of sessionIds }

/**
 * Generate random anonymous alias for community messages
 * @returns {String} Random alias like "Anonymous Serene Owl"
 */
const generateAlias = () => {
  const adjectives = ['Serene', 'Calm', 'Peaceful', 'Mindful', 'Gentle', 'Tranquil', 'Hopeful', 'Wise', 'Kind', 'Supportive'];
  const nouns = ['Owl', 'Dove', 'Sage', 'Heart', 'Star', 'Leaf', 'Breeze', 'Light', 'Path', 'Wave'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `Anonymous ${adj} ${noun}`;
};

/**
 * Get or create session ID from request
 * @param {Object} req - Express request object
 * @returns {String} Session ID
 */
const getSessionId = (req) => {
  // For authenticated users, use userId + session ID
  if (req.userId) {
    const sessionId = req.headers['x-session-id'] || 'default';
    return `user_${req.userId}_${sessionId}`;
  }
  // For non-authenticated users, just use session ID
  return req.headers['x-session-id'] || 'anonymous_' + Date.now();
};

/**
 * Add participant to topic
 * @param {String} topicId - Topic ID
 * @param {String} sessionId - Session ID
 */
const addParticipant = (topicId, sessionId) => {
  if (!activeParticipants[topicId]) {
    activeParticipants[topicId] = new Set();
  }
  activeParticipants[topicId].add(sessionId);
};

/**
 * Remove participant from topic
 * @param {String} topicId - Topic ID
 * @param {String} sessionId - Session ID
 */
const removeParticipant = (topicId, sessionId) => {
  if (activeParticipants[topicId]) {
    activeParticipants[topicId].delete(sessionId);
  }
};

/**
 * Get active participants count for topic
 * @param {String} topicId - Topic ID
 * @returns {Number} Number of active participants
 */
const getParticipantCount = (topicId) => {
  const activeInTopic = activeParticipants[topicId] || new Set();
  return activeInTopic.size;
};

/**
 * Get active participants set for topic
 * @param {String} topicId - Topic ID
 * @returns {Set} Set of active participant session IDs
 */
const getActiveParticipants = (topicId) => {
  return activeParticipants[topicId] || new Set();
};

module.exports = {
  generateAlias,
  getSessionId,
  addParticipant,
  removeParticipant,
  getParticipantCount,
  getActiveParticipants
};
