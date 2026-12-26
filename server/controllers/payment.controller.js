const { getDb } = require('../config/firebase');
const { getRazorpay } = require('../config/razorpay');
const { asyncHandler } = require('../middleware/error.middleware');
const { verifyRazorpaySignature } = require('../utils/signatureGenerator');
const { sendOrderNotification } = require('../services/notification.service');
const logger = require('../utils/logger');

/**
 * POST /api/payments/create-order
 * Creates a Razorpay order for a given QuickPrint order.
 */
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    return res.status(400).json({ success: false, message: 'orderId is required' });
  }

  const db = getDb();
  const orderDoc = await db.collection('orders').doc(orderId).get();
  if (!orderDoc.exists) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const order = orderDoc.data();
  if (order.customerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  if (order.paymentStatus === 'paid') {
    return res.status(400).json({ success: false, message: 'Order is already paid' });
  }

  const razorpay = getRazorpay();
  if (!razorpay) {
    return res.status(503).json({ success: false, message: 'Payment service unavailable' });
  }

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(order.totalAmount * 100), // Razorpay uses paise
    currency: 'INR',
    receipt: order.orderRef,
    notes: {
      orderId,
      customerId: req.user.uid,
      shopId: order.shopId,
    },
  });

  // Persist Razorpay order ID
  await db.collection('orders').doc(orderId).update({
    razorpayOrderId: razorpayOrder.id,
    updatedAt: new Date().toISOString(),
  });

  logger.info(`Razorpay order created: ${razorpayOrder.id} for order ${orderId}`);
  res.json({
    success: true,
    data: {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    },
  });
});

/**
 * POST /api/payments/verify
 * Verifies Razorpay payment signature and marks order as paid.
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return res.status(400).json({ success: false, message: 'All payment fields are required' });
  }

  const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) {
    logger.warn(`Payment signature mismatch for order ${orderId}`);
    return res.status(400).json({ success: false, message: 'Payment verification failed — signature mismatch' });
  }

  const db = getDb();
  const orderRef = db.collection('orders').doc(orderId);
  const orderDoc = await orderRef.get();

  if (!orderDoc.exists) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const order = orderDoc.data();
  const statusHistory = [
    ...(order.statusHistory || []),
    { status: 'payment_confirmed', timestamp: new Date().toISOString(), note: `Payment ID: ${razorpayPaymentId}` },
  ];

  await orderRef.update({
    paymentStatus: 'paid',
    paymentId: razorpayPaymentId,
    status: 'payment_confirmed',
    statusHistory,
    updatedAt: new Date().toISOString(),
  });

  // Update customer total spent
  await db.collection('users').doc(req.user.uid).update({
    totalSpent: (order.totalAmount || 0) + (req.user.totalSpent || 0),
    totalOrders: (req.user.totalOrders || 0) + 1,
    updatedAt: new Date().toISOString(),
  });

  // Notify shop owner
  const shopDoc = await db.collection('shops').doc(order.shopId).get();
  if (shopDoc.exists) {
    await sendOrderNotification(db, shopDoc.data().ownerId, {
      type: 'payment_confirmed',
      orderId,
      orderRef: order.orderRef,
      message: `Payment confirmed for order #${order.orderRef}. Please process the print job.`,
    });
  }

  logger.info(`Payment verified for order ${orderId} — payment ID: ${razorpayPaymentId}`);
  res.json({ success: true, message: 'Payment verified successfully', data: { status: 'payment_confirmed' } });
});

/**
 * POST /api/payments/failure
 * Records a failed payment attempt.
 */
const handlePaymentFailure = asyncHandler(async (req, res) => {
  const { orderId, errorCode, errorDescription } = req.body;

  if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' });

  const db = getDb();
  const orderRef = db.collection('orders').doc(orderId);
  const orderDoc = await orderRef.get();
  if (!orderDoc.exists) return res.status(404).json({ success: false, message: 'Order not found' });

  await orderRef.update({
    paymentStatus: 'failed',
    paymentFailureReason: errorDescription || 'Payment failed',
    updatedAt: new Date().toISOString(),
  });

  logger.warn(`Payment failed for order ${orderId}: ${errorCode} — ${errorDescription}`);
  res.json({ success: true, message: 'Payment failure recorded' });
});

module.exports = { createPaymentOrder, verifyPayment, handlePaymentFailure };
