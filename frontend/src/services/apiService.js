import { buildApiUrl } from '../config/apiConfig';

const DEFAULT_TIMEOUT_MS = 20000;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(buildApiUrl(path), {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
      signal: options.signal || controller.signal,
    });

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const data = await response.json();
        if (data?.detail) {
          message =
            typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
        }
      } catch {
        // Keep generic HTTP error message when response body is not JSON.
      }
      throw new Error(message);
    }

    return response.json();
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Backend request timed out. The server may still be waking up.');
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Unable to reach the backend API. Check your connection or backend CORS configuration.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiService = {
  getHealth() {
    return request('/health');
  },
  getSettings() {
    return request('/settings');
  },
  updateSettings(payload) {
    return request('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  startSession(cameraLabel = null) {
    return request('/session/start', {
      method: 'POST',
      body: JSON.stringify({ camera_label: cameraLabel }),
    });
  },
  stopSession() {
    return request('/session/stop', {
      method: 'POST',
    });
  },
  getSessionStatus() {
    return request('/session/status');
  },
};
