import { getIdToken } from './auth.service';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Core fetch wrapper. Attaches Bearer token automatically if user is signed in.
 */
async function request(method, path, body = null, customToken = null) {
  let token = customToken;

  // Auto-fetch token if not provided
  if (!token) {
    try {
      token = await getIdToken();
    } catch {
      // Unauthenticated request — fine for public endpoints
    }
  }

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const response = await fetch(`${BASE_URL}${path}`, config);
  const data = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }));

  if (!response.ok) {
    const error = new Error(data.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiGet    = (path, token)        => request('GET',    path, null, token);
export const apiPost   = (path, body, token)  => request('POST',   path, body, token);
export const apiPut    = (path, body, token)  => request('PUT',    path, body, token);
export const apiPatch  = (path, body, token)  => request('PATCH',  path, body, token);
export const apiDelete = (path, token)        => request('DELETE', path, null, token);
