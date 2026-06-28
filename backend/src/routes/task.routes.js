import express from 'express';
import taskController from '../controllers/task.controller.js';
import validate from '../middleware/validate.js';
import mockAuth from '../middleware/mockAuth.js';
import { validateCreateTask, validateUpdateTask } from '../validators/task.validator.js';

const router = express.Router();

// Apply mock authentication to secure all task operations
router.use(mockAuth);

router
  .route('/')
  .post(validate(validateCreateTask), taskController.createTask)
  .get(taskController.getTasks);

router
  .route('/:id')
  .get(taskController.getTaskById)
  .put(validate(validateUpdateTask), taskController.updateTask)
  .delete(taskController.deleteTask);

export default router;
