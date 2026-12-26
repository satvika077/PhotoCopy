const express = require('express');
const router = express.Router();

const { getShopAnalytics } = require('../controllers/analytics.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

router.get('/shop/:shopId', verifyToken, requireRole('shop_owner'), getShopAnalytics);

module.exports = router;
