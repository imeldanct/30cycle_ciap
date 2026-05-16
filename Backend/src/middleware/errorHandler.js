const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let { statusCode, code, message } = err;

  if (!(err instanceof AppError)) {
    // Handle Prisma errors if they exist (common in this project structure)
    if (err.code === 'P2002') {
      statusCode = 409;
      code = 'CONFLICT_ERROR';
      message = 'Unique constraint violation';
    } else if (err.name === 'ValidationError') {
      statusCode = 400;
      code = 'VALIDATION_ERROR';
    } else {
      statusCode = statusCode || err.status || 500;
      code = code || 'INTERNAL_ERROR';
      message = message || 'Internal server error';
    }
  }

  if (statusCode >= 500) {
    logger.error('Unhandled error', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.warn('Client error', {
      message,
      code,
      statusCode,
      path: req.path,
    });
  }

  return res.status(statusCode).json({
    success: false,
    error: code,
    message,
    statusCode,
  });
}

module.exports = { errorHandler };
