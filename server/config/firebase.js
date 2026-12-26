const admin = require('firebase-admin');
const logger = require('../utils/logger');

let db, auth, storage;

function initFirebase() {
  if (admin.apps.length > 0) return;

  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });

    db = admin.firestore();
    auth = admin.auth();
    storage = admin.storage();

    logger.info('Firebase Admin SDK initialized successfully');
  } catch (error) {
    logger.error('Firebase Admin SDK initialization failed:', error.message);
    throw error;
  }
}

initFirebase();

const getDb = () => {
  if (!db) throw new Error('Firestore not initialized');
  return db;
};
const getAuth = () => {
  if (!auth) throw new Error('Firebase Auth not initialized');
  return auth;
};
const getStorage = () => {
  if (!storage) throw new Error('Firebase Storage not initialized');
  return storage;
};

module.exports = { admin, getDb, getAuth, getStorage };
