import type { PaymentProviderId } from './providers/payment-provider.interface';

/**
 * Per-provider price/product identifiers for a plan. The env keys hold the
 * provider-side ID (LS variant ID / Stripe price ID / Paddle price ID / Paymob
 * integration ref). `currency`/`*Amount` are only needed when a provider
 * charges in a non-USD currency (e.g. Paymob in EGP) so the frontend can show
 * the correct price; when omitted the plan's USD `price`/`annualPrice` apply.
 */
export interface ProviderPriceKeys {
  monthlyEnvKey?: string;
  annualEnvKey?: string;
  currency?: string; // ISO code; defaults to 'USD' when omitted
  monthlyAmount?: number; // minor units in `currency` (regular monthly price)
  // Discounted monthly price in minor units (mirrors the USD `offerPrice`). When
  // set, this is what the frontend shows AND what Paymob charges for monthly —
  // keeping display == charge. Annual has no offer.
  offerMonthlyAmount?: number;
  annualAmount?: number; // minor units in `currency` (display only)
}

export interface TopUpProviderKeys {
  oneTimeEnvKey?: string;
  currency?: string;
  amount?: number; // minor units in `currency` (display only)
}

export interface PlanConfig {
  slug: string;
  name: string;
  description: string;
  price: number; // regular monthly price in cents (0 = free)
  offerPrice?: number; // limited-time launch offer price in cents
  annualPrice?: number; // annual price in cents (2 months free)
  credits: number; // monthly credit allocation
  creditsPerSeat?: number; // per-seat allocation (Team plan only)
  features: string[];
  limits: {
    designs: number; // -1 = unlimited
    interviewsPerMonth: number; // -1 = unlimited
    mockInterviewsPerMonth: number; // -1 = unlimited
    // Monthly quota of TOP-TIER (Opus) design generations before falling back to
    // Sonnet (never blocked). Human-unit fair-use cap on the expensive model:
    // -1 = unlimited, 0 = none (design runs Sonnet). Only pro-plus/team have Opus.
    premiumGenerationsPerMonth: number;
    learnTopics: boolean; // full curriculum access
    learnTracks: number; // number of learning tracks accessible: 1 = primary only, -1 = all
    iacExport: boolean;
    teamSeats: number; // 0 = no team features
    cicdIntegration: boolean;
    sharedWorkspace: boolean;
    adrLog: boolean;
    priorityAi: boolean;
    generateTopics: boolean; // AI topic generation
    careerPaths: boolean; // career path creation
    companyPrep: boolean; // company-specific interview prep
    candidateScreening: boolean; // AI candidate screening (enterprise)
    voiceListen: boolean; // paid TTS "Listen" (Google Cloud TTS) — costs money, so paid-tier only
  };
  // Per-provider price/product IDs (env-var names), keyed by provider.
  providerKeys?: Partial<Record<PaymentProviderId, ProviderPriceKeys>>;
}

export interface TopUpConfig {
  slug: string;
  name: string;
  price: number; // in cents
  // A top-up is a "day pass": it grants this many days of full Pro access
  // (non-renewing), NOT a bundle of credits. Credits are internal-only under the
  // "unlimited (fair use)" model — see SubscriptionService.grantPurchasedProDays.
  days: number;
  // Per-provider one-time product IDs (env-var names), keyed by provider.
  providerKeys?: Partial<Record<PaymentProviderId, TopUpProviderKeys>>;
}

