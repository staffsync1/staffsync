import axios from 'axios';

const api = axios.create({
  // Dev: the Vite server on :5173 talks to the Express API on :5000.
  // Production build: same origin — Express serves both the app and /api.
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token through an Axios request interceptor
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

// Optional: Global response interceptor for standardizing error structures
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token expired or is invalid, you could clear local storage or redirect
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;
