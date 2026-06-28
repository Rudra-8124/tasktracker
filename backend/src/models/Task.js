import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters long'],
      maxlength: [80, 'Task title cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      required: [true, 'Task status is required'],
      enum: {
        values: ['Pending', 'In Progress', 'Completed'],
        message: 'Status must be either: Pending, In Progress, or Completed',
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      required: [true, 'Task priority is required'],
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Priority must be either: Low, Medium, or High',
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      validate: {
        validator: function (value) {
          if (!value) return true;
          // Time-zone-independent comparison using UTC midnight boundaries
          const targetDate = new Date(value);
          targetDate.setUTCHours(0, 0, 0, 0);
          const todayStart = new Date();
          todayStart.setUTCHours(0, 0, 0, 0);
          return targetDate >= todayStart;
        },
        message: 'Due date cannot be set in the past',
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must be associated with a user'],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt fields
  }
);

// ==========================================
// INDEXING STRATEGY (Production Best Practices)
// ==========================================

// 1. Text Index on Title (enables keyword search, stemming, and fuzzy match capabilities)
taskSchema.index({ title: 'text' });

// 2. Compound Index for User-Specific Status Filtering
// Highly optimized for queries like: db.tasks.find({ user: userId, status: 'In Progress' })
taskSchema.index({ user: 1, status: 1 });

// 3. Compound Index for User-Specific Priority Filtering
// Highly optimized for queries like: db.tasks.find({ user: userId, priority: 'High' })
taskSchema.index({ user: 1, priority: 1 });

// 4. Compound Index for User-Specific Due Date Sorting (sparse because dueDate is optional)
// Highly optimized for queries like: db.tasks.find({ user: userId }).sort({ dueDate: 1 })
taskSchema.index({ user: 1, dueDate: 1 }, { sparse: true });

const Task = mongoose.model('Task', taskSchema);

export default Task;
