import { getRuntimeEnv } from '../config/runtimeEnv.js';

export function getApiBaseUrl() {
  const examOrigin = String(getRuntimeEnv('VITE_ENTRANCE_TEST_ORIGIN', '')).replace(/\/$/, '');
  if (typeof window !== 'undefined' && examOrigin && window.location.origin === examOrigin) {
    return examOrigin;
  }
  return getRuntimeEnv('VITE_API_URL', '').replace(/\/+$/, '');
}
