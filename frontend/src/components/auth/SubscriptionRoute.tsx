import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

/**
 * Subscription tier hierarchy (each includes all lower tiers):
 *   free < pro < pro-plus < team < enterprise
 */
const TIER_ORDER: Record<string, number> = {
  free: 0,
  pro: 1,
  'pro-plus': 2,
  team: 3,
  enterprise: 4,
};

function getUserTier(user: { subscription?: { planSlug: string; status: string } | null; accountType?: string; isAdmin?: boolean } | null): string {
  if (!user) return 'free';
  // Admins get full access to every tier
  if (user.isAdmin) return 'enterprise';
  // Enterprise account type gets highest tier
  if (user.accountType === 'ENTERPRISE') return 'enterprise';
  // Active subscription tier
  if (user.subscription?.status === 'ACTIVE' && user.subscription.planSlug) {
    return user.subscription.planSlug;
  }
  return 'free';
}

interface SubscriptionRouteProps {
  /** Minimum plan required to access this route */
  minPlan: 'pro' | 'pro-plus' | 'team' | 'enterprise';
  children: React.ReactNode;
  /** Where to redirect if tier is insufficient (default: /pricing) */
  redirectTo?: string;
}

export function SubscriptionRoute({ minPlan, children, redirectTo = '/pricing' }: SubscriptionRouteProps) {
  const user = useAuthStore((s) => s.user);
  if (user?.isAdmin) return <>{children}</>;
  const userTier = getUserTier(user);
  const userLevel = TIER_ORDER[userTier] ?? 0;
  const requiredLevel = TIER_ORDER[minPlan] ?? 0;

  if (userLevel < requiredLevel) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
