const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const { registerUser, verifyToken, getProfile, updateProfile } = require('../controllers/auth.controller');
const { verifyToken: authMiddleware } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth requests. Please slow down.' },
});

router.post(
  '/register',
  authLimiter,
  [
    body('uid').notEmpty().withMessage('uid is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('role').isIn(['customer', 'shop_owner']).withMessage('role must be customer or shop_owner'),
  ],
  validate,
  registerUser
);

router.post('/verify-token', authLimiter, verifyToken);

router.get('/profile', authMiddleware, getProfile);
router.put(
  '/profile',
  authMiddleware,
  [
    body('displayName').optional().isLength({ min: 2, max: 80 }),
    body('phone').optional().isMobilePhone(),
  ],
  validate,
  updateProfile
);

module.exports = router;
