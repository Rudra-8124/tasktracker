import { asyncLocalStorage } from './asyncLocalStorage.js';

/**
 * Class representing standardized API responses
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }

  /**
   * Helper to send response via Express res object
   */
  send(res) {
    const store = asyncLocalStorage.getStore();
    const payload = {
      success: this.success,
      message: this.message,
      data: this.data,
    };

    // Attach request trace ID if present
    if (store?.requestId) {
      payload.requestId = store.requestId;
    }

    return res.status(this.statusCode).json(payload);
  }
}

export default ApiResponse;