export const PLANS: PlanConfig[] = [
  {
    slug: 'free',
    name: 'Free',
    description: 'Get started with system design',
    price: 0,
    // Free is creditless (Learn is free; design is a one-off taste), so no monthly
    // allocation. Signups already grant 0; this keeps config honest.
    credits: 0,
    features: [
      'AI tutor across all learning tracks',
      'Interactive lessons, quizzes & coding challenges',
      'Learning calendar, streaks & spaced-repetition reviews',
      '1 free system design',
      'Community gallery access',
    ],
    limits: {
      designs: 1, // one free design "taste"; enforced via hasUsedFreeDesign()
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
      premiumGenerationsPerMonth: 0,
      learnTopics: true,
      learnTracks: -1,
      iacExport: true,
      teamSeats: 0,
      cicdIntegration: false,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: false,
      generateTopics: true,
      careerPaths: false,
      companyPrep: true,
      candidateScreening: false,
      voiceListen: false,
    },
  },
  {
    slug: 'pro',
    name: 'Pro',
    description: 'For serious engineers and interview prep',
    price: 2900,
    offerPrice: 1900,
    annualPrice: 29000,
    credits: 1_430_000,
    providerKeys: {
      LEMON_SQUEEZY: {
        monthlyEnvKey: 'LS_PRO_MONTHLY_VARIANT_ID',
        annualEnvKey: 'LS_PRO_ANNUAL_VARIANT_ID',
      },
      STRIPE: {
        monthlyEnvKey: 'STRIPE_PRO_MONTHLY_PRICE_ID',
        annualEnvKey: 'STRIPE_PRO_ANNUAL_PRICE_ID',
      },
      PADDLE: {
        monthlyEnvKey: 'PADDLE_PRO_MONTHLY_PRICE_ID',
        annualEnvKey: 'PADDLE_PRO_ANNUAL_PRICE_ID',
      },
      PAYMOB: {
        monthlyEnvKey: 'PAYMOB_PRO_INTEGRATION_ID',
        currency: 'EGP',
        monthlyAmount: 145000, // regular ≈ $29 at ~50 EGP/USD; tune to live FX
        offerMonthlyAmount: 95000, // launch offer ≈ $19 (mirrors USD offerPrice)
        annualAmount: 1450000,
      },
      // App Store product identifiers (RevenueCat sends product_id in webhooks).
      // The env values must equal the exact App Store Connect product ids; price
      // is set/displayed by StoreKit, so no amount fields are needed here.
      APPLE: {
        monthlyEnvKey: 'APPLE_PRO_MONTHLY_PRODUCT_ID',
        annualEnvKey: 'APPLE_PRO_ANNUAL_PRODUCT_ID',
      },
    },
    features: [
      'Everything in Free',
      'Unlimited system designs',
      'Full-power AI tutor (advanced model)',
      'Career Paths — guided role roadmaps',
      'Voice — AI reads aloud',
      'Priority email support',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
      premiumGenerationsPerMonth: 0,
      learnTopics: true,
      learnTracks: -1,
      iacExport: true,
      teamSeats: 0,
      cicdIntegration: false,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: false,
      generateTopics: true,
      careerPaths: true,
      companyPrep: true,
      candidateScreening: false,
      voiceListen: true,
    },
  },
  {
    slug: 'pro-plus',
    name: 'Pro+',
    description: 'Maximum individual power',
    price: 3900,
    offerPrice: 2900,
    annualPrice: 39000,
    credits: 2_420_000,
    providerKeys: {
      LEMON_SQUEEZY: {
        monthlyEnvKey: 'LS_PROPLUS_MONTHLY_VARIANT_ID',
        annualEnvKey: 'LS_PROPLUS_ANNUAL_VARIANT_ID',
      },
      STRIPE: {
        monthlyEnvKey: 'STRIPE_PROPLUS_MONTHLY_PRICE_ID',
        annualEnvKey: 'STRIPE_PROPLUS_ANNUAL_PRICE_ID',
      },
      PADDLE: {
        monthlyEnvKey: 'PADDLE_PROPLUS_MONTHLY_PRICE_ID',
        annualEnvKey: 'PADDLE_PROPLUS_ANNUAL_PRICE_ID',
      },
      PAYMOB: {
        monthlyEnvKey: 'PAYMOB_PROPLUS_INTEGRATION_ID',
        currency: 'EGP',
        monthlyAmount: 195000, // regular ≈ $39 at ~50 EGP/USD; tune to live FX
        offerMonthlyAmount: 145000, // launch offer ≈ $29 (mirrors USD offerPrice)
        annualAmount: 1950000,
      },
    },
    features: [
      'Everything in Pro',
      'Unlimited designs & interviews',
      'Top-tier AI — up to 50 premium design generations / month',
      'CI/CD integration',
      'Priority support',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
      premiumGenerationsPerMonth: 50,
      learnTopics: true,
      learnTracks: -1,
      iacExport: true,
      teamSeats: 0,
      cicdIntegration: true,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: true,
      generateTopics: true,
      careerPaths: true,
      companyPrep: true,
      candidateScreening: false,
      voiceListen: true,
    },
  },
  {
    slug: 'team',
    name: 'Team',
    description: 'Collaborate with your engineering team',
    price: 9900,
    offerPrice: 6900,
    annualPrice: 99000,
    credits: 7_360_000,
    creditsPerSeat: 1_470_000,
    providerKeys: {
      LEMON_SQUEEZY: {
        monthlyEnvKey: 'LS_TEAM_MONTHLY_VARIANT_ID',
        annualEnvKey: 'LS_TEAM_ANNUAL_VARIANT_ID',
      },
      STRIPE: {
        monthlyEnvKey: 'STRIPE_TEAM_MONTHLY_PRICE_ID',
        annualEnvKey: 'STRIPE_TEAM_ANNUAL_PRICE_ID',
      },
      PADDLE: {
        monthlyEnvKey: 'PADDLE_TEAM_MONTHLY_PRICE_ID',
        annualEnvKey: 'PADDLE_TEAM_ANNUAL_PRICE_ID',
      },
      PAYMOB: {
        monthlyEnvKey: 'PAYMOB_TEAM_INTEGRATION_ID',
        currency: 'EGP',
        monthlyAmount: 495000, // regular ≈ $99 at ~50 EGP/USD; tune to live FX
        offerMonthlyAmount: 345000, // launch offer ≈ $69 (mirrors USD offerPrice)
        annualAmount: 4950000,
      },
    },
    features: [
      'Everything in Pro+',
      'Unlimited top-tier AI design generations',
      '5 team seats included',
      'Shared design workspace',
      'Comment threads on designs',
      'Architecture Decision Log (ADR)',
      'CI/CD integration (unlimited repos)',
      'AI candidate screening',
      'Dedicated support',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
      premiumGenerationsPerMonth: -1,
      learnTopics: true,
      learnTracks: -1,
      iacExport: true,
      teamSeats: 5,
      cicdIntegration: true,
      sharedWorkspace: true,
      adrLog: true,
      priorityAi: true,
      generateTopics: true,
      careerPaths: true,
      companyPrep: true,
      candidateScreening: true,
      voiceListen: true,
    },
  },
];

