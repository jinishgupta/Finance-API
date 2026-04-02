import AppError from '../utils/appError.js';
import logger from '../utils/logger.js';

const errorHandler = (err, req, res, next) => {
  logger.error(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code
    });
  }

  // Handle unique constraint violations from Postgres (e.g. unique email)
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      error: 'Resource already exists',
      code: 'CONFLICT_ERROR'
    });
  }

  // Handle invalid UUID or input format (Postgres 22P02)
  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      error: 'Invalid ID format provided',
      code: 'BAD_REQUEST'
    });
  }

  return res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    code: 'SERVER_ERROR'
  });
};

export default errorHandler;
