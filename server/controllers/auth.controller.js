const { getAuth, getDb } = require('../config/firebase');
const { asyncHandler } = require('../middleware/error.middleware');
const logger = require('../utils/logger');

/**
 * POST /api/auth/register
 * Creates a Firestore user profile after Firebase client-side registration.
 * Expects: { uid, email, displayName, role: 'customer' | 'shop_owner' }
 */
const registerUser = asyncHandler(async (req, res) => {
  const { uid, email, displayName, role, phone } = req.body;

  if (!uid || !email || !role) {
    return res.status(400).json({ success: false, message: 'uid, email, and role are required' });
  }
  if (!['customer', 'shop_owner'].includes(role)) {
    return res.status(400).json({ success: false, message: 'role must be customer or shop_owner' });
  }

  const db = getDb();
  const userRef = db.collection('users').doc(uid);
  const existing = await userRef.get();

  if (existing.exists) {
    return res.status(409).json({ success: false, message: 'User profile already exists' });
  }

  const userProfile = {
    uid,
    email,
    displayName: displayName || '',
    role,
    phone: phone || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isActive: true,
    photoURL: '',
    totalOrders: 0,
    totalSpent: 0,
  };

  await userRef.set(userProfile);

  // If shop owner, create a placeholder shop document
  if (role === 'shop_owner') {
    const shopRef = db.collection('shops').doc();
    const shopId = shopRef.id;
    await shopRef.set({
      id: shopId,
      ownerId: uid,
      name: `${displayName || 'New'}'s Print Shop`,
      description: '',
      address: '',
      city: '',
      pincode: '',
      lat: null,
      lng: null,
      phone: phone || '',
      email,
      isOpen: false,
      rating: 0,
      totalReviews: 0,
      totalOrders: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      operatingHours: {
        monday: { open: '09:00', close: '18:00', closed: false },
        tuesday: { open: '09:00', close: '18:00', closed: false },
        wednesday: { open: '09:00', close: '18:00', closed: false },
        thursday: { open: '09:00', close: '18:00', closed: false },
        friday: { open: '09:00', close: '18:00', closed: false },
        saturday: { open: '09:00', close: '14:00', closed: false },
        sunday: { open: '09:00', close: '12:00', closed: true },
      },
    });

    // Create default pricing doc
    await db.collection('pricing').doc(shopId).set({
      shopId,
      bwPerPage: 1.0,
      colorPerPage: 5.0,
      spiralBinding: 30.0,
      stapling: 5.0,
      doubleSidedDiscount: 0.1,
      updatedAt: new Date().toISOString(),
    });

    // Update user with shopId
    await userRef.update({ shopId });
  }

  logger.info(`User registered: ${uid} as ${role}`);
  res.status(201).json({ success: true, message: 'User profile created', data: userProfile });
});

/**
 * POST /api/auth/verify-token
 * Verifies a Firebase ID token and returns the user profile.
 */
const verifyToken = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    return res.status(400).json({ success: false, message: 'idToken is required' });
  }

  const decoded = await getAuth().verifyIdToken(idToken);
  const userDoc = await getDb().collection('users').doc(decoded.uid).get();

  if (!userDoc.exists) {
    return res.status(404).json({ success: false, message: 'User profile not found. Please register.' });
  }

  res.json({ success: true, data: userDoc.data() });
});

/**
 * GET /api/auth/profile
 * Returns the authenticated user's profile (uses verifyToken middleware).
 */
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

/**
 * PUT /api/auth/profile
 * Updates editable profile fields.
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { displayName, phone, photoURL } = req.body;
  const updates = {};
  if (displayName !== undefined) updates.displayName = displayName;
  if (phone !== undefined) updates.phone = phone;
  if (photoURL !== undefined) updates.photoURL = photoURL;
  updates.updatedAt = new Date().toISOString();

  await getDb().collection('users').doc(req.user.uid).update(updates);
  res.json({ success: true, message: 'Profile updated', data: updates });
});

module.exports = { registerUser, verifyToken, getProfile, updateProfile };
