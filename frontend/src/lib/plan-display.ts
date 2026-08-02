import type { ChipTone } from '@/components/admin/primitives/StatusChip';

/**
 * New-model display helpers for the admin surfaces.
 *
 * The product runs on the "unlimited (fair use)" model: paid tiers are unlimited,
 * internal `credits` are a fuel gauge (never the product's currency), and access
 * can come from a real paid sub, a purchased "day pass", a referral reward, or an
 * internally-managed grant. These helpers turn raw subscription data into the
 * labels/chips the admin UI shows so every page speaks the same language.
 *
 * The grant-type prefixes mirror the source of truth in the backend
 * `subscription.service.ts` (DAYPASS_SUB_PREFIX / REFERRAL_SUB_PREFIX and the
 * admin-/manual-/ent_ managed prefixes). Keep the two in sync.
 */

export type PlanSlug = 'free' | 'pro' | 'pro-plus' | 'team' | 'enterprise';

/** Human plan label (e.g. `pro-plus` → `Pro+`). */
export const PLAN_LABELS: Record<string, string> = {
  free: 'Free',
  pro: 'Pro',
  'pro-plus': 'Pro+',
  team: 'Team',
  enterprise: 'Enterprise',
};

export function planLabel(planSlug?: string | null): string {
  if (!planSlug) return 'Free';
  return PLAN_LABELS[planSlug] ?? planSlug.replace('-', ' ');
}

/** Tone for a plan chip, matching the tier hierarchy. */
export function planTone(planSlug?: string | null): ChipTone {
  switch (planSlug) {
    case 'pro':
      return 'blue';
    case 'pro-plus':
      return 'purple';
    case 'team':
      return 'amber';
    case 'enterprise':
      return 'green';
    default:
      return 'neutral';
  }
}

/**
 * The access line under the tier: paid tiers are "Unlimited (fair use)"; free is
 * creditless by design. Inactive subs read as Free.
 */
export function planAccessLabel(
  planSlug?: string | null,
  status?: string | null,
): string {
  const isPaid = !!planSlug && planSlug !== 'free';
  const active = !status || status === 'ACTIVE';
  if (isPaid && active) return 'Unlimited (fair use)';
  return 'Free · creditless';
}

export type GrantType =
  | 'paid'
  | 'daypass'
  | 'referral'
  | 'admin'
  | 'manual'
  | 'enterprise';

/**
 * Classify how a subscription was granted, from its providerSubscriptionId.
 * Mirrors the backend prefix scheme (see module doc).
 */
export function grantTypeOf(providerSubscriptionId?: string | null): GrantType {
  const id = providerSubscriptionId ?? '';
  if (id.startsWith('daypass-')) return 'daypass';
  if (id.startsWith('referral-')) return 'referral';
  if (id.startsWith('admin-')) return 'admin';
  if (id.startsWith('manual-')) return 'manual';
  if (id.startsWith('ent_')) return 'enterprise';
  return 'paid';
}

const GRANT_META: Record<GrantType, { label: string; tone: ChipTone }> = {
  paid: { label: 'Paid', tone: 'green' },
  daypass: { label: 'Day pass', tone: 'blue' },
  referral: { label: 'Referral', tone: 'purple' },
  admin: { label: 'Admin grant', tone: 'neutral' },
  manual: { label: 'Manual', tone: 'neutral' },
  enterprise: { label: 'Enterprise', tone: 'amber' },
};

export function grantLabel(grant: GrantType): string {
  return GRANT_META[grant].label;
}

export function grantTone(grant: GrantType): ChipTone {
  return GRANT_META[grant].tone;
}

/**
 * True when a PAID user has burned their invisible monthly ceiling (credits ≤ 0)
 * and is being degraded to the cheapest model. Free users are never "degraded"
 * (they're creditless by design). Mirrors backend PlanLimitService.isDegraded.
 */
export function isPaidDegraded(
  planSlug?: string | null,
  status?: string | null,
  credits?: number | null,
): boolean {
  const isPaid = !!planSlug && planSlug !== 'free';
  const active = !status || status === 'ACTIVE';
  return isPaid && active && (credits ?? 0) <= 0;
}
