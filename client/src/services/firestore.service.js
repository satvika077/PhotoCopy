/**
 * Firestore service — all direct Firestore reads/writes used by the client.
 * Real-time listeners (onSnapshot) live in hooks; one-shot reads live here.
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ── Users ────────────────────────────────────────────────────────────────────

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ── Shops ────────────────────────────────────────────────────────────────────

export async function getAllShops(filters = {}) {
  const q = collection(db, 'shops');
  const constraints = [];

  // Only add where clauses — no orderBy here.
  // orderBy('rating') combined with where() needs a composite index that may
  // not be built yet, and even alone it returns nothing when the collection is
  // empty. We sort client-side after fetching.
  if (filters.city)                     constraints.push(where('city',   '==', filters.city));
  if (filters.isOpen !== undefined)     constraints.push(where('isOpen', '==', filters.isOpen));
  if (filters.limit)                    constraints.push(limit(filters.limit));

  const snap = await getDocs(constraints.length ? query(q, ...constraints) : q);
  const shops = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  // Sort by rating descending, client-side — no index required
  return shops.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
}

export async function getShopById(shopId) {
  const snap = await getDoc(doc(db, 'shops', shopId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getShopPricing(shopId) {
  const snap = await getDoc(doc(db, 'pricing', shopId));
  return snap.exists() ? snap.data() : null;
}

/** Real-time listener for a single shop document. */
export function listenToShop(shopId, callback) {
  return onSnapshot(doc(db, 'shops', shopId), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

// ── Orders ───────────────────────────────────────────────────────────────────

export async function getOrderById(orderId) {
  const snap = await getDoc(doc(db, 'orders', orderId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Real-time listener for a single order (used on tracking page). */
export function listenToOrder(orderId, callback) {
  return onSnapshot(
    doc(db, 'orders', orderId),
    (snap) => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    (err) => {
      console.warn('[Firestore] listenToOrder error:', err.code, err.message);
      callback(null);
    }
  );
}

/** Real-time listener for all orders belonging to a customer. */
export function listenToCustomerOrders(customerId, callback) {
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      // failed-precondition = index still building; return empty list and let
      // the component retry naturally once the index is ready (next page load).
      if (err.code === 'failed-precondition') {
        console.warn('[Firestore] listenToCustomerOrders: index still building, returning empty list.');
        callback([]);
      } else {
        console.warn('[Firestore] listenToCustomerOrders error:', err.code, err.message);
        callback([]);
      }
    }
  );
}

/** Real-time listener for all orders belonging to a shop. */
export function listenToShopOrders(shopId, callback, statusFilter = null) {
  const constraints = [
    where('shopId', '==', shopId),
    orderBy('createdAt', 'desc'),
    limit(100),
  ];
  if (statusFilter) constraints.push(where('status', '==', statusFilter));

  const q = query(collection(db, 'orders'), ...constraints);
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      if (err.code === 'failed-precondition') {
        console.warn('[Firestore] listenToShopOrders: index still building, returning empty list.');
        callback([]);
      } else {
        console.warn('[Firestore] listenToShopOrders error:', err.code, err.message);
        callback([]);
      }
    }
  );
}

// ── Notifications ─────────────────────────────────────────────────────────────

/** Real-time listener for a user's notifications. */
export function listenToNotifications(userId, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      if (err.code === 'failed-precondition') {
        console.warn('[Firestore] listenToNotifications: index still building, returning empty list.');
        callback([]);
      } else {
        console.warn('[Firestore] listenToNotifications error:', err.code, err.message);
        callback([]);
      }
    }
  );
}

export async function markNotificationRead(notifId) {
  await updateDoc(doc(db, 'notifications', notifId), { read: true });
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export async function getShopReviews(shopId, count = 10) {
  const q = query(
    collection(db, 'reviews'),
    where('shopId', '==', shopId),
    orderBy('createdAt', 'desc'),
    limit(count)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
