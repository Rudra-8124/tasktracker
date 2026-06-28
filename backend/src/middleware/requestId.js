import crypto from 'crypto';
import { asyncLocalStorage } from '../utils/asyncLocalStorage.js';

/**
 * Middleware generating/extracting a trace Request ID, setting it on headers,
 * and binding it to AsyncLocalStorage for context tracking.
 */
const requestId = (req, res, next) => {
  const reqId = req.headers['x-request-id'] || crypto.randomUUID();

  req.id = reqId;
  res.setHeader('x-request-id', reqId);

  // Bind the trace ID to the asynchronous thread execution context
  asyncLocalStorage.run({ requestId: reqId }, () => {
    next();
  });
};

export default requestId;
