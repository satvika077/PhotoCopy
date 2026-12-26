const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();

const {
  listShops, getShop, createShop, updateShop,
  updatePricing, toggleShopStatus, addReview,
} = require('../controllers/shop.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

// Public routes
router.get('/', listShops);
router.get('/:id', getShop);

// Protected routes
router.post(
  '/',
  verifyToken,
  requireRole('shop_owner'),
  [
    body('name').notEmpty().withMessage('Shop name is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),
  ],
  validate,
  createShop
);

router.put('/:id', verifyToken, requireRole('shop_owner'), updateShop);
router.put('/:id/pricing', verifyToken, requireRole('shop_owner'), updatePricing);
router.patch('/:id/toggle', verifyToken, requireRole('shop_owner'), toggleShopStatus);

router.post(
  '/:id/reviews',
  verifyToken,
  requireRole('customer'),
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5')],
  validate,
  addReview
);

module.exports = router;
