import { useAuthContext } from '@context/AuthContext';

/**
 * Convenience hook — re-exports everything from AuthContext.
 * Components import from here rather than directly from context.
 */
export function useAuth() {
  return useAuthContext();
}

export default useAuth;
