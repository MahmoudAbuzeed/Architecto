import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { getUserTier } from '@/hooks/useSubscription';

/**
 * Checks if user has enterprise access. This can happen three ways:
 * 1. User is an admin (full app access)
 * 2. User signed up with accountType === 'ENTERPRISE' (owner)
 * 3. User was invited to an enterprise team and got planSlug === 'enterprise'
 *
 * Delegates to getUserTier so enterprise access follows the exact same rules as
 * every other tier check — including the cancelled/past-due grace period, so a
 * user who turns off auto-renew keeps enterprise access until their period ends.
 */
function isEnterpriseUser(user: Parameters<typeof getUserTier>[0]): boolean {
  return getUserTier(user) === 'enterprise';
}

export function EnterpriseRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);

  if (!isEnterpriseUser(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// eslint-disable-next-line react-refresh/only-export-components
export { isEnterpriseUser };
