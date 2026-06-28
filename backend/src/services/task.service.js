import Task from '../models/Task.js';

/**
 * Service class handling database operations for Tasks.
 */
class TaskService {
  /**
   * Create a new task for a specific user
   */
  async createTask(taskData) {
    return await Task.create(taskData);
  }

  /**
   * Get tasks with query criteria (searching, filtering, sorting, pagination)
   */
  async getTasks({ userId, status, priority, search, sortBy, dueDate, page = 1, limit = 10 }) {
    const query = { user: userId };

    // 1. Filtering by status
    if (status) {
      query.status = status;
    }

    // 2. Filtering by priority
    if (priority) {
      query.priority = priority;
    }

    // 3. Searching by title (using MongoDB full-text index)
    if (search) {
      query.$text = { $search: search };
    }

    // 4. Filtering by due date
    if (dueDate) {
      const now = new Date();
      const startOfToday = new Date(now.setHours(0, 0, 0, 0));
      const endOfToday = new Date(now.setHours(23, 59, 59, 999));

      if (dueDate === 'today') {
        query.dueDate = {
          $gte: startOfToday,
          $lte: endOfToday,
        };
      } else if (dueDate === 'week') {
        const startOfWeek = new Date(startOfToday);
        const endOfWeek = new Date(startOfToday);
        endOfWeek.setDate(endOfWeek.getDate() + 7);
        query.dueDate = {
          $gte: startOfWeek,
          $lte: endOfWeek,
        };
      } else if (dueDate === 'overdue') {
        query.dueDate = {
          $lt: new Date(),
        };
        query.status = { $ne: 'Completed' };
      }
    }

    // 5. Sorting logic mapping
    const sort = {};
    if (sortBy === 'latest') {
      sort.createdAt = -1;
    } else if (sortBy === 'oldest') {
      sort.createdAt = 1;
    } else if (sortBy === 'priority') {
      sort.priority = 1;
    } else if (sortBy === 'dueDate') {
      sort.dueDate = 1;
    } else if (sortBy === 'alphabetical') {
      sort.title = 1;
    } else {
      // Default: show newest first
      sort.createdAt = -1;
    }

    // 6. Pagination calculation
    const skip = (page - 1) * limit;

    // Run query and document count concurrently for optimized performance (using lean for speed)
    const [tasks, totalResults] = await Promise.all([
      Task.find(query).sort(sort).skip(skip).limit(limit).lean(),
      Task.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalResults / limit);

    return {
      tasks,
      pagination: {
        totalResults,
        totalPages,
        currentPage: page,
        limit,
      },
    };
  }

  /**
   * Retrieve a single task by ID and user association (using lean for speed)
   */
  async getTaskById(id, userId) {
    return await Task.findOne({ _id: id, user: userId }).lean();
  }

  /**
   * Update a task by ID and user association
   */
  async updateTask(id, userId, updateData) {
    return await Task.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete a task by ID and user association
   */
  async deleteTask(id, userId) {
    const result = await Task.deleteOne({ _id: id, user: userId });
    return result.deletedCount > 0;
  }
}

export default new TaskService();
