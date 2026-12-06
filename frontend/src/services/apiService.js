const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) {
        message = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // Keep generic HTTP error message when response body is not JSON.
    }
    throw new Error(message);
  }

  return response.json();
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
