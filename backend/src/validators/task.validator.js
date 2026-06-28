import { body } from 'express-validator';

/**
 * Validation rules for creating a task
 */
export const validateCreateTask = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('Title must be between 3 and 80 characters long'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('status')
    .optional()
    .isIn(['Pending', 'In Progress', 'Completed'])
    .withMessage('Status must be either: Pending, In Progress, or Completed'),

  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be either: Low, Medium, or High'),

  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Due Date must be a valid ISO 8601 date string')
    .toDate()
    .custom((value) => {
      if (value) {
        const targetDate = new Date(value);
        targetDate.setUTCHours(0, 0, 0, 0);

        const todayStart = new Date();
        todayStart.setUTCHours(0, 0, 0, 0);

        if (targetDate < todayStart) {
          throw new Error('Due Date cannot be in the past');
        }
      }
      return true;
    }),
];

/**
 * Validation rules for updating a task
 */
export const validateUpdateTask = [
  body('title')
    .optional()
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('Title must be between 3 and 80 characters long'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('status')
    .optional()
    .isIn(['Pending', 'In Progress', 'Completed'])
    .withMessage('Status must be either: Pending, In Progress, or Completed'),

  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be either: Low, Medium, or High'),

  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Due Date must be a valid ISO 8601 date string')
    .toDate()
    .custom((value) => {
      if (value) {
        const targetDate = new Date(value);
        targetDate.setUTCHours(0, 0, 0, 0);

        const todayStart = new Date();
        todayStart.setUTCHours(0, 0, 0, 0);

        if (targetDate < todayStart) {
          throw new Error('Due Date cannot be in the past');
        }
      }
      return true;
    }),
];
