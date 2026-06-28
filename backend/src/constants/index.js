export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
};

export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
};

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

export const ERROR_MESSAGES = {
  SERVER_ERROR: 'Internal server error occurred.',
  NOT_FOUND: 'Requested resource not found.',
  VALIDATION_ERROR: 'Input validation failed.',
};
