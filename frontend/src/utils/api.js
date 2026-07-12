import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getBackendBaseUrl = () => {
  try {
    return new URL(import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').origin;
  } catch (error) {
    return 'http://localhost:3000';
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
