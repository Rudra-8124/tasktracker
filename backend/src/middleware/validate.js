import { validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * Reusable validation middleware using express-validator.
 * Runs provided validation rules and returns formatting error array.
 *
 * @param {Array} rules - Array of express-validator chain rules
 */
const validate = (rules) => {
  return async (req, res, next) => {
    // Run all validation rules against the request
    await Promise.all(rules.map((rule) => rule.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Format validation messages
    const formattedErrors = errors.array().map((err) => `${err.path}: ${err.msg}`);

    // Pass custom validation error to the global error handler
    next(new ApiError(HTTP_STATUS.BAD_REQUEST, `Validation failed: ${formattedErrors.join(', ')}`));
  };
};

export default validate;
