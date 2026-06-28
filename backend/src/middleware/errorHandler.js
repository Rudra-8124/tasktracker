import config from '../config/index.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants/index.js';
import ApiError from '../utils/apiError.js';
import logger from '../utils/logger.js';
import { asyncLocalStorage } from '../utils/asyncLocalStorage.js';

/**
 * Handle Mongoose CastError (e.g. invalid ObjectId)
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new ApiError(HTTP_STATUS.BAD_REQUEST, message);
};

/**
 * Handle Mongoose Duplicate Key Error
 */
const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new ApiError(HTTP_STATUS.CONFLICT, message);
};

/**
 * Handle Mongoose ValidationError
 */
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new ApiError(HTTP_STATUS.BAD_REQUEST, message);
};

/**
 * Send error response in Development environment
 */
const sendErrorDev = (err, res) => {
  const store = asyncLocalStorage.getStore();
  res.status(err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
    requestId: store?.requestId,
  });
};

/**
 * Send error response in Production environment
 */
const sendErrorProd = (err, res) => {
  const store = asyncLocalStorage.getStore();
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      requestId: store?.requestId,
    });
  } else {
    // Programming or other unknown error: don't leak error details
    logger.error('ERROR 💥', err);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      status: 'error',
      message: ERROR_MESSAGES.SERVER_ERROR,
      requestId: store?.requestId,
    });
  }
};

/**
 * Global Express Error Handling Middleware
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  err.status = err.status || 'error';

  // Log error using central Winston logger
  logger.error(err.message, err);

  if (config.env === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
    error.message = err.message;
    error.stack = err.stack;

    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);

    sendErrorProd(error, res);
  }
};
