export interface PlanConfig {
  slug: string;
  name: string;
  description: string;
  price: number;            // regular monthly price in cents (0 = free)
  offerPrice?: number;      // limited-time launch offer price in cents
  annualPrice?: number;     // annual price in cents (2 months free)
  credits: number;          // monthly credit allocation
  creditsPerSeat?: number;  // per-seat allocation (Team plan only)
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
    generateTopics: boolean;  // AI topic generation
    careerPaths: boolean;     // career path creation
  };
  stripePriceEnvKey: string;
  stripeAnnualPriceEnvKey?: string;
}

export interface TopUpConfig {
  slug: string;
  name: string;
  price: number; // in cents
  credits: number;
  stripePriceEnvKey: string;
}

export const PLANS: PlanConfig[] = [
  {
    slug: 'free',
    name: 'Free',
    description: 'Get started with system design',
    price: 0,
    credits: 50_000,
    features: [
      '50K credits',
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
      generateTopics: false,
      careerPaths: false,
    },
    stripePriceEnvKey: '',
  },
  {
    slug: 'pro',
    name: 'Pro',
    description: 'For serious engineers and interview prep',
    price: 2900,
    offerPrice: 1500,
    annualPrice: 29000,
    credits: 1_430_000,
    features: [
      '1.4M credits/month',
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
      generateTopics: false,
      careerPaths: false,
    },
    stripePriceEnvKey: 'STRIPE_PRO_PRICE_ID',
    stripeAnnualPriceEnvKey: 'STRIPE_PRO_ANNUAL_PRICE_ID',
  },
  {
    slug: 'pro-plus',
    name: 'Pro+',
    description: 'Maximum individual power',
    price: 4900,
    offerPrice: 2500,
    annualPrice: 49000,
    credits: 2_420_000,
    features: [
      '2.4M credits/month',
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
      generateTopics: true,
      careerPaths: true,
    },
    stripePriceEnvKey: 'STRIPE_PRO_PLUS_PRICE_ID',
    stripeAnnualPriceEnvKey: 'STRIPE_PRO_PLUS_ANNUAL_PRICE_ID',
  },
  {
    slug: 'team',
    name: 'Team',
    description: 'Collaborate with your engineering team',
    price: 14900,
    offerPrice: 11000,
    annualPrice: 149000,
    credits: 7_360_000,
    creditsPerSeat: 1_470_000,
    features: [
      '~1.47M credits per seat/month',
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
      generateTopics: true,
      careerPaths: true,
    },
    stripePriceEnvKey: 'STRIPE_TEAM_PRICE_ID',
    stripeAnnualPriceEnvKey: 'STRIPE_TEAM_ANNUAL_PRICE_ID',
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    description: 'Custom enterprise plan — manually provisioned',
    price: 0,
    credits: 0,
    features: [
      'Custom seat count',
      'Custom credits per seat',
      'Everything in Team',
      'Dedicated support',
      'Custom contract & billing',
    ],
    limits: {
      designs: -1,
      analyses: -1,
      interviewsPerMonth: -1,
      learnTopics: true,
      iacExport: true,
      teamSeats: 999,
      cicdIntegration: true,
      sharedWorkspace: true,
      adrLog: true,
      priorityAi: true,
      generateTopics: true,
      careerPaths: true,
    },
    stripePriceEnvKey: '',
  },
];

export const TOP_UPS: TopUpConfig[] = [
  {
    slug: 'topup-small',
    name: 'Small Top-Up',
    price: 499,
    credits: 250_000,
    stripePriceEnvKey: 'STRIPE_TOPUP_SMALL_PRICE_ID',
  },
  {
    slug: 'topup-medium',
    name: 'Medium Top-Up',
    price: 999,
    credits: 500_000,
    stripePriceEnvKey: 'STRIPE_TOPUP_MEDIUM_PRICE_ID',
  },
  {
    slug: 'topup-large',
    name: 'Large Top-Up',
    price: 1999,
    credits: 1_000_000,
    stripePriceEnvKey: 'STRIPE_TOPUP_LARGE_PRICE_ID',
  },
];

export function getPlanBySlug(slug: string): PlanConfig | undefined {
  return PLANS.find((p) => p.slug === slug);
}

export function getPlanByPriceId(priceId: string, getEnv: (key: string) => string | undefined): PlanConfig | undefined {
  return PLANS.find((p) => {
    if (p.stripePriceEnvKey && getEnv(p.stripePriceEnvKey) === priceId) return true;
    if (p.stripeAnnualPriceEnvKey && getEnv(p.stripeAnnualPriceEnvKey) === priceId) return true;
    return false;
  });
}

export function getTopUpByPriceId(priceId: string, getEnv: (key: string) => string | undefined): TopUpConfig | undefined {
  return TOP_UPS.find((t) => getEnv(t.stripePriceEnvKey) === priceId);
}
