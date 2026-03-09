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
];
