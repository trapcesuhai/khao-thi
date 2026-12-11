import axios from 'axios';
import { getApiBaseUrl } from './services/apiBase';

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 300000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const apiBase = getApiBaseUrl();
  if (apiBase && !config.baseURL) config.baseURL = apiBase;
  return config;
});

export default api;
