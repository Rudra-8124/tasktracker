import catchAsync from '../utils/catchAsync.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import taskService from '../services/task.service.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * Controller class handling Task HTTP requests
 */
class TaskController {
  /**
   * CREATE: POST /api/tasks
   */
  createTask = catchAsync(async (req, res) => {
    const { title, description, status, priority, dueDate } = req.body;

    // Attach simulated user owner from req.userId (mockAuth)
    const task = await taskService.createTask({
      title,
      description,
      status,
      priority,
      dueDate,
      user: req.userId,
    });

    new ApiResponse(HTTP_STATUS.CREATED, task, 'Task created successfully').send(res);
  });

  /**
   * READ ALL (Search, Filter, Sort, Paginate): GET /api/tasks
   */
  getTasks = catchAsync(async (req, res) => {
    const { status, priority, search, sortBy, dueDate } = req.query;

    // Parse pagination variables safely
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);

    const result = await taskService.getTasks({
      userId: req.userId,
      status,
      priority,
      search,
      sortBy,
      dueDate,
      page,
      limit,
    });

    new ApiResponse(HTTP_STATUS.OK, result, 'Tasks retrieved successfully').send(res);
  });

  /**
   * READ ONE: GET /api/tasks/:id
   */
  getTaskById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const task = await taskService.getTaskById(id, req.userId);

    if (!task) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, `Task with ID ${id} not found`);
    }

    new ApiResponse(HTTP_STATUS.OK, task, 'Task retrieved successfully').send(res);
  });

  /**
   * UPDATE: PUT /api/tasks/:id
   */
  updateTask = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body;

    const task = await taskService.updateTask(id, req.userId, {
      title,
      description,
      status,
      priority,
      dueDate,
    });

    if (!task) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, `Task with ID ${id} not found`);
    }

    new ApiResponse(HTTP_STATUS.OK, task, 'Task updated successfully').send(res);
  });

  /**
   * DELETE: DELETE /api/tasks/:id
   */
  deleteTask = catchAsync(async (req, res) => {
    const { id } = req.params;
    const isDeleted = await taskService.deleteTask(id, req.userId);

    if (!isDeleted) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, `Task with ID ${id} not found`);
    }

    new ApiResponse(HTTP_STATUS.OK, null, 'Task deleted successfully').send(res);
  });
}

export default new TaskController();
