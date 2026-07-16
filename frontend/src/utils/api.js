import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3010/api/v1',
});

// Request interceptor to add authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let the browser set the multipart boundary for file uploads.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getBackendBaseUrl = () => {
  try {
    return new URL(import.meta.env.VITE_API_URL || 'http://localhost:3010/api/v1').origin;
  } catch (error) {
    return 'http://localhost:3010';
  }
};

export const getBackendUrl = (path) => {
  if (!path) return path;
  if (typeof path === 'string' && path.startsWith('http')) {
    return path;
  }
  return `${getBackendBaseUrl()}${path}`;
};

export default api;
