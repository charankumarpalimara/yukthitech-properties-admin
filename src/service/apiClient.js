import { API_URL } from './api';

export const getAuthToken = () => localStorage.getItem('adminToken');

export const authHeaders = (extra = {}) => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
};

export async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok || json.success === false) {
    const message = json.message || json.error || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return json;
}
