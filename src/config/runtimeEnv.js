export function getRuntimeEnv(key, fallback = '') {
  const runtimeConfig = typeof window !== 'undefined' ? window.__APP_CONFIG__ : undefined;
  if (runtimeConfig && Object.prototype.hasOwnProperty.call(runtimeConfig, key)) {
    const val = runtimeConfig[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }

  const buildVal = import.meta.env?.[key];
  if (buildVal !== undefined && buildVal !== null && String(buildVal).trim() !== '') {
    return String(buildVal).trim();
  }

  return fallback;
}

export function getApiBaseUrl() {
  return getRuntimeEnv('VITE_API_URL', '').replace(/\/+$/, '');
}

export function getBasePath() {
  const base = import.meta.env?.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}
