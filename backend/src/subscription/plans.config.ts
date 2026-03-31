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
    interviewsPerMonth: number; // -1 = unlimited
    mockInterviewsPerMonth: number; // -1 = unlimited
    learnTopics: boolean;  // full curriculum access
    learnTracks: number;   // number of learning tracks accessible: 1 = primary only, -1 = all
    iacExport: boolean;
    teamSeats: number;     // 0 = no team features
    cicdIntegration: boolean;
    sharedWorkspace: boolean;
    adrLog: boolean;
    priorityAi: boolean;
    generateTopics: boolean;  // AI topic generation
    careerPaths: boolean;     // career path creation
    companyPrep: boolean;     // company-specific interview prep
    candidateScreening: boolean; // AI candidate screening (enterprise)
  };
  // Lemon Squeezy variant IDs — set via environment variables
  lsMonthlyVariantIdEnvKey?: string;
  lsAnnualVariantIdEnvKey?: string;
}

export interface TopUpConfig {
  slug: string;
  name: string;
  price: number; // in cents
  credits: number;
  // Lemon Squeezy variant ID — set via environment variable
  lsVariantIdEnvKey?: string;
}

export const PLANS: PlanConfig[] = [
  {
    slug: 'free',
    name: 'Free',
    description: 'Get started with system design',
    price: 0,
    credits: 100_000,
    features: [
      '100K credits',
      'All features unlocked',
      'All learning tracks',
      'Interview prep & mock interviews',
      'IaC export, career paths & more',
      'Community gallery access',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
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
    lsMonthlyVariantIdEnvKey: 'LS_PRO_MONTHLY_VARIANT_ID',
    lsAnnualVariantIdEnvKey: 'LS_PRO_ANNUAL_VARIANT_ID',
    features: [
      '1.4M credits/month',
      'All features unlocked',
      'All learning tracks',
      'Unlimited interview prep',
      'IaC export, career paths & more',
      'Priority email support',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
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
    lsMonthlyVariantIdEnvKey: 'LS_PROPLUS_MONTHLY_VARIANT_ID',
    lsAnnualVariantIdEnvKey: 'LS_PROPLUS_ANNUAL_VARIANT_ID',
    features: [
      '2.4M credits/month',
      'Everything in Pro',
      'Priority AI (Opus for design generation)',
      'CI/CD integration (1 repo)',
      'Architecture intelligence benchmarks',
      'Priority support',
    ],
    limits: {
      designs: -1,
      interviewsPerMonth: -1,
      mockInterviewsPerMonth: -1,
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
    lsMonthlyVariantIdEnvKey: 'LS_TEAM_MONTHLY_VARIANT_ID',
    lsAnnualVariantIdEnvKey: 'LS_TEAM_ANNUAL_VARIANT_ID',
    features: [
      '~1.47M credits per seat/month',
      'Everything in Pro+',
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
    },
  },
];

export const TOP_UPS: TopUpConfig[] = [
  {
    slug: 'topup-small',
    name: 'Small Top-Up',
    price: 499,
    credits: 250_000,
    lsVariantIdEnvKey: 'LS_TOPUP_SMALL_VARIANT_ID',
  },
  {
    slug: 'topup-medium',
    name: 'Medium Top-Up',
    price: 999,
    credits: 500_000,
    lsVariantIdEnvKey: 'LS_TOPUP_MEDIUM_VARIANT_ID',
  },
  {
    slug: 'topup-large',
    name: 'Large Top-Up',
    price: 1999,
    credits: 1_000_000,
    lsVariantIdEnvKey: 'LS_TOPUP_LARGE_VARIANT_ID',
  },
];

export function getPlanBySlug(slug: string): PlanConfig | undefined {
  return PLANS.find((p) => p.slug === slug);
}

/**
 * Look up a plan by its Lemon Squeezy variant ID.
 * Returns the plan and billing cycle, or undefined if no match.
 */
export function getPlanByVariantId(
  variantId: string,
  getEnv: (key: string) => string | undefined,
): { plan: PlanConfig; billing: 'monthly' | 'annual' } | undefined {
  for (const plan of PLANS) {
    if (plan.lsMonthlyVariantIdEnvKey) {
      const monthlyId = getEnv(plan.lsMonthlyVariantIdEnvKey);
      if (monthlyId && monthlyId === variantId) {
        return { plan, billing: 'monthly' };
      }
    }
    if (plan.lsAnnualVariantIdEnvKey) {
      const annualId = getEnv(plan.lsAnnualVariantIdEnvKey);
      if (annualId && annualId === variantId) {
        return { plan, billing: 'annual' };
      }
    }
  }
  return undefined;
}

export function getTopUpBySlug(slug: string): TopUpConfig | undefined {
  return TOP_UPS.find((t) => t.slug === slug);
}
