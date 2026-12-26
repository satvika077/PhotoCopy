import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { PageLoader } from '@components/PageLoader';

/**
 * Route guard component.
 * - While auth is loading: shows spinner.
 * - Not logged in: redirects to /login with `?redirect=` param.
 * - Wrong role: redirects to the correct dashboard.
 * - Correct role (or no role required): renders children.
 *
 * @param {'customer'|'shop_owner'|null} role  Required role (null = any authenticated user)
 */
export function RequireAuth({ children, role = null }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;

  if (!user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  // Profile not yet loaded — wait one more render cycle
  if (!profile) return <PageLoader message="Loading your profile…" />;

  // Role mismatch — redirect to their own dashboard
  if (role && profile.role !== role) {
    const fallback = profile.role === 'shop_owner' ? '/shop/dashboard' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default RequireAuth;
