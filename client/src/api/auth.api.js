import { apiPost, apiGet, apiPut } from '@services/api.service';

/**
 * POST /api/auth/register
 * Creates Firestore profile after Firebase client-side registration.
 */
export const registerProfile = (payload) =>
  apiPost('/auth/register', payload);

/**
 * POST /api/auth/verify-token
 * Verifies a Firebase ID token and returns the user profile.
 */
export const verifyIdToken = (idToken) =>
  apiPost('/auth/verify-token', { idToken });

/**
 * GET /api/auth/profile
 * Returns the authenticated user's profile.
 */
export const getProfile = () =>
  apiGet('/auth/profile');

/**
 * PUT /api/auth/profile
 * Updates editable profile fields: displayName, phone, photoURL.
 */
export const updateProfile = (updates) =>
  apiPut('/auth/profile', updates);
