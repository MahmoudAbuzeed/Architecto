export interface PlanConfig {
  slug: string;
  name: string;
  description: string;
  price: number; // in cents
  credits: number;
  features: string[];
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
    slug: 'starter',
    name: 'Starter',
    description: 'Great for individual projects',
    price: 1499,
    credits: 500_000,
    features: [
      '500,000 credits/month',
      '~2-3 full architecture sessions',
      'All export formats',
      'Design scoring',
      'Email support',
    ],
    variantEnvKey: 'LEMONSQUEEZY_STARTER_VARIANT_ID',
  },
  {
    slug: 'pro',
    name: 'Pro',
    description: 'For power users and teams',
    price: 3999,
    credits: 2_000_000,
    features: [
      '2,000,000 credits/month',
      '~10-12 full architecture sessions',
      'All export formats',
      'Design scoring',
      'Priority support',
    ],
    variantEnvKey: 'LEMONSQUEEZY_PRO_VARIANT_ID',
  },
  {
    slug: 'team',
    name: 'Team',
    description: 'For organizations with heavy usage',
    price: 9999,
    credits: 5_000_000,
    features: [
      '5,000,000 credits/month',
      '~25-35 full architecture sessions',
      'All export formats',
      'Design scoring',
      'Dedicated support',
    ],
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
