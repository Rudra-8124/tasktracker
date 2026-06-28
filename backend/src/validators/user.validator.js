/**
 * Validator rules for User registration
 */
export const validateRegister = (req) => {
  const { name, email, password } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.push('Name is required and must be a string');
  }
  if (!email || typeof email !== 'string' || !/\S+@\S+\.\S+/.test(email)) {
    errors.push('A valid email is required');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters');
  }

  return errors;
};

/**
 * Validator rules for User login
 */
export const validateLogin = (req) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !/\S+@\S+\.\S+/.test(email)) {
    errors.push('A valid email is required');
  }
  if (!password || typeof password !== 'string' || password.trim() === '') {
    errors.push('Password is required');
  }

  return errors;
};
