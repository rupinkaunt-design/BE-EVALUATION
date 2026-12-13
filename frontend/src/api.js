import axios from 'axios';
import { apiBase, apiPath } from './api-url.js';

const AUTH_STORAGE_KEY = 'chargewise_auth';
const LEGACY_TOKEN_KEY = 'chargewise_token';

function storedToken() {
  try {
    const savedAuth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
    return savedAuth?.token || localStorage.getItem(LEGACY_TOKEN_KEY);
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return localStorage.getItem(LEGACY_TOKEN_KEY);
  }
}

export const api = axios.create({
  baseURL: apiBase(import.meta.env?.VITE_API_URL),
  timeout: 40000,
});

api.interceptors.request.use((config) => {
  config.url = apiPath(config.url);
  const token = storedToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthSubmission = /\/auth\/(login|register)$/.test(requestUrl);
    if (error.response?.status === 401 && storedToken() && !isAuthSubmission) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cw:session', { detail: null }));
        window.dispatchEvent(new CustomEvent('cw:auth-expired'));
        window.dispatchEvent(new CustomEvent('cw:navigate', { detail: 'auth' }));
      }
    }
    return Promise.reject(error);
  },
);

export const request = async (method, url, data, config = {}) =>
  (await api({ method, url, data, ...config })).data.data;

export const message = (error) =>
  error.response?.data?.message || error.message;
