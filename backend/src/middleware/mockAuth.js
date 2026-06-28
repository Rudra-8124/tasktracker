import mongoose from 'mongoose';
import ApiError from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * Mock authentication middleware.
 * Simulates user sessions by reading the 'x-user-id' header.
 * Provides a fallback standard BSON ObjectId if the header is not specified.
 */
const mockAuth = (req, res, next) => {
  const headerUserId = req.headers['x-user-id'];

  // Default fallback mock user ID (valid MongoDB ObjectId structure)
  const defaultMockUserId = '60d0fe4f5311236168a10000';

  const userId = headerUserId || defaultMockUserId;

  // Validate the ObjectId structure
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return next(
      new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid User ID structure in x-user-id header')
    );
  }

  // Attach to request
  req.userId = userId;
  next();
};

export default mockAuth;
