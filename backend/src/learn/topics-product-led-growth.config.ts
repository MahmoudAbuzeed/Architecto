import type { TopicConfig } from './topics.config';

export const PRODUCT_LED_GROWTH_TOPICS: TopicConfig[] = [
  {
    slug: 'plg-freemium-and-trials',
    title: 'Freemium Models & Free Trial Design',
    description:
      'Understand the foundational PLG acquisition models: freemium and free trials. Learn how to design free tiers that showcase product value, drive conversion to paid plans, and avoid the common trap of giving away too much or too little.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare freemium, free trial, and reverse trial models and identify which fits your product and market',
      'Design a freemium tier that delivers genuine value while creating natural upgrade triggers at usage limits',
      'Define conversion metrics (free-to-paid rate, time-to-convert) and set realistic benchmarks by industry',
      'Avoid common freemium anti-patterns like feature gating that frustrates users or free tiers that cannibalize revenue',
      'Analyze real-world PLG case studies (Slack, Dropbox, Figma) to extract transferable design principles',
    ],
  },
  {
    slug: 'plg-activation-and-onboarding',
    title: 'User Activation & Onboarding Optimization',
    description:
      'Master the critical early moments of the user journey. Learn how to define and measure activation milestones, design onboarding flows that reduce time-to-value, and use behavioral data to identify and remove adoption friction points.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define your product\'s "aha moment" by analyzing behavioral patterns that correlate with long-term retention',
      'Design an onboarding flow that guides new users to the activation milestone within the first session',
      'Implement progressive disclosure to avoid overwhelming users while still exposing powerful features over time',
      'Use cohort analysis and funnel metrics to identify the biggest drop-off points in the activation funnel',
      'Build automated nudges (in-app tooltips, email sequences, checklists) that re-engage users who stall before activation',
    ],
  },
  {
    slug: 'plg-virality-and-network-effects',
    title: 'Virality Loops & Network Effects',
    description:
      'Explore the growth engines that make PLG companies scale exponentially. Learn how to design viral loops, measure viral coefficients, build network effects into your product, and create compounding growth through user-driven acquisition and expansion.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Distinguish between organic virality (word-of-mouth), incentivized virality (referral programs), and product-embedded virality (collaboration invites)',
      'Calculate the viral coefficient (K-factor) and viral cycle time, and model their impact on growth trajectories',
      'Design viral loops that are native to the product experience rather than bolted-on referral programs',
      'Identify and cultivate network effects (direct, indirect, data, platform) that create defensible competitive moats',
      'Measure and optimize expansion revenue through seat-based growth, usage-based upsells, and cross-sell motions',
    ],
  },
  {
    slug: 'plg-self-serve-funnel',
    title: 'Self-Serve Funnel Design',
    description:
      'Learn how to build a frictionless self-serve acquisition and purchase funnel that lets users sign up, explore, and buy without ever talking to a salesperson. Understand how to optimize each step from landing page to checkout for maximum conversion.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map the end-to-end self-serve funnel from first visit to paid conversion and identify key drop-off points',
      'Design signup flows that minimize friction while capturing the data needed for personalization and segmentation',
      'Optimize the upgrade path with clear value communication, transparent pricing, and seamless checkout experiences',
      'Implement in-product upgrade prompts triggered by usage patterns and feature discovery moments',
    ],
  },
  {
    slug: 'plg-product-qualified-leads',
    title: 'Product-Qualified Leads (PQLs)',
    description:
      'Move beyond marketing-qualified leads to product-qualified leads that signal buying intent through in-product behavior. Learn how to define PQL criteria, build scoring models, and coordinate handoffs between product-led self-serve and sales-assisted motions.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define product-qualified lead criteria based on activation milestones, usage depth, and expansion signals',
      'Build a PQL scoring model that combines behavioral signals with firmographic data for accurate lead qualification',
      'Design the handoff process from self-serve to sales-assisted conversion without disrupting the user experience',
      'Measure PQL-to-customer conversion rates and continuously refine qualification criteria based on outcomes',
    ],
  },
  {
    slug: 'plg-retention-and-engagement',
    title: 'Retention & Engagement Loops',
    description:
      'Understand why retention is the foundation of PLG and learn how to design engagement loops that keep users coming back. Explore habit-forming product patterns, re-engagement strategies, and retention metrics that predict long-term growth.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Analyze retention curves (Day 1, Day 7, Day 30) and identify whether your product has a retention problem or an acquisition problem',
      'Design engagement loops using the Hook Model (trigger, action, variable reward, investment) to build user habits',
      'Implement re-engagement campaigns (email, push, in-app) that bring inactive users back at the right moment',
      'Segment users by engagement level and apply targeted interventions for at-risk, casual, and power users',
    ],
  },
  {
    slug: 'plg-usage-based-pricing',
    title: 'Usage-Based Pricing & Expansion Revenue',
    description:
      'Learn how to implement usage-based pricing models that align revenue with customer value and drive natural expansion. Understand metering strategies, pricing metrics, overage handling, and how usage-based pricing creates a built-in growth engine.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Select a pricing metric (API calls, seats, storage, compute) that scales with the value customers receive',
      'Design tiered usage-based pricing that is predictable for customers while capturing expansion revenue for you',
      'Implement metering and usage tracking infrastructure that provides real-time visibility to both customers and your team',
      'Manage overage scenarios with grace periods, auto-upgrades, or soft limits that preserve customer trust',
      'Forecast revenue under usage-based models using consumption patterns, cohort expansion rates, and seasonal trends',
    ],
  },
  {
    slug: 'plg-plg-metrics-dashboard',
    title: 'PLG Metrics & Growth Dashboards',
    description:
      'Build a comprehensive metrics framework for measuring PLG performance. Learn the key metrics across acquisition, activation, retention, revenue, and referral, and design dashboards that give your team real-time visibility into growth health.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define and track pirate metrics (AARRR) tailored to your PLG motion: acquisition, activation, retention, revenue, referral',
      'Build a PLG dashboard that surfaces leading indicators of growth and early warnings of churn',
      'Calculate and monitor natural rate of growth (NRG) as a holistic measure of product-led acquisition efficiency',
      'Set up cohort analysis views to track how activation, retention, and expansion evolve over time',
      'Use growth accounting (new, resurrected, retained, churned users) to decompose net growth into its component drivers',
    ],
  },
  {
    slug: 'plg-plg-sales-hybrid',
    title: 'PLG + Sales Hybrid Motions',
    description:
      'Learn how to combine product-led growth with sales-assisted motions to capture both self-serve users and enterprise customers. Understand when to layer in sales, how to avoid channel conflict, and how to build a flywheel where product and sales reinforce each other.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a hybrid go-to-market strategy that combines self-serve PLG with sales-assisted enterprise motions',
      'Define clear segmentation rules for which accounts stay self-serve and which receive sales engagement',
      'Build product-led sales workflows where sales reps use product usage data to prioritize outreach and personalize pitches',
      'Avoid channel conflict by aligning incentives so sales and self-serve motions complement rather than compete',
      'Measure the incremental lift of adding sales to a PLG motion using controlled rollout and attribution modeling',
    ],
  },
  {
    slug: 'plg-international-and-scaling',
    title: 'Scaling PLG Internationally',
    description:
      'Expand your product-led growth motion across international markets. Learn how to localize the self-serve experience, adapt pricing for different markets, handle payment methods and compliance, and maintain PLG efficiency at global scale.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Evaluate international market readiness by analyzing organic demand signals, language coverage, and competitive dynamics',
      'Localize the self-serve product experience including language, currency, date formats, and cultural UX patterns',
      'Implement market-specific pricing strategies using purchasing power parity and local competitive benchmarking',
      'Handle international payment methods, tax compliance, and data residency requirements for self-serve purchases',
      'Measure and optimize PLG metrics by market to identify which regions need localized growth strategies vs. global defaults',
    ],
  },
  {
    slug: 'plg-growth-experimentation',
    title: 'Growth Experimentation & A/B Testing',
    description:
      'Build a disciplined experimentation practice that turns growth into a repeatable process. Learn how to prioritize ideas, design statistically sound A/B tests, and avoid the false-positive traps that lead teams to ship changes that do not move the metric.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Prioritize a growth experiment backlog using the ICE or PIE scoring framework and tie each test to a single primary metric',
      'Design A/B tests with a pre-registered hypothesis, calculating required sample size and minimum detectable effect before launch',
      'Apply statistical significance and confidence intervals correctly, and recognize when a result is underpowered or driven by peeking',
      'Avoid common pitfalls including p-hacking, the multiple-comparisons problem, and stopping tests early on a favorable trend',
      'Judge when NOT to A/B test (low traffic, irreversible decisions, qualitative-only questions) and choose alternatives like painted-door or holdout tests',
    ],
  },
  {
    slug: 'plg-pricing-and-packaging',
    title: 'Pricing & Packaging Strategy',
    description:
      'Move beyond pricing mechanics to the strategic decisions of how to package and price a product-led offering. Learn how to choose a value metric, structure plan tiers, and price using customer research rather than guesswork or cost-plus heuristics.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 32,
    learningObjectives: [
      'Select a value metric that aligns price with perceived customer value and decouples it from your internal cost structure',
      'Structure good-better-best plan tiers using fencing and feature differentiation to steer users toward the target plan',
      'Run willingness-to-pay research using the Van Westendorp Price Sensitivity Meter and conjoint analysis to set defensible price points',
      'Apply behavioral pricing tactics (anchoring, decoy effect, charm pricing) while recognizing when they erode rather than build trust',
      'Decide when NOT to reprice (immature product-market fit, thin usage data) and sequence a price change with grandfathering and clear migration communication',
    ],
  },
];
