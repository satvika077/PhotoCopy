import { apiGet, apiPost, apiPut, apiPatch } from '@services/api.service';

/**
 * GET /api/shops
 * Returns all shops. Accepts optional query string object { city, isOpen }.
 */
export const listShops = (params = {}) => {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined))
  ).toString();
  return apiGet(`/shops${qs ? `?${qs}` : ''}`);
};

/**
 * GET /api/shops/:id
 */
export const getShop = (shopId) =>
  apiGet(`/shops/${shopId}`);

/**
 * POST /api/shops
 * Creates a new shop (shop_owner only).
 */
export const createShop = (payload) =>
  apiPost('/shops', payload);

/**
 * PUT /api/shops/:id
 * Full update of shop details.
 */
export const updateShop = (shopId, payload) =>
  apiPut(`/shops/${shopId}`, payload);

/**
 * PUT /api/shops/:id/pricing
 */
export const updatePricing = (shopId, payload) =>
  apiPut(`/shops/${shopId}/pricing`, payload);

/**
 * PATCH /api/shops/:id/toggle
 * Toggles shop open/closed status.
 */
export const toggleShopStatus = (shopId) =>
  apiPatch(`/shops/${shopId}/toggle`, {});

/**
 * POST /api/shops/:id/reviews
 */
export const addReview = (shopId, payload) =>
  apiPost(`/shops/${shopId}/reviews`, payload);
