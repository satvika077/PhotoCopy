const logger = require('../utils/logger');

/**
 * 404 handler — called when no route matches.
 */
function notFound(req, res, next) {
  const error = new Error(`Not found — ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

/**
 * Global error handler.
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.status || err.statusCode || 500;
  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  if (statusCode === 500) {
    logger.error(`[${req.method}] ${req.originalUrl} — ${err.message}`, { stack: err.stack });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

/**
 * Async route wrapper — catches promise rejections and forwards to error handler.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { notFound, errorHandler, asyncHandler };
