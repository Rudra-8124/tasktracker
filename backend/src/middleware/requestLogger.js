import morgan from 'morgan';
import logger from '../utils/logger.js';
import config from '../config/index.js';

// Stream channel to pipe morgan output to winston
const stream = {
  write: (message) => logger.http(message.trim()),
};

// Format structure
const format = config.env === 'production' ? 'combined' : 'dev';

// Skip request logging on test environments if defined in the future
const skip = () => {
  const env = config.env || 'development';
  return env === 'test';
};

const requestLogger = morgan(format, { stream, skip });

export default requestLogger;
