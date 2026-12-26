import { apiPost } from '@services/api.service';

/**
 * POST /api/payments/create-order
 * Creates a Razorpay order for a given QuickPrint order.
 *
 * @param {string} orderId - QuickPrint order document ID
 * @returns {{ razorpayOrderId, amount, currency, keyId }}
 */
export const createPaymentOrder = (orderId) =>
  apiPost('/payments/create-order', { orderId });

/**
 * POST /api/payments/verify
 * Verifies Razorpay payment signature on the backend.
 *
 * @param {object} payload - { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }
 */
export const verifyPayment = (payload) =>
  apiPost('/payments/verify', payload);

/**
 * POST /api/payments/failure
 * Records a failed payment attempt.
 *
 * @param {object} payload - { orderId, errorCode, errorDescription }
 */
export const recordPaymentFailure = (payload) =>
  apiPost('/payments/failure', payload);
