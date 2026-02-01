import axios from 'axios';

import {ENV} from '../config/env';
import {STORAGE_KEYS} from '../constants';
import {storage} from '../storage';

import type {AxiosError, AxiosResponse, InternalAxiosRequestConfig} from 'axios';

// Create axios instance
export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.getString(STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (ENV.ENABLE_LOGGING) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (ENV.ENABLE_LOGGING) {
      console.log(`[API Response] ${response.status} ${response.config.url}`);
    }
    return response;
  },
  async (error: AxiosError) => {
    if (ENV.ENABLE_LOGGING) {
      console.error(`[API Error] ${error.response?.status} ${error.config?.url}`);
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Clear auth data
      storage.delete(STORAGE_KEYS.AUTH_TOKEN);
      storage.delete(STORAGE_KEYS.USER_DATA);
      // You might want to trigger navigation to login screen here
    }

    // Handle network errors
    if (!error.response) {
      console.error('[API] Network error');
    }

    return Promise.reject(error);
  },
);

// API helper methods
export const api = {
  get: <T>(url: string, params?: object) =>
    apiClient.get<T>(url, {params}).then(res => res.data),

  post: <T>(url: string, data?: object) =>
    apiClient.post<T>(url, data).then(res => res.data),

  put: <T>(url: string, data?: object) =>
    apiClient.put<T>(url, data).then(res => res.data),

  patch: <T>(url: string, data?: object) =>
    apiClient.patch<T>(url, data).then(res => res.data),

  delete: <T>(url: string) => apiClient.delete<T>(url).then(res => res.data),
};
