import axios from 'axios';

const defaultBaseUrl =
  typeof window !== 'undefined' && window.location.hostname === '127.0.0.1'
    ? 'http://127.0.0.1:8003'
    : 'http://localhost:8003';

const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
const baseURL =
  typeof window !== 'undefined' && window.location.hostname === '127.0.0.1'
    ? defaultBaseUrl
    : envBaseUrl || defaultBaseUrl;

export const apiBaseUrl = baseURL;

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

export default api;

