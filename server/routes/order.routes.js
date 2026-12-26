const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  createOrder, getOrder, getUserOrders,
  getShopOrders, updateOrderStatus, cancelOrder,
} = require('../controllers/order.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

// All order routes require authentication
router.use(verifyToken);

router.post(
  '/',
  requireRole('customer'),
  [
    body('shopId').notEmpty().withMessage('shopId is required'),
    body('fileUrl').isURL().withMessage('Valid fileUrl is required'),
    body('totalAmount').isFloat({ min: 0.5 }).withMessage('totalAmount must be a positive number'),
    body('printConfig').isObject().withMessage('printConfig must be an object'),
  ],
  validate,
  createOrder
);

router.get('/user/:uid', requireRole('customer'), getUserOrders);
router.get('/shop/:shopId', requireRole('shop_owner'), getShopOrders);
router.get('/:id', getOrder);

router.patch(
  '/:id/status',
  requireRole('shop_owner'),
  [body('status').notEmpty().withMessage('status is required')],
  validate,
  updateOrderStatus
);

router.delete('/:id/cancel', requireRole('customer'), cancelOrder);

module.exports = router;
