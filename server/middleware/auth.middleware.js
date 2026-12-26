const { getAuth, getDb } = require('../config/firebase');
const logger = require('../utils/logger');

/**
 * Verifies Firebase ID token from Authorization header.
 * Attaches decoded token + Firestore user profile to req.user.
 */
async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Missing or invalid authorization header' });
    }

    const idToken = authHeader.split('Bearer ')[1];
    const decodedToken = await getAuth().verifyIdToken(idToken);

    // Fetch user role from Firestore
    const userDoc = await getDb().collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    req.user = { ...decodedToken, ...userDoc.data(), uid: decodedToken.uid };
    next();
  } catch (error) {
    logger.warn(`Auth middleware error: ${error.message}`);
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({ success: false, message: 'Token expired. Please sign in again.' });
    }
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
}

/**
 * Role-based authorization middleware factory.
 * @param {...string} roles - Allowed roles
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
