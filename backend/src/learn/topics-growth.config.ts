import type { TopicConfig } from './topics.config';

export const GROWTH_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'growth-fundamentals',
    title: 'Growth Product Management Fundamentals',
    description:
      'Understand the growth PM role, growth mindset, and how growth differs from traditional product management.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish the growth PM role from core PM and marketing',
      'Explain the growth mindset: test, learn, iterate at high velocity',
      'Understand the product-led growth (PLG) model vs sales-led growth',
      'Identify the three levers of growth: acquisition, retention, monetization',
      'Map the growth team structure: growth PM, data, engineering, design, marketing',
    ],
  },
  {
    slug: 'growth-aarrr',
    title: 'AARRR: Pirate Metrics Framework',
    description:
      'Apply the AARRR framework (Acquisition, Activation, Retention, Referral, Revenue) to diagnose and improve your growth funnel.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define each AARRR stage and its key metrics for your product',
      'Identify which AARRR stage is your current growth bottleneck',
      'Map your product funnel to AARRR stages with corresponding events',
      'Calculate conversion rates between AARRR stages',
      'Prioritize growth initiatives by AARRR stage impact',
    ],
  },
  {
    slug: 'growth-activation',
    title: 'User Activation & Aha Moment',
    description:
      'Design the activation experience that gets users to their "aha moment" — the point where they first experience core product value.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define activation: the first experience of core product value',
      "Identify your product's aha moment through retention correlation analysis",
      'Map the activation funnel from signup to aha moment',
      'Reduce time-to-value: remove friction, add guidance, personalize onboarding',
      'Measure activation rate and set a baseline improvement target',
    ],
  },
  {
    slug: 'growth-north-star',
    title: 'North Star Metric & Growth Accounting',
    description:
      'Define a North Star Metric that reflects sustainable product growth, and use growth accounting to decompose its changes.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define a North Star Metric that captures the value delivered to users',
      'Apply growth accounting: New + Resurrected − Churned = Net Growth',
      'Distinguish DAU, WAU, MAU and choose the right time window for your product',
      'Avoid vanity metrics: ensure your NSM drives sustainable growth',
      'Set a growth model: identify inputs that drive the North Star Metric',
    ],
  },
  {
    slug: 'growth-viral-loops',
    title: 'Viral Loops & Referral Mechanics',
    description:
      'Design viral loops and referral programs that turn existing users into your best acquisition channel.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the viral coefficient (K-factor) and how to calculate it',
      'Distinguish inherent virality from incentivized referral programs',
      'Design a referral program: reward structure, mechanics, anti-fraud',
      'Map a viral loop: user action → invite → signup → action that triggers invite',
      'Measure referral program ROI vs paid acquisition CAC',
    ],
  },
  {
    slug: 'growth-onboarding',
    title: 'User Onboarding Design',
    description:
      'Design onboarding flows that minimize drop-off and maximize the number of users who experience core product value.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map the jobs-to-be-done that motivate new user signups',
      'Design a progressive onboarding flow that defers friction',
      'Apply the empty state principle: show value before asking for effort',
      'Personalize onboarding by user segment, role, or use case',
      'A/B test onboarding variants and measure impact on Day-7 retention',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'growth-experimentation',
    title: 'Growth Experimentation',
    description:
      'Run a high-velocity experimentation program — design, prioritize, and analyze growth experiments systematically.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build an experiment backlog using the ICE scoring framework: Impact, Confidence, Ease',
      'Design valid growth experiments: hypothesis, metric, sample size, duration',
      'Distinguish A/B tests, multivariate tests, and holdout experiments',
      'Analyze experiment results: statistical significance, practical significance, novelty effects',
      'Build a growth sprint cadence: ideate → build → ship → analyze → learn',
    ],
  },
  {
    slug: 'growth-retention-mechanics',
    title: 'Retention Mechanics & Habit Formation',
    description:
      'Design product features and engagement loops that build user habits and drive long-term retention.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the Hook Model: Trigger → Action → Variable Reward → Investment',
      'Identify the habit zone: frequency and perceived utility for your product',
      'Design engagement loops: notifications, streaks, progress, social proof',
      'Distinguish healthy engagement from dark patterns',
      'Measure retention by behavioral cohort: users who completed the habit action',
    ],
  },
  {
    slug: 'growth-monetization',
    title: 'Monetization Strategy & Pricing',
    description:
      'Design and optimize monetization models that align product value with revenue capture.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map the monetization models: subscription, usage-based, freemium, marketplace, advertising',
      'Apply value-based pricing: charge based on value delivered, not cost',
      'Design a freemium model: free tier limits that create upgrade motivation',
      'Optimize pricing tiers using conjoint analysis and willingness-to-pay surveys',
      'Calculate LTV:CAC ratio and use it to guide growth investment decisions',
    ],
  },
  {
    slug: 'growth-plg',
    title: 'Product-Led Growth (PLG)',
    description:
      'Build a product-led growth engine where the product itself drives acquisition, conversion, and expansion.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain PLG: how the product is the primary driver of customer acquisition and expansion',
      'Design a PLG flywheel: free users → power users → paid → advocates → new users',
      'Apply the free trial vs freemium decision framework',
      'Identify PLG-critical metrics: time-to-value, activation rate, PQL (Product Qualified Lead)',
      'Build a PLG motion alongside a sales-assist model for enterprise segments',
    ],
  },
  {
    slug: 'growth-acquisition',
    title: 'Acquisition Channel Strategy',
    description:
      'Build a diversified acquisition strategy across paid, organic, viral, and partner channels.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map acquisition channels: SEO, SEM, social, content, partnerships, communities',
      'Calculate channel-level CAC and payback period',
      'Apply the 19 traction channels framework to identify underutilized channels',
      'Build content-led acquisition: SEO + thought leadership strategy',
      'Design a channel diversification roadmap: reduce reliance on any single channel',
    ],
  },
  {
    slug: 'growth-expansion-revenue',
    title: 'Expansion Revenue & Upsell',
    description:
      'Design expansion revenue motions that grow revenue from existing customers through upsell, cross-sell, and seat expansion.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define expansion revenue: upsell, cross-sell, seat expansion, and add-ons',
      'Identify expansion triggers: feature usage, seat utilization, plan limits hit',
      'Design in-product upsell flows: contextual upgrade prompts at value moments',
      'Calculate Net Revenue Retention (NRR) and Dollar-Based Net Retention (DBNR)',
      'Build an expansion playbook for the sales/CS team using product signals',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'growth-growth-model',
    title: 'Building a Growth Model',
    description:
      'Build a quantitative growth model that links inputs (acquisition, activation, retention) to business outcomes (ARR, DAU).',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a bottom-up growth model in a spreadsheet: inputs → engagement → revenue',
      'Identify the 2-3 key levers that have the most leverage on the North Star Metric',
      'Model the compounding effect of retention improvements vs acquisition improvements',
      'Use the growth model to prioritize the roadmap and set quarterly targets',
      'Stress-test the model: what happens if one lever underperforms by 20%?',
    ],
  },
  {
    slug: 'growth-network-effects',
    title: 'Network Effects',
    description:
      'Design and scale network effects — the mechanism that makes your product more valuable as more people use it.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish direct, indirect, data, and marketplace network effects',
      'Identify which type of network effect your product has (if any)',
      'Overcome the cold start problem: seeding strategies for marketplace and social products',
      'Measure network effect strength: how much does each new user improve the product?',
      'Defend against multi-homing and network effect erosion',
    ],
  },
  {
    slug: 'growth-international',
    title: 'International Growth & Localization',
    description:
      'Expand your product to new international markets — from market selection to localization to channel strategy.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the PESTEL framework to evaluate international market opportunities',
      'Prioritize international markets by TAM, competition, and strategic fit',
      'Build a localization strategy: language, currency, payments, compliance',
      'Adapt the growth playbook for each market: PLG may not work everywhere',
      'Build a local growth team or partner model for market entry',
    ],
  },
  {
    slug: 'growth-team-structure',
    title: 'Growth Team Design & Culture',
    description:
      'Design and lead a high-performing growth team — structure, incentives, culture, and ways of working.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Choose the right growth team model: centralized, embedded, or hybrid',
      'Define growth team success: experiments run, learnings documented, metrics moved',
      'Hire for a growth team: the T-shaped generalist growth PM profile',
      'Build a learning culture: celebrate failed experiments as learning velocity',
      'Manage the growth team–core product team interface and prioritization conflicts',
    ],
  },
];
