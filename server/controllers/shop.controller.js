const { getDb, getAuth } = require('../config/firebase');
const { asyncHandler } = require('../middleware/error.middleware');
const logger = require('../utils/logger');

/**
 * GET /api/shops
 * Returns all shops (optionally filtered by city, isOpen).
 */
const listShops = asyncHandler(async (req, res) => {
  const db = getDb();
  let query = db.collection('shops');

  const { city, isOpen } = req.query;
  if (city) query = query.where('city', '==', city);
  if (isOpen !== undefined) query = query.where('isOpen', '==', isOpen === 'true');

  const snapshot = await query.orderBy('rating', 'desc').get();
  const shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  // Attach pricing to each shop
  const pricingDocs = await Promise.all(
    shops.map((s) => db.collection('pricing').doc(s.id).get())
  );
  shops.forEach((shop, i) => {
    shop.pricing = pricingDocs[i].exists ? pricingDocs[i].data() : null;
  });

  res.json({ success: true, count: shops.length, data: shops });
});

/**
 * GET /api/shops/:id
 */
const getShop = asyncHandler(async (req, res) => {
  const db = getDb();
  const shopDoc = await db.collection('shops').doc(req.params.id).get();
  if (!shopDoc.exists) {
    return res.status(404).json({ success: false, message: 'Shop not found' });
  }

  const pricing = await db.collection('pricing').doc(req.params.id).get();
  const reviews = await db
    .collection('reviews')
    .where('shopId', '==', req.params.id)
    .orderBy('createdAt', 'desc')
    .limit(10)
    .get();

  res.json({
    success: true,
    data: {
      ...shopDoc.data(),
      id: shopDoc.id,
      pricing: pricing.exists ? pricing.data() : null,
      reviews: reviews.docs.map((d) => ({ id: d.id, ...d.data() })),
    },
  });
});

/**
 * POST /api/shops
 * Creates a new shop for a shop_owner.
 */
const createShop = asyncHandler(async (req, res) => {
  const db = getDb();
  const { name, description, address, city, pincode, phone, lat, lng, operatingHours } = req.body;

  const shopRef = db.collection('shops').doc();
  const shopId = shopRef.id;

  const shopData = {
    id: shopId,
    ownerId: req.user.uid,
    name: name || '',
    description: description || '',
    address: address || '',
    city: city || '',
    pincode: pincode || '',
    lat: lat || null,
    lng: lng || null,
    phone: phone || req.user.phone || '',
    email: req.user.email,
    isOpen: false,
    rating: 0,
    totalReviews: 0,
    totalOrders: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatingHours: operatingHours || {},
  };

  await shopRef.set(shopData);
  await db.collection('users').doc(req.user.uid).update({
    shopId,
    updatedAt: new Date().toISOString(),
  });

  logger.info(`Shop created: ${shopId} by owner ${req.user.uid}`);
  res.status(201).json({ success: true, data: shopData });
});

/**
 * PUT /api/shops/:id
 * Full update of shop details (owner only).
 */
const updateShop = asyncHandler(async (req, res) => {
  const db = getDb();
  const shopRef = db.collection('shops').doc(req.params.id);
  const shopDoc = await shopRef.get();

  if (!shopDoc.exists) {
    return res.status(404).json({ success: false, message: 'Shop not found' });
  }
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  const allowed = ['name', 'description', 'address', 'city', 'pincode', 'phone', 'lat', 'lng', 'isOpen', 'operatingHours'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  updates.updatedAt = new Date().toISOString();

  await shopRef.update(updates);
  res.json({ success: true, message: 'Shop updated', data: updates });
});

/**
 * PUT /api/shops/:id/pricing
 * Update pricing matrix for a shop.
 */
const updatePricing = asyncHandler(async (req, res) => {
  const db = getDb();
  const shopDoc = await db.collection('shops').doc(req.params.id).get();

  if (!shopDoc.exists) {
    return res.status(404).json({ success: false, message: 'Shop not found' });
  }
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  const allowed = ['bwPerPage', 'colorPerPage', 'spiralBinding', 'stapling', 'doubleSidedDiscount'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = Number(req.body[field]);
  });
  updates.shopId = req.params.id;
  updates.updatedAt = new Date().toISOString();

  await db.collection('pricing').doc(req.params.id).set(updates, { merge: true });
  res.json({ success: true, message: 'Pricing updated', data: updates });
});

/**
 * PATCH /api/shops/:id/toggle
 * Toggle shop open/closed.
 */
const toggleShopStatus = asyncHandler(async (req, res) => {
  const db = getDb();
  const shopRef = db.collection('shops').doc(req.params.id);
  const shopDoc = await shopRef.get();

  if (!shopDoc.exists) return res.status(404).json({ success: false, message: 'Shop not found' });
  if (shopDoc.data().ownerId !== req.user.uid) {
    return res.status(403).json({ success: false, message: 'Not your shop' });
  }

  const newStatus = !shopDoc.data().isOpen;
  await shopRef.update({ isOpen: newStatus, updatedAt: new Date().toISOString() });
  res.json({ success: true, data: { isOpen: newStatus } });
});

/**
 * POST /api/shops/:id/reviews
 * Customer submits a review.
 */
const addReview = asyncHandler(async (req, res) => {
  const db = getDb();
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
  }

  const reviewRef = db.collection('reviews').doc();
  const review = {
    id: reviewRef.id,
    shopId: req.params.id,
    customerId: req.user.uid,
    customerName: req.user.displayName || 'Anonymous',
    rating: Number(rating),
    comment: comment || '',
    createdAt: new Date().toISOString(),
  };

  await reviewRef.set(review);

  // Update shop average rating
  const shopRef = db.collection('shops').doc(req.params.id);
  const shopDoc = await shopRef.get();
  if (shopDoc.exists) {
    const { rating: currentRating, totalReviews } = shopDoc.data();
    const newTotal = (totalReviews || 0) + 1;
    const newRating = ((currentRating || 0) * (totalReviews || 0) + Number(rating)) / newTotal;
    await shopRef.update({ rating: Math.round(newRating * 10) / 10, totalReviews: newTotal });
  }

  res.status(201).json({ success: true, data: review });
});

module.exports = { listShops, getShop, createShop, updateShop, updatePricing, toggleShopStatus, addReview };
