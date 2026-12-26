const logger = require('../utils/logger');

/**
 * Creates a notification document in Firestore for a given user.
 * @param {FirebaseFirestore.Firestore} db
 * @param {string} userId - Target user UID
 * @param {object} payload - Notification data
 */
async function sendOrderNotification(db, userId, payload) {
  try {
    const notifRef = db.collection('notifications').doc();
    await notifRef.set({
      id: notifRef.id,
      userId,
      type: payload.type || 'general',
      orderId: payload.orderId || null,
      orderRef: payload.orderRef || null,
      status: payload.status || null,
      message: payload.message || '',
      read: false,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    // Notifications are non-critical — log but don't throw
    logger.error(`Failed to send notification to ${userId}: ${error.message}`);
  }
}

/**
 * Marks a notification as read.
 */
async function markNotificationRead(db, notificationId) {
  try {
    await db.collection('notifications').doc(notificationId).update({ read: true });
  } catch (error) {
    logger.error(`Failed to mark notification ${notificationId} as read: ${error.message}`);
  }
}

module.exports = { sendOrderNotification, markNotificationRead };
