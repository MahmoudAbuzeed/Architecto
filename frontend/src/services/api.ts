import axios from 'axios';
import { tokenStorage } from '../lib/tokenStorage';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints that should NOT trigger the 401 refresh/redirect logic
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh'];

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const requestUrl = error.config?.url || '';

    // Skip the refresh/redirect logic for auth endpoints — let the
    // caller handle the error directly (e.g. show "Invalid credentials")
    if (AUTH_ENDPOINTS.some((ep) => requestUrl.includes(ep))) {
      return Promise.reject(error);
    }

    // Handle banned user
    if (error.response?.status === 403) {
      const msg = error.response?.data?.message || '';
      if (msg.includes('suspended')) {
        tokenStorage.clear();
        sessionStorage.setItem('banMessage', msg);
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    if (error.response?.status === 401) {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken && !error.config._retry) {
        error.config._retry = true;
        try {
          const { data } = await api.post('/auth/refresh', { refreshToken });
          tokenStorage.setTokens(data.accessToken, data.refreshToken);
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(error.config);
        } catch {
          tokenStorage.clear();
          window.location.href = '/login';
        }
      } else {
        tokenStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;
