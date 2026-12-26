const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const { createPaymentOrder, verifyPayment, handlePaymentFailure } = require('../controllers/payment.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const paymentLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many payment requests' },
});

router.use(verifyToken);
router.use(paymentLimiter);

router.post(
  '/create-order',
  requireRole('customer'),
  [body('orderId').notEmpty().withMessage('orderId is required')],
  validate,
  createPaymentOrder
);

router.post(
  '/verify',
  requireRole('customer'),
  [
    body('orderId').notEmpty(),
    body('razorpayOrderId').notEmpty(),
    body('razorpayPaymentId').notEmpty(),
    body('razorpaySignature').notEmpty(),
  ],
  validate,
  verifyPayment
);

router.post('/failure', requireRole('customer'), handlePaymentFailure);

module.exports = router;
