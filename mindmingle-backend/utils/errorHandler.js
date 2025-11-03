/**
 * Standardized error response handler
 * @param {Error} error - Error object
 * @param {Object} res - Express response object
 * @param {String} defaultMessage - Default error message
 * @param {Number} statusCode - HTTP status code
 */
const handleError = (error, res, defaultMessage = 'Server error', statusCode = 500) => {
  console.error(`${defaultMessage}:`, error.message);
  if (process.env.NODE_ENV === 'development') {
    console.error('Stack:', error.stack);
  }

  res.status(statusCode).json({
    success: false,
    message: defaultMessage,
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
};

module.exports = {
  handleError
};
