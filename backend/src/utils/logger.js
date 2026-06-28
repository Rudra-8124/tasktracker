import winston from 'winston';
import config from '../config/index.js';
import { asyncLocalStorage } from './asyncLocalStorage.js';

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(colors);

// Console format mapping trace details
const devFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf((info) => {
    const store = asyncLocalStorage.getStore();
    const correlationId = store?.requestId ? ` [trace:${store.requestId.slice(0, 8)}]` : '';
    return `[${info.timestamp}]${correlationId} [${info.level}]: ${info.message}${info.stack ? `\n${info.stack}` : ''}`;
  })
);

// Winston format plugin injects request ID into JSON logs
const addCorrelationId = winston.format((info) => {
  const store = asyncLocalStorage.getStore();
  if (store?.requestId) {
    info.requestId = store.requestId;
  }
  return info;
});

// Production format structuring logs in JSON
const prodFormat = winston.format.combine(
  addCorrelationId(),
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: config.env === 'development' ? 'debug' : 'info',
  levels,
  format: config.env === 'development' ? devFormat : prodFormat,
  transports: [
    new winston.transports.Console(),
    ...(config.env !== 'development'
      ? [
          new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
          new winston.transports.File({ filename: 'logs/combined.log' }),
        ]
      : []),
  ],
});

export default logger;
