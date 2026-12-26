const { getDb, getStorage } = require('../config/firebase');
const { asyncHandler } = require('../middleware/error.middleware');
const { handleUpload } = require('../middleware/upload.middleware');
const { generateOrderRef } = require('../utils/signatureGenerator');
const { sendOrderNotification } = require('../services/notification.service');
const logger = require('../utils/logger');

const ORDER_STATUSES = [
  'order_placed',
  'payment_confirmed',
  'order_received',
  'printing',
  'ready_for_pickup',
  'completed',
  'cancelled',
];

/**
 * POST /api/orders
 * Creates an order document. File has already been uploaded to Firebase Storage by client.
 */
const createOrder = asyncHandler(async (req, res) => {
  const db = getDb();
  const {
    shopId,
    fileUrl,
    fileName,
    fileSize,
    printConfig,  // { copies, colorMode, sides, binding, pages }
    pricing,      // snapshot of pricing at time of order
    totalAmount,
    deliveryNote,
  } = req.body;

  if (!shopId || !fileUrl || !printConfig || !totalAmount) {
    return res.status(400).json({ success: false, message: 'shopId, fileUrl, printConfig, and totalAmount are required' });
  }

  const shopDoc = await db.collection('shops').doc(shopId).get();
  if (!shopDoc.exists) {
    return res.status(404).json({ success: false, message: 'Shop not found' });
  }
  if (!shopDoc.data().isOpen) {
    return res.status(400).json({ success: false, message: 'This shop is currently closed' });
  }

  const orderRef = db.collection('orders').doc();
  const orderId = orderRef.id;
  const orderRef_code = generateOrderRef();

  const order = {
    id: orderId,
    orderRef: orderRef_code,
    customerId: req.user.uid,
    customerName: req.user.displayName || '',
    customerEmail: req.user.email,
    shopId,
    shopName: shopDoc.data().name,
    fileUrl,
    fileName: fileName || 'document',
    fileSize: fileSize || 0,
    printConfig: {
      copies: Number(printConfig.copies) || 1,
      colorMode: printConfig.colorMode || 'bw',      // 'bw' | 'color'
      sides: printConfig.sides || 'single',            // 'single' | 'double'
      binding: printConfig.binding || 'none',          // 'none' | 'spiral' | 'staple'
      pages: Number(printConfig.pages) || 1,
    },
    pricingSnapshot: pricing || null,
    totalAmount: Number(totalAmount),
    status: 'order_placed',
    statusHistory: [
      { status: 'order_placed', timestamp: new Date().toISOString(), note: 'Order created' },
    ],
    deliveryNote: deliveryNote || '',
    paymentStatus: 'pending',
    paymentId: null,
    razorpayOrderId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await orderRef.set(order);

  // Update shop order count
  await db.collection('shops').doc(shopId).update({
    totalOrders: (shopDoc.data().totalOrders || 0) + 1,
    updatedAt: new Date().toISOString(),
  });

  // Create notification for shop owner
  await sendOrderNotification(db, shopDoc.data().ownerId, {
    type: 'new_order',
    orderId,
    orderRef: orderRef_code,
    message: `New order #${orderRef_code} received from ${req.user.displayName || 'a customer'}`,
  });

  logger.info(`Order created: ${orderId} (ref: ${orderRef_code}) for shop ${shopId}`);
  res.status(201).json({ success: true, data: order });
});

/**
 * GET /api/orders/:id
 */
const getOrder = asyncHandler(async (req, res) => {
  const db = getDb();
  const orderDoc = await db.collection('orders').doc(req.params.id).get();
  if (!orderDoc.exists) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const order = orderDoc.data();
  // Customers can only see their own orders; shop owners can see orders for their shop
  if (
    req.user.role === 'customer' && order.customerId !== req.user.uid ||
    req.user.role === 'shop_owner' && order.shopId !== req.user.shopId
  ) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  res.json({ success: true, data: order });
});

/**
 * GET /api/orders/user/:uid
 * Returns all orders for a customer.
 */
const getUserOrders = asyncHandler(async (req, res) => {
  const db = getDb();
  if (req.user.uid !== req.params.uid && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const snapshot = await db
    .collection('orders')
    .where('customerId', '==', req.params.uid)
    .orderBy('createdAt', 'desc')
    .get();

  res.json({
    success: true,
    count: snapshot.docs.length,
    data: snapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
  });
});

/**
 * GET /api/orders/shop/:shopId
 * Returns all orders for a shop (shop owner only).
 */
const getShopOrders = asyncHandler(async (req, res) => {
  const db = getDb();
  const shopDoc = await db.collection('shops').doc(req.params.shopId).get();
  if (!shopDoc.exists) return res.status(404).json({ success: false, message: 'Shop not found' });
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  const { status, limit = 50 } = req.query;
  let query = db.collection('orders').where('shopId', '==', req.params.shopId);
  if (status) query = query.where('status', '==', status);
  query = query.orderBy('createdAt', 'desc').limit(Number(limit));

  const snapshot = await query.get();
  res.json({
    success: true,
    count: snapshot.docs.length,
    data: snapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
  });
});

/**
 * PATCH /api/orders/:id/status
 * Shop owner updates order status.
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const db = getDb();
  const { status, note } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}` });
  }

  const orderRef = db.collection('orders').doc(req.params.id);
  const orderDoc = await orderRef.get();
  if (!orderDoc.exists) return res.status(404).json({ success: false, message: 'Order not found' });

  const order = orderDoc.data();
  const shopDoc = await db.collection('shops').doc(order.shopId).get();
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  const statusEntry = { status, timestamp: new Date().toISOString(), note: note || '' };
  const updatedHistory = [...(order.statusHistory || []), statusEntry];

  await orderRef.update({
    status,
    statusHistory: updatedHistory,
    updatedAt: new Date().toISOString(),
  });

  // Notify customer
  await sendOrderNotification(db, order.customerId, {
    type: 'order_status_update',
    orderId: req.params.id,
    orderRef: order.orderRef,
    status,
    message: `Your order #${order.orderRef} is now: ${status.replace(/_/g, ' ')}`,
  });

  logger.info(`Order ${req.params.id} status → ${status} by shop owner ${req.user.uid}`);
  res.json({ success: true, data: { status, statusHistory: updatedHistory } });
});

/**
 * DELETE /api/orders/:id/cancel
 * Customer cancels an order (only if status is order_placed).
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const db = getDb();
  const orderRef = db.collection('orders').doc(req.params.id);
  const orderDoc = await orderRef.get();

  if (!orderDoc.exists) return res.status(404).json({ success: false, message: 'Order not found' });
  const order = orderDoc.data();

  if (order.customerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  if (!['order_placed', 'payment_confirmed'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
  }

  await orderRef.update({
    status: 'cancelled',
    statusHistory: [...(order.statusHistory || []), {
      status: 'cancelled',
      timestamp: new Date().toISOString(),
      note: req.body.reason || 'Cancelled by customer',
    }],
    updatedAt: new Date().toISOString(),
  });

  res.json({ success: true, message: 'Order cancelled' });
});

module.exports = { createOrder, getOrder, getUserOrders, getShopOrders, updateOrderStatus, cancelOrder };
