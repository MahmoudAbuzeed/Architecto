export interface PlanConfig {
  slug: string;
  name: string;
  description: string;
  price: number; // in cents (0 = free)
  credits: number;
  features: string[];
  limits: {
    designs: number;       // -1 = unlimited
    analyses: number;      // -1 = unlimited
    interviewsPerMonth: number; // -1 = unlimited
    learnTopics: boolean;  // full curriculum access
    iacExport: boolean;
    teamSeats: number;     // 0 = no team features
    cicdIntegration: boolean;
    sharedWorkspace: boolean;
    adrLog: boolean;
    priorityAi: boolean;
  };
  variantEnvKey: string;
}

export interface TopUpConfig {
  slug: string;
  name: string;
  price: number; // in cents
  credits: number;
  variantEnvKey: string;
}

export const PLANS: PlanConfig[] = [
  {
    slug: 'free',
    name: 'Free',
    description: 'Get started with system design',
    price: 0,
    credits: 50_000,
    features: [
      '3 design sessions',
      '1 architecture analysis',
      'Basic learning (assessment only)',
      'Community gallery access',
    ],
    limits: {
      designs: 3,
      analyses: 1,
      interviewsPerMonth: 0,
      learnTopics: false,
      iacExport: false,
      teamSeats: 0,
      cicdIntegration: false,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: false,
    },
    variantEnvKey: '', // Free tier — no payment
  },
  {
    slug: 'pro',
    name: 'Pro',
    description: 'For serious engineers and interview prep',
    price: 2900,
    credits: 2_000_000,
    features: [
      'Unlimited design sessions',
      'Unlimited architecture analyses',
      'Full learning curriculum',
      'Interview prep (5 mocks/month)',
      'All IaC export formats',
      'Design scoring & versioning',
      'Priority email support',
    ],
    limits: {
      designs: -1,
      analyses: -1,
      interviewsPerMonth: 5,
      learnTopics: true,
      iacExport: true,
      teamSeats: 0,
      cicdIntegration: false,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: false,
    },
    variantEnvKey: 'LEMONSQUEEZY_PRO_VARIANT_ID',
  },
  {
    slug: 'pro-plus',
    name: 'Pro+',
    description: 'Maximum individual power',
    price: 4900,
    credits: 5_000_000,
    features: [
      'Everything in Pro',
      'Unlimited interview prep',
      'Priority AI (Opus for all modes)',
      'CI/CD integration (1 repo)',
      'Architecture intelligence benchmarks',
      'Priority support',
    ],
    limits: {
      designs: -1,
      analyses: -1,
      interviewsPerMonth: -1,
      learnTopics: true,
      iacExport: true,
      teamSeats: 0,
      cicdIntegration: true,
      sharedWorkspace: false,
      adrLog: false,
      priorityAi: true,
    },
    variantEnvKey: 'LEMONSQUEEZY_PRO_PLUS_VARIANT_ID',
  },
  {
    slug: 'team',
    name: 'Team',
    description: 'Collaborate with your engineering team',
    price: 14900,
    credits: 10_000_000,
    features: [
      'Everything in Pro+',
      '5 team seats included',
      'Shared design workspace',
      'Comment threads on designs',
      'Architecture Decision Log (ADR)',
      'CI/CD integration (unlimited repos)',
      'Architecture intelligence & benchmarks',
      'Dedicated support',
    ],
    limits: {
      designs: -1,
      analyses: -1,
      interviewsPerMonth: -1,
      learnTopics: true,
      iacExport: true,
      teamSeats: 5,
      cicdIntegration: true,
      sharedWorkspace: true,
      adrLog: true,
      priorityAi: true,
    },
    variantEnvKey: 'LEMONSQUEEZY_TEAM_VARIANT_ID',
  },
];

export const TOP_UPS: TopUpConfig[] = [
  {
    slug: 'topup-small',
    name: 'Small Top-Up',
    price: 499,
    credits: 150_000,
    variantEnvKey: 'LEMONSQUEEZY_TOPUP_SMALL_VARIANT_ID',
  },
  {
    slug: 'topup-medium',
    name: 'Medium Top-Up',
    price: 999,
    credits: 350_000,
    variantEnvKey: 'LEMONSQUEEZY_TOPUP_MEDIUM_VARIANT_ID',
  },
  {
    slug: 'topup-large',
    name: 'Large Top-Up',
    price: 1999,
    credits: 800_000,
    variantEnvKey: 'LEMONSQUEEZY_TOPUP_LARGE_VARIANT_ID',
  },
];

export function getPlanBySlug(slug: string): PlanConfig | undefined {
  return PLANS.find((p) => p.slug === slug);
}

export function getPlanByVariantId(variantId: string, getEnv: (key: string) => string | undefined): PlanConfig | undefined {
  return PLANS.find((p) => getEnv(p.variantEnvKey) === variantId);
}

export function getTopUpByVariantId(variantId: string, getEnv: (key: string) => string | undefined): TopUpConfig | undefined {
  return TOP_UPS.find((t) => getEnv(t.variantEnvKey) === variantId);
}
