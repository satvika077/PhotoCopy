import { apiGet } from '@services/api.service';

/**
 * GET /api/analytics/shop/:shopId
 * Returns revenue and order analytics for a shop.
 *
 * @param {string} shopId
 * @returns {{ today, activeOrders, totalOrders, totalRevenue, last7Days, last30Days, printTypeBreakdown, shopRating, totalReviews }}
 */
export const getShopAnalytics = (shopId) =>
  apiGet(`/analytics/shop/${shopId}`);
