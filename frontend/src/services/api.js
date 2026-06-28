import axios from 'axios';

// Base API connection parameters
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach simulated user authentication header
api.interceptors.request.use((config) => {
  const mockUserId = localStorage.getItem('task_tracker_userId') || '60d0fe4f5311236168a10000';
  config.headers['x-user-id'] = mockUserId;
  return config;
});

export default api;
