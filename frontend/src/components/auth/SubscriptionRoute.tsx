import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
// Single source of truth for tier resolution — must NOT be re-implemented here,
// or the route guard drifts from the ad/paywall gating (a cancelled-in-period
// subscriber would keep paid access to features but get bounced off paid routes).
import { getUserTier, TIER_RANK as TIER_ORDER } from '@/hooks/useSubscription';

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
