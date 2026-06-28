import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import config from './config/index.js';
import requestId from './middleware/requestId.js';
import requestLogger from './middleware/requestLogger.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import ApiError from './utils/apiError.js';
import { HTTP_STATUS, ERROR_MESSAGES } from './constants/index.js';

const app = express();

// Inject correlation trace request IDs
app.use(requestId);

// Security HTTP headers
app.use(helmet());

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Development / production logging
app.use(requestLogger);

// Enable CORS
app.use(
  cors({
    origin: function (origin, callback) {
      const allowedOrigins = config.cors.origin;

      // Allow Postman, curl, server-to-server requests
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Prevent HTTP parameter pollution
app.use(hpp());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// API routes
app.use('/api', routes);
app.use('/api/v1', routes);

// Handle undefined routes (404 Fallback)
app.use('*', (req, res, next) => {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, ERROR_MESSAGES.NOT_FOUND));
});

// Global error handler middleware
app.use(errorHandler);

export default app;
