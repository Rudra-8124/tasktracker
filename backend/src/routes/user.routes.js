import express from 'express';
import userController from '../controllers/user.controller.js';
import validate from '../middleware/validate.js';
import { validateRegister, validateLogin } from '../validators/user.validator.js';

const router = express.Router();

// Route configuration
router.post('/register', validate(validateRegister), userController.register);
router.post('/login', validate(validateLogin), userController.login);

export default router;
