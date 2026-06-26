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

/** True when the user is on the free plan (no paid/admin/enterprise access). */
export function useIsFreeUser(): boolean {
  const user = useAuthStore((s) => s.user);
  return getUserTier(user) === 'free';
}