export const TOP_UPS: TopUpConfig[] = [
  {
    slug: 'topup-small',
    name: '3-Day Pass',
    price: 499,
    days: 3,
    providerKeys: {
      LEMON_SQUEEZY: { oneTimeEnvKey: 'LS_TOPUP_SMALL_VARIANT_ID' },
      STRIPE: { oneTimeEnvKey: 'STRIPE_TOPUP_SMALL_PRICE_ID' },
      PADDLE: { oneTimeEnvKey: 'PADDLE_TOPUP_SMALL_PRICE_ID' },
      PAYMOB: {
        oneTimeEnvKey: 'PAYMOB_TOPUP_SMALL_INTEGRATION_ID',
        currency: 'EGP',
        amount: 25000,
      },
    },
  },
  {
    slug: 'topup-medium',
    name: '7-Day Pass',
    price: 999,
    days: 7,
    providerKeys: {
      LEMON_SQUEEZY: { oneTimeEnvKey: 'LS_TOPUP_MEDIUM_VARIANT_ID' },
      STRIPE: { oneTimeEnvKey: 'STRIPE_TOPUP_MEDIUM_PRICE_ID' },
      PADDLE: { oneTimeEnvKey: 'PADDLE_TOPUP_MEDIUM_PRICE_ID' },
      PAYMOB: {
        oneTimeEnvKey: 'PAYMOB_TOPUP_MEDIUM_INTEGRATION_ID',
        currency: 'EGP',
        amount: 50000,
      },
    },
  },
  {
    slug: 'topup-large',
    name: '14-Day Pass',
    price: 1999,
    days: 14,
    providerKeys: {
      LEMON_SQUEEZY: { oneTimeEnvKey: 'LS_TOPUP_LARGE_VARIANT_ID' },
      STRIPE: { oneTimeEnvKey: 'STRIPE_TOPUP_LARGE_PRICE_ID' },
      PADDLE: { oneTimeEnvKey: 'PADDLE_TOPUP_LARGE_PRICE_ID' },
      PAYMOB: {
        oneTimeEnvKey: 'PAYMOB_TOPUP_LARGE_INTEGRATION_ID',
        currency: 'EGP',
        amount: 100000,
      },
    },
  },
];

export function getPlanBySlug(slug: string): PlanConfig | undefined {
  return PLANS.find((p) => p.slug === slug);
}

/**
 * Resolve the env-var name holding a plan's provider-side price/product ID.
 */
export function getPlanPriceEnvKey(
  plan: PlanConfig,
  provider: PaymentProviderId,
  billing: 'monthly' | 'annual',
): string | undefined {
  const keys = plan.providerKeys?.[provider];
  if (!keys) return undefined;
  return billing === 'annual' ? keys.annualEnvKey : keys.monthlyEnvKey;
}

/**
 * Look up a plan by a provider-side price/product ID (resolved from env).
 * Returns the plan and billing cycle, or undefined if no match.
 */
export function getPlanByProviderPriceId(
  provider: PaymentProviderId,
  priceId: string,
  getEnv: (key: string) => string | undefined,
): { plan: PlanConfig; billing: 'monthly' | 'annual' } | undefined {
  for (const plan of PLANS) {
    const monthlyKey = getPlanPriceEnvKey(plan, provider, 'monthly');
    if (monthlyKey && getEnv(monthlyKey) === priceId) {
      return { plan, billing: 'monthly' };
    }
    const annualKey = getPlanPriceEnvKey(plan, provider, 'annual');
    if (annualKey && getEnv(annualKey) === priceId) {
      return { plan, billing: 'annual' };
    }
  }
  return undefined;
}

/**
 * Back-compat wrapper: look up a plan by its Lemon Squeezy variant ID.
 */
export function getPlanByVariantId(
  variantId: string,
  getEnv: (key: string) => string | undefined,
): { plan: PlanConfig; billing: 'monthly' | 'annual' } | undefined {
  return getPlanByProviderPriceId('LEMON_SQUEEZY', variantId, getEnv);
}

export function getTopUpBySlug(slug: string): TopUpConfig | undefined {
  return TOP_UPS.find((t) => t.slug === slug);
}
