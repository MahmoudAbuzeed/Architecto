import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

/**
 * Checks if user has enterprise access. This can happen three ways:
 * 1. User is an admin (full app access)
 * 2. User signed up with accountType === 'ENTERPRISE' (owner)
 * 3. User was invited to an enterprise team and got planSlug === 'enterprise'
 */
function isEnterpriseUser(user: { accountType?: string; subscription?: { planSlug: string; status: string } | null; isAdmin?: boolean } | null): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;
  if (user.accountType === 'ENTERPRISE') return true;
  if (user.subscription?.status === 'ACTIVE' && user.subscription.planSlug === 'enterprise') return true;
  return false;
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
