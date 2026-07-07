/**
 * Feature-flag seed data. Each flag is upserted on `key` so adding a new
 * flag won't override its current `enabled` state in production —
 * intentional, since prod toggles via the admin UI rather than through code.
 */
import { PrismaClient } from '@prisma/client';

interface FeatureFlagSeed {
  key: string;
  label: string;
  category: string;
  enabled: boolean;
}

// Enabled features: learn (incl. walkthroughs), design (no flag — always on),
// templates, gallery, career_paths, interview (Interview Prep + Mock Interview),
// and the Learn/Design sub-feature enhancers. The standalone leaderboard stays
// disabled for now (Learn keeps its own gamification leaderboard; the interview
// page hides its leaderboard buttons behind this flag).
// Everything else is disabled here so fresh environments launch focused. On the
// live DB, `interview` was disabled by migration 20260602000000 and re-enabled by
// 20260707120000_enable_interview_flag; ongoing toggles happen via the admin
// Feature Flags UI (the upsert below never overwrites `enabled` on existing rows).
const FEATURE_FLAGS: FeatureFlagSeed[] = [
  { key: 'learn', label: 'Learning Module', category: 'modules', enabled: true },
  { key: 'interview', label: 'Interview Mode', category: 'modules', enabled: true },
  { key: 'gallery', label: 'Public Gallery', category: 'modules', enabled: true },
  { key: 'teams', label: 'Team Collaboration', category: 'modules', enabled: false },
  { key: 'analyze', label: 'Architecture Analysis', category: 'modules', enabled: false },
  { key: 'cicd', label: 'CI/CD Integration', category: 'modules', enabled: false },
  { key: 'analytics', label: 'Analytics Features', category: 'modules', enabled: false },
  { key: 'career_paths', label: 'Career Paths', category: 'features', enabled: true },
  { key: 'leaderboard', label: 'Leaderboard', category: 'features', enabled: false },
  { key: 'referrals', label: 'Referral System', category: 'features', enabled: false },
  { key: 'templates', label: 'Template Gallery', category: 'features', enabled: true },
  { key: 'whiteboard', label: 'Team Whiteboard', category: 'features', enabled: false },
  { key: 'daily_challenges', label: 'Daily Challenges', category: 'features', enabled: true },
  { key: 'certificates', label: 'Certificate Generation', category: 'features', enabled: true },
  { key: 'voice_input', label: 'Voice Input (Speech-to-Text)', category: 'features', enabled: true },
  { key: 'voice_listen', label: 'Voice Listen (Text-to-Speech)', category: 'features', enabled: true },
  // Payments are disabled while we migrate off Lemon Squeezy to a new payout
  // provider (unreceived payouts, Apr–Jun 2026). Re-enable from the admin
  // Feature Flags UI once a trusted provider is wired up.
  { key: 'subscription', label: 'Payments & Subscriptions', category: 'features', enabled: false },
  // Per-provider payment toggles. A provider is usable only when BOTH the
  // master `subscription` flag above AND its own flag here are enabled. All
  // seeded off; flip from the admin Feature Flags UI once credentials are wired.
  { key: 'payment_lemonsqueezy', label: 'Lemon Squeezy Payments', category: 'payments', enabled: false },
  { key: 'payment_stripe', label: 'Stripe Payments', category: 'payments', enabled: false },
  { key: 'payment_paddle', label: 'Paddle Payments', category: 'payments', enabled: false },
  { key: 'payment_paymob', label: 'Paymob Payments', category: 'payments', enabled: false },
  { key: 'enterprise_dashboard', label: 'Enterprise Dashboard', category: 'enterprise', enabled: false },
  { key: 'company_prep', label: 'Company-Specific Interview Prep', category: 'features', enabled: false },
  { key: 'candidate_screening', label: 'AI Candidate Screening', category: 'enterprise', enabled: false },
  { key: 'kpi_dashboard', label: 'Team KPI Dashboard', category: 'enterprise', enabled: false },
];

export async function seedFeatureFlags(prisma: PrismaClient): Promise<void> {
  for (const flag of FEATURE_FLAGS) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: {
        key: flag.key,
        label: flag.label,
        description: `Controls the ${flag.label.toLowerCase()} feature`,
        enabled: flag.enabled,
        category: flag.category,
      },
    });
  }
  console.log(`Seeded ${FEATURE_FLAGS.length} feature flags`);
}
