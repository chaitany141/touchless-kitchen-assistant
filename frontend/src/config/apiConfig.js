const DEFAULT_PRODUCTION_API_URL = 'https://touchless-kitchen-assistant.onrender.com';

function normalizeBaseUrl(rawUrl) {
  return (rawUrl || '').trim().replace(/\/+$/, '');
}

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}

export function resolveApiBaseUrl({
  viteApiUrl = import.meta.env.VITE_API_URL,
  viteApiBaseUrl = import.meta.env.VITE_API_BASE_URL,
  isProd = import.meta.env.PROD,
} = {}) {
  const configured = normalizeBaseUrl(viteApiUrl || viteApiBaseUrl);

  if (isProd) {
    if (!configured || isLocalhostUrl(configured)) {
      return DEFAULT_PRODUCTION_API_URL;
    }
    return configured;
  }

  return configured;
}

export function toWebSocketUrl(httpOrWsUrl) {
  const trimmed = (httpOrWsUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://')) {
    return `wss://${trimmed.slice('https://'.length)}`;
  }
  if (trimmed.startsWith('http://')) {
    return `ws://${trimmed.slice('http://'.length)}`;
  }
  return trimmed;
}

export const API_BASE_URL = resolveApiBaseUrl();
export const WS_BASE_URL = toWebSocketUrl(API_BASE_URL);

export function buildApiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}/api${cleanPath}`;
}
