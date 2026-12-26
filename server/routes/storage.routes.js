const express = require('express');
const router  = express.Router();

const { verifyToken } = require('../middleware/auth.middleware');
const { asyncHandler } = require('../middleware/error.middleware');
const { getDb }         = require('../config/firebase');
const { getSupabaseAdmin } = require('../config/supabase');

const BUCKET         = 'print-documents';
const SIGNED_URL_TTL = 60 * 60; // 1 hour in seconds

/**
 * GET /api/storage/sign-url?path=uploads/uid/file.pdf&orderId=abc123
 *
 * Security checks before issuing the URL:
 *   1. Valid Firebase ID token (verifyToken middleware).
 *   2. The orderId exists in Firestore.
 *   3. The caller is either the customer who placed the order OR the shop
 *      owner whose shop received the order.
 *   4. The file path stored on the order matches the requested path
 *      (prevents fishing for other users' files).
 */
router.get(
  '/sign-url',
  verifyToken,
  asyncHandler(async (req, res) => {
    const { path: filePath, orderId } = req.query;

    if (!filePath || !orderId) {
      return res.status(400).json({ success: false, message: 'path and orderId are required' });
    }

    // 1. Fetch the order
    const db       = getDb();
    const orderDoc = await db.collection('orders').doc(orderId).get();
    if (!orderDoc.exists) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const order = orderDoc.data();

    // 2. Check ownership — customer or the receiving shop's owner
    const isCustomer = order.customerId === req.user.uid;

    let isShopOwner = false;
    if (!isCustomer) {
      const shopDoc = await db.collection('shops').doc(order.shopId).get();
      isShopOwner = shopDoc.exists && shopDoc.data().ownerId === req.user.uid;
    }

    if (!isCustomer && !isShopOwner) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // 3. Verify the requested path matches what the order actually stores
    //    (prevents using a valid orderId to fetch a different file)
    if (order.fileUrl !== filePath && order.filePath !== filePath) {
      return res.status(403).json({ success: false, message: 'File path does not match order' });
    }

    // 4. Generate signed URL via service_role key
    const admin = getSupabaseAdmin();
    if (!admin) {
      return res.status(503).json({
        success: false,
        message: 'Storage service not configured. Add SUPABASE_SERVICE_ROLE_KEY to .env',
      });
    }

    const { data, error } = await admin.storage
      .from(BUCKET)
      .createSignedUrl(filePath, SIGNED_URL_TTL);

    if (error) {
      console.error('[Storage] createSignedUrl failed:', error.message, error);
      return res.status(500).json({ success: false, message: `Could not generate URL: ${error.message}` });
    }

    res.json({ success: true, data: { signedUrl: data.signedUrl, expiresIn: SIGNED_URL_TTL } });
  })
);

module.exports = router;
