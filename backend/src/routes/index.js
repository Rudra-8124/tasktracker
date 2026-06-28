import express from 'express';
import mongoose from 'mongoose';
import userRoutes from './user.routes.js';
import taskRoutes from './task.routes.js';
import ApiResponse from '../utils/apiResponse.js';
import { HTTP_STATUS } from '../constants/index.js';

const router = express.Router();

/**
 * Health Check Endpoint
 * Inspects database connectivity and returns resource metadata.
 */
router.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';

  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    database: dbStatus,
  };

  new ApiResponse(HTTP_STATUS.OK, healthData, 'API health check passed.').send(res);
});

// Register model-specific routes
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);

export default router;
