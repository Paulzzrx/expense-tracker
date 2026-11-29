import axios from 'axios';

export const TOKEN_KEY = 'expense-tracker:token';

// One axios instance for the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Before each request: add the JWT token (if we have one)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After each response: if the token expired, log out and go to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
