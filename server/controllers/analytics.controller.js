const { getDb } = require('../config/firebase');
const { asyncHandler } = require('../middleware/error.middleware');

/**
 * GET /api/analytics/shop/:shopId
 * Returns revenue and order analytics for a shop.
 */
const getShopAnalytics = asyncHandler(async (req, res) => {
  const db = getDb();
  const { shopId } = req.params;

  // Verify ownership
  const shopDoc = await db.collection('shops').doc(shopId).get();
  if (!shopDoc.exists) return res.status(404).json({ success: false, message: 'Shop not found' });
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  // Fetch all completed/paid orders for this shop
  const ordersSnap = await db
    .collection('orders')
    .where('shopId', '==', shopId)
    .where('paymentStatus', '==', 'paid')
    .orderBy('createdAt', 'desc')
    .get();

  const orders = ordersSnap.docs.map((d) => d.data());

  // Today's stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter((o) => o.createdAt.startsWith(todayStr));

  // Last 7 days breakdown
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(dateStr));
    last7.push({
      date: dateStr,
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      orders: dayOrders.length,
      revenue: dayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    });
  }

  // Last 30 days
  const last30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(dateStr));
    last30.push({
      date: dateStr,
      orders: dayOrders.length,
      revenue: dayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    });
  }

  // Print type breakdown
  const bwCount = orders.filter((o) => o.printConfig?.colorMode === 'bw').length;
  const colorCount = orders.filter((o) => o.printConfig?.colorMode === 'color').length;
  const bindingCount = orders.filter((o) => o.printConfig?.binding !== 'none').length;

  // Active orders (not completed, not cancelled)
  const activeSnap = await db
    .collection('orders')
    .where('shopId', '==', shopId)
    .where('status', 'not-in', ['completed', 'cancelled'])
    .get();

  res.json({
    success: true,
    data: {
      today: {
        orders: todayOrders.length,
        revenue: todayOrders.reduce((s, o) => s + (o.totalAmount || 0), 0),
      },
      activeOrders: activeSnap.docs.length,
      totalOrders: orders.length,
      totalRevenue: orders.reduce((s, o) => s + (o.totalAmount || 0), 0),
      last7Days: last7,
      last30Days: last30,
      printTypeBreakdown: { bw: bwCount, color: colorCount, withBinding: bindingCount },
      shopRating: shopDoc.data().rating || 0,
      totalReviews: shopDoc.data().totalReviews || 0,
    },
  });
});

module.exports = { getShopAnalytics };
