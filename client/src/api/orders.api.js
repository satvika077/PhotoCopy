import { apiGet, apiPost, apiPatch } from '@services/api.service';

/**
 * POST /api/orders
 * Creates a new order document.
 *
 * @param {object} payload - { shopId, fileUrl, fileName, fileSize, printConfig, pricing, totalAmount, deliveryNote }
 */
export const createOrder = (payload) =>
  apiPost('/orders', payload);

/**
 * GET /api/orders/:id
 */
export const getOrder = (orderId) =>
  apiGet(`/orders/${orderId}`);

/**
 * GET /api/orders/user/:uid
 * Returns all orders for a customer.
 */
export const getUserOrders = (uid) =>
  apiGet(`/orders/user/${uid}`);

/**
 * GET /api/orders/shop/:shopId
 * Returns all orders for a shop (shop_owner only).
 * Optionally filter by status: ?status=printing
 */
export const getShopOrders = (shopId, status) => {
  const qs = status ? `?status=${status}` : '';
  return apiGet(`/orders/shop/${shopId}${qs}`);
};

/**
 * PATCH /api/orders/:id/status
 * Updates order status (shop_owner only).
 *
 * @param {string} orderId
 * @param {string} status
 * @param {string} note - Optional note to attach to the status history entry
 */
export const updateOrderStatus = (orderId, status, note = '') =>
  apiPatch(`/orders/${orderId}/status`, { status, note });

/**
 * DELETE /api/orders/:id/cancel (via PATCH with cancellation payload)
 * Cancels an order (customer only).
 */
export const cancelOrder = (orderId, reason = '') =>
  apiPatch(`/orders/${orderId}/cancel`, { reason });
