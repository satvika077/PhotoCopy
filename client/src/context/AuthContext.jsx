import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthChange, logoutUser, getIdToken, consumeRedirectResult } from '@services/auth.service';
import { getUserProfile } from '@services/firestore.service';

const AuthContext = createContext(null);

// How long to wait between retries when the profile doc doesn't exist yet.
// This covers the window between Firebase Auth creating the user and the
// client-side Firestore write landing (usually < 500 ms).
const RETRY_DELAY_MS = 600;
const MAX_RETRIES    = 5;

/**
 * Fetches the user profile, retrying up to MAX_RETRIES times if the doc
 * doesn't exist yet. Returns null after exhausting retries.
 */
async function fetchProfileWithRetry(uid) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const profile = await getUserProfile(uid);
      if (profile) return profile;
    } catch (err) {
      // permission-denied means the doc doesn't exist yet (rules can't
      // evaluate resource.data on a missing document). Retry.
      const isPermissionDenied =
        err?.code === 'permission-denied' ||
        err?.message?.includes('Missing or insufficient permissions');

      if (!isPermissionDenied) throw err; // real error — don't retry
    }

    if (attempt < MAX_RETRIES - 1) {
      await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
    }
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Consume any pending Google redirect result first (no-op for email auth).
    consumeRedirectResult().catch((err) => {
      console.error('[Auth] Failed to consume redirect result:', err.message);
    });

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        const userProfile = await fetchProfileWithRetry(firebaseUser.uid);
        setProfile(userProfile);

        if (!userProfile) {
          // Profile still missing after retries — log so it's visible in dev.
          console.warn(
            '[Auth] User profile not found after retries. ' +
            'The backend may not be running or the Firestore write failed.'
          );
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const userProfile = await fetchProfileWithRetry(user.uid);
    setProfile(userProfile);
  }, [user]);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
  }, []);

  const value = {
    user,
    profile,
    loading,
    role:        profile?.role        ?? null,
    isCustomer:  profile?.role        === 'customer',
    isShopOwner: profile?.role        === 'shop_owner',
    shopId:      profile?.shopId      ?? null,
    refreshProfile,
    logout,
    getIdToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
}

export default AuthContext;
