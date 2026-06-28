import app from './app.js';
import config from './config/index.js';
import { connectDB, disconnectDB } from './config/db.js';
import logger from './utils/logger.js';

let server;

// Start HTTP server
const startServer = async () => {
  try {
    // 1. Connect to database
    await connectDB();

    // 2. Start HTTP server
    server = app.listen(config.port, () => {
      logger.info(`Server running in [${config.env}] mode on port: ${config.port}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

/**
 * Clean shutdown routine to prevent socket or DB connection leaks
 */
const shutdownGracefully = async (source, err = null) => {
  if (err) {
    logger.error(`CRITICAL error source: ${source}. Shutting down...`, err);
  } else {
    logger.info(`Signal received: ${source}. Shutting down gracefully...`);
  }

  const exitCode = err ? 1 : 0;

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed.');
      try {
        await disconnectDB();
        logger.info('Database connection closed.');
        process.exit(exitCode);
      } catch (dbErr) {
        logger.error('Error closing database connection:', dbErr);
        process.exit(1);
      }
    });
  } else {
    try {
      await disconnectDB();
      logger.info('Database connection closed.');
    } catch (dbErr) {
      logger.error('Error closing database connection:', dbErr);
    }
    process.exit(exitCode);
  }
};

// Monitor uncaught exception errors
process.on('uncaughtException', (err) => {
  shutdownGracefully('uncaughtException', err);
});

// Monitor unhandled promise rejections
process.on('unhandledRejection', (err) => {
  shutdownGracefully('unhandledRejection', err);
});

// Monitor termination signals
process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));
process.on('SIGINT', () => shutdownGracefully('SIGINT'));

startServer();
