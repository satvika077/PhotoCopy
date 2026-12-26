/**
 * auth.service.js
 *
 * Firebase Auth helpers with:
 *  - Client-side Firestore profile write on signup (eliminates the race
 *    condition where onAuthStateChanged fires before the backend has written
 *    the user doc).
 *  - COOP-safe popup → redirect fallback for Google sign-in.
 *  - Idempotent ensureProfile so the backend can also write without conflicts.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import { apiPost } from './api.service';

// ── Internal helpers ──────────────────────────────────────────────────────────

/**
 * Writes the user profile document directly to Firestore from the client.
 * This runs synchronously inside the signup flow so the doc exists BEFORE
 * onAuthStateChanged triggers the profile fetch in AuthContext.
 *
 * The backend (Admin SDK) also writes this doc on /api/auth/register.
 * setDoc with merge:false is idempotent when called twice for the same uid
 * because we only call it for brand-new users.
 */
async function writeProfileToFirestore(user, role, phone = '') {
  const userRef = doc(db, 'users', user.uid);

  // Don't overwrite if a profile already exists (e.g. Google re-auth)
  const existing = await getDoc(userRef);
  if (existing.exists()) return;

  await setDoc(userRef, {
    uid:         user.uid,
    email:       user.email,
    displayName: user.displayName || '',
    role,
    phone:       phone || '',
    photoURL:    user.photoURL || '',
    isActive:    true,
    totalOrders: 0,
    totalSpent:  0,
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  });
}

/**
 * Tells the backend to create/sync the Firestore profile (Admin SDK write).
 * This runs in the background — the client-side write above already guarantees
 * the doc exists, so a failure here is non-blocking.
 */
async function syncProfileToBackend(user, role, phone = '') {
  try {
    const idToken = await user.getIdToken();
    await apiPost(
      '/auth/register',
      { uid: user.uid, email: user.email, displayName: user.displayName || '', role, phone },
      idToken
    );
  } catch (err) {
    // 409 = doc already exists on the backend — fine
    if (err?.status === 409) return;
    // Backend not running (dev without server) — non-fatal, client write is enough
    console.warn('[Auth] Backend profile sync failed (non-fatal):', err.message);
  }
}

/**
 * Returns true when the error looks like a COOP browser policy block
 * rather than a genuine user-initiated cancellation.
 */
function isCOOPError(err) {
  return (
    err?.code === 'auth/popup-blocked' ||
    (err?.code === 'auth/popup-closed-by-user' &&
      err?.message?.toLowerCase().includes('cross-origin'))
  );
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Register a new user with email + password.
 *
 * Order of operations:
 *  1. Firebase Auth creates the account → onAuthStateChanged will fire.
 *  2. updateProfile sets displayName on the Auth object.
 *  3. writeProfileToFirestore writes the doc SYNCHRONOUSLY so it exists
 *     by the time AuthContext's onAuthStateChanged callback runs.
 *  4. syncProfileToBackend runs in the background — not awaited by callers.
 *
 * @param {{ email, password, displayName, role, phone }} params
 * @returns {import('firebase/auth').User}
 */
export async function registerWithEmail({ email, password, displayName, role, phone }) {
  // createUserWithEmailAndPassword returns a 400 / auth/operation-not-allowed
  // when "Email/Password" sign-in is not enabled in the Firebase Console.
  // We catch it here and surface a clear message instead of hanging.
  let user;
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    user = credential.user;
  } catch (err) {
    if (err?.code === 'auth/operation-not-allowed') {
      throw new Error(
        'Email/Password sign-in is not enabled. ' +
        'Go to Firebase Console → Authentication → Sign-in method and enable it.'
      );
    }
    throw err;
  }

  // Set displayName on the Auth profile object first so it's available
  // inside writeProfileToFirestore as user.displayName.
  await updateProfile(user, { displayName });

  // Write Firestore doc synchronously — this is the critical step that
  // prevents the "permission-denied on missing doc" race condition.
  await writeProfileToFirestore(user, role, phone);

  // Sync to backend in background — caller doesn't need to wait.
  syncProfileToBackend(user, role, phone);

  return user;
}

/**
 * Sign in with email + password.
 *
 * @param {string} email
 * @param {string} password
 * @returns {import('firebase/auth').User}
 */
export async function loginWithEmail(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

/**
 * Google sign-in — tries popup first, auto-falls back to redirect if the
 * browser blocks the popup or severs the opener link via COOP policy.
 *
 * @param {'customer'|'shop_owner'} role  Used only for first-time sign-ups.
 * @returns {import('firebase/auth').User | null}
 *   Returns the User on popup success.
 *   Returns null when falling back to redirect (browser navigates away;
 *   result is picked up by consumeRedirectResult on next page load).
 */
export async function loginWithGoogle(role = 'customer') {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    const { user } = credential;
    const isNew = credential._tokenResponse?.isNewUser;

    if (isNew) {
      // Write the profile doc BEFORE returning so that by the time
      // AuthContext's onAuthStateChanged callback runs its own profile fetch
      // (which fires synchronously after signInWithPopup resolves), the doc
      // already exists. We can't prevent onAuthStateChanged from firing, but
      // the AuthContext retry loop handles the remaining ~0 ms window.
      await writeProfileToFirestore(user, role, user.phoneNumber || '');
      syncProfileToBackend(user, role, user.phoneNumber || '');
    } else {
      // Returning user — ensure profile exists in case they registered
      // on a different device or the doc was lost.
      const existing = await getDoc(doc(db, 'users', user.uid));
      if (!existing.exists()) {
        await writeProfileToFirestore(user, role, user.phoneNumber || '');
        syncProfileToBackend(user, role, user.phoneNumber || '');
      }
    }

    return user;
  } catch (err) {
    // Genuine user cancellation — let the caller handle it
    if (err?.code === 'auth/popup-closed-by-user' && !isCOOPError(err)) {
      throw err;
    }

    // COOP block or popup blocker → redirect flow
    if (isCOOPError(err) || err?.code === 'auth/popup-blocked') {
      sessionStorage.setItem('qp_google_role', role);
      await signInWithRedirect(auth, googleProvider);
      return null; // browser navigates away here
    }

    throw err;
  }
}

/**
 * Called once on app boot inside AuthContext.
 * Picks up the credential left by signInWithRedirect after the browser returns.
 *
 * @returns {import('firebase/auth').UserCredential | null}
 */
export async function consumeRedirectResult() {
  try {
    const result = await getRedirectResult(auth);
    if (!result) return null;

    const { user } = result;
    const role = sessionStorage.getItem('qp_google_role') || 'customer';
    sessionStorage.removeItem('qp_google_role');

    if (result._tokenResponse?.isNewUser) {
      await writeProfileToFirestore(user, role, user.phoneNumber || '');
      syncProfileToBackend(user, role, user.phoneNumber || '');
    }

    return result;
  } catch (err) {
    if (err?.code === 'auth/no-current-user') return null;
    throw err;
  }
}

/**
 * Sign out the current user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Send a password-reset email.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Returns a fresh Firebase ID token for the currently signed-in user.
 * Throws if no user is authenticated.
 */
export async function getIdToken(forceRefresh = false) {
  const user = auth.currentUser;
  if (!user) throw new Error('No user signed in');
  return user.getIdToken(forceRefresh);
}

/**
 * Subscribe to auth state changes.
 *
 * @param {(user: import('firebase/auth').User | null) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}
