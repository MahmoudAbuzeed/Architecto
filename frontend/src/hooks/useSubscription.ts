import { useAuthStore } from '@/store/auth.store';

type SubUser = {
  subscription?: { planSlug: string; status: string } | null;
  accountType?: string;
  isAdmin?: boolean;
} | null;

/**
 * Resolve a user's effective subscription tier. Mirrors the hierarchy used by
 * SubscriptionRoute: admins and enterprise accounts get the top tier; an active
 * subscription resolves to its planSlug; everyone else is 'free'.
 */
export function getUserTier(user: SubUser): string {
  if (!user) return 'free';
  if (user.isAdmin) return 'enterprise';
  if (user.accountType === 'ENTERPRISE') return 'enterprise';
  if (user.subscription?.status === 'ACTIVE' && user.subscription.planSlug) {
    return user.subscription.planSlug;
  }
  return 'free';
}

/**
 * Tier hierarchy (each includes all lower tiers):
 *   free < pro < pro-plus < team < enterprise
 * Mirrors SubscriptionRoute's TIER_ORDER.
 */
export const TIER_RANK: Record<string, number> = {
  free: 0,
  pro: 1,
  'pro-plus': 2,
  team: 3,
  enterprise: 4,
};

/**
 * True when the user's effective tier is at least `minTier`. Use this for
 * plan-gated capabilities instead of hand-rolled planSlug string checks so
 * admins and enterprise accounts are handled consistently (via getUserTier).
 */
export function hasMinTier(user: SubUser, minTier: keyof typeof TIER_RANK): boolean {
  return (TIER_RANK[getUserTier(user)] ?? 0) >= (TIER_RANK[minTier] ?? 0);
}

/** True when the user is on the free plan (no paid/admin/enterprise access). */
export function useIsFreeUser(): boolean {
  const user = useAuthStore((s) => s.user);
  return getUserTier(user) === 'free';
}
