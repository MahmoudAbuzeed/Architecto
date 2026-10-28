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
  // Live since 20260812000000_enable_referrals_flag (growth channel).
  { key: 'referrals', label: 'Referral System', category: 'features', enabled: true },
  // Founder check-in emails to dormant users (src/lifecycle). OFF by default:
  // preview the copy from Admin → Users first, then flip it in Feature Flags.
  { key: 'lifecycle_checkins', label: 'Founder Check-in Emails', category: 'features', enabled: false },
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
  { key: 'payment_apple', label: 'Apple In-App Purchases (RevenueCat)', category: 'payments', enabled: false },
  // Client-side visibility flag for the MOBILE app only — the backend never
  // reads it. Gates whether the app shows its "Upgrade on the web" CTA, so web
  // checkout can be live for web users while the app stays purchase-free during
  // Apple review (and can be re-hidden for any later re-review). The app treats
  // it fail-closed and only shows the CTA when BOTH `subscription` and this are
  // on. Kept OFF here so it never turns itself on via a re-seed.
  { key: 'payment_web_mobile', label: 'Mobile Upgrade CTA (web checkout)', category: 'payments', enabled: false },
  { key: 'enterprise_dashboard', label: 'Enterprise Dashboard', category: 'enterprise', enabled: false },
  { key: 'company_prep', label: 'Company-Specific Interview Prep', category: 'features', enabled: false },
  { key: 'candidate_screening', label: 'AI Candidate Screening', category: 'enterprise', enabled: false },
  { key: 'kpi_dashboard', label: 'Team KPI Dashboard', category: 'enterprise', enabled: false },
  // Anti-abuse controls. These use isEnabled() (unknown/missing → ON), so leaving
  // a row absent fails safe toward protection; toggle OFF from the admin UI to
  // disable a check without a redeploy. `signup_captcha` starts OFF until the
  // Turnstile keys are wired.
  { key: 'signup_block_disposable', label: 'Block Disposable Emails at Signup', category: 'anti_abuse', enabled: true },
  { key: 'signup_ip_velocity', label: 'Signup IP Velocity Limit', category: 'anti_abuse', enabled: true },
  { key: 'signup_captcha', label: 'Signup CAPTCHA (Cloudflare Turnstile)', category: 'anti_abuse', enabled: false },
  // Proof-of-work: activates once SIGNUP_POW_HMAC_SECRET is set. Seeded ON so
  // enabling it in prod is just adding the env secret (no third-party signup).
  { key: 'signup_pow', label: 'Signup Proof-of-Work (anti-bot, self-hosted)', category: 'anti_abuse', enabled: true },
  { key: 'referral_require_verification', label: 'Referral: Grant Only After Email Verified', category: 'anti_abuse', enabled: true },
  { key: 'referral_block_shared_identity', label: 'Referral: Block Self-Referral (Shared IP/Email)', category: 'anti_abuse', enabled: true },
  // Learn chat abuse controls. Keep free users on the lesson (no free general
  // chatbot) and stop a finished/certified session from being milked for more
  // free AI turns. Both use isEnabled() (missing → ON) so they fail safe toward
  // protection; toggle OFF from the admin UI to disable without a redeploy.
  { key: 'learn_topic_relevance_guard', label: 'Learn: Off-Topic Message Guard', category: 'anti_abuse', enabled: true },
  { key: 'learn_post_certificate_lock', label: 'Learn: Lock Completed Sessions', category: 'anti_abuse', enabled: true },
  // AI provider controls. Both use isEnabled() (missing → ON) so a fresh env
  // never accidentally kills AI. Toggle from the admin Feature Flags UI:
  //  - `ai_enabled` OFF  → full outage mode (every AI feature returns the honest
  //    "temporarily unavailable" experience) for ALL users. Use when Anthropic
  //    is dry/erroring and you want to get ahead of the raw errors.
  //  - `free_ai_live` OFF → pause FREE live-AI only (free users fall back to
  //    cached content + a conserve notice) while PAID keeps working — the
  //    "protect paid first" lever when the balance is running low.
  { key: 'ai_enabled', label: 'AI Provider (master kill-switch)', category: 'ai', enabled: true },
  { key: 'free_ai_live', label: 'Free-Tier Live AI (conserve lever)', category: 'ai', enabled: true },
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
