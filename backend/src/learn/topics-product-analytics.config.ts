import type { TopicConfig } from './topics.config';

export const PRODUCT_ANALYTICS_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'pa-fundamentals',
    title: 'Product Analytics Fundamentals',
    description:
      'Understand how product analytics works — events, properties, users, and the analytics mental model.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish product analytics from business intelligence and web analytics',
      'Understand the event-property-user data model',
      'Explain the difference between sessions, users, and events',
      'Identify the key questions product analytics answers: who, what, when, where, why',
      'Choose between Mixpanel, Amplitude, PostHog, and GA4 for your use case',
    ],
  },
  {
    slug: 'pa-event-tracking',
    title: 'Event Tracking Design',
    description:
      'Design a tracking plan that captures meaningful user behavior without creating analytics debt.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a tracking plan with events, properties, and user traits',
      'Define naming conventions for events and properties',
      'Identify the events that answer your most critical product questions',
      'Implement event tracking using Segment, Mixpanel SDKs, or PostHog',
      'Audit and clean up a messy tracking implementation',
    ],
  },
  {
    slug: 'pa-funnels',
    title: 'Funnel Analysis',
    description:
      'Build and analyze conversion funnels to identify where users drop off and why.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define a conversion funnel for a key user flow',
      'Build a funnel in Mixpanel or Amplitude and interpret drop-off rates',
      'Segment funnels by user properties: device, acquisition channel, cohort',
      'Identify the biggest conversion bottleneck in a funnel',
      'Apply the HEART framework: Task Success dimension to funnel analysis',
    ],
  },
  {
    slug: 'pa-retention-basics',
    title: 'Retention Analysis',
    description:
      'Measure and understand user retention — the foundation of sustainable product growth.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why retention is the foundation of product growth (DAU/MAU ratio)',
      'Build a retention curve and interpret the retention N-day metric',
      'Distinguish Day-1, Day-7, and Day-30 retention benchmarks by category',
      'Identify the activities that correlate with retained vs churned users',
      'Calculate user retention using SQL with a cohort model',
    ],
  },
  {
    slug: 'pa-sql-for-product',
    title: 'SQL for Product Analytics',
    description:
      'Write SQL queries to answer product questions directly from your data warehouse.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write SELECT queries with WHERE, GROUP BY, ORDER BY, and LIMIT',
      'Use aggregate functions: COUNT, SUM, AVG, MIN, MAX',
      'Join tables to combine user data with event data',
      'Write subqueries and CTEs for complex product questions',
      'Build a cohort retention matrix using SQL window functions',
    ],
  },
  {
    slug: 'pa-dashboards',
    title: 'Product Dashboards & Metrics Trees',
    description:
      'Build product dashboards that keep the team focused on the right metrics at the right level of detail.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define the North Star Metric and its supporting input metrics',
      'Build a metrics tree that connects inputs to the North Star',
      'Design a product dashboard in Mixpanel, Amplitude, or Looker',
      'Distinguish leading from lagging indicators in a product dashboard',
      'Avoid vanity metrics: ensure every dashboard metric drives decisions',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'pa-ab-testing',
    title: 'A/B Testing & Experimentation',
    description:
      'Design, run, and analyze A/B tests to make data-driven product decisions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Formulate a testable hypothesis before running an experiment',
      'Calculate sample size and test duration using a power calculator',
      'Implement an A/B test using LaunchDarkly, Optimizely, or GrowthBook',
      'Interpret test results: p-value, confidence interval, and practical significance',
      'Avoid common A/B testing errors: peeking, multiple comparisons, novelty effect',
    ],
  },
  {
    slug: 'pa-cohort-analysis',
    title: 'Cohort Analysis',
    description:
      'Segment users by acquisition date or behavior to understand how different groups experience your product over time.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build a time-based cohort retention table',
      'Build a behavioral cohort: users who completed a key action',
      'Identify the product change that improved retention for a specific cohort',
      'Use cohort analysis to find the "aha moment" that predicts retention',
      'Present cohort data to stakeholders without overwhelming them with numbers',
    ],
  },
  {
    slug: 'pa-segmentation',
    title: 'User Segmentation',
    description:
      'Segment your user base to personalize the product experience and focus improvement efforts on the right users.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Segment users by demographics, behavior, and lifecycle stage',
      'Apply RFM segmentation: Recency, Frequency, Monetary value',
      'Identify power users, at-risk users, and dormant users from behavioral data',
      'Use segments to personalize onboarding, in-app messaging, and feature access',
      'Build a persona-to-segment mapping from research and analytics data',
    ],
  },
  {
    slug: 'pa-attribution',
    title: 'Attribution Modeling',
    description:
      'Understand which acquisition channels and touchpoints drive conversions and long-term retention.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain first-touch, last-touch, and multi-touch attribution models',
      'Apply UTM parameter tracking for campaign attribution',
      'Distinguish marketing attribution from product analytics attribution',
      'Implement attribution in Mixpanel or Amplitude with channel properties',
      'Identify attribution model bias and when each model is most appropriate',
    ],
  },
  {
    slug: 'pa-feature-adoption',
    title: 'Feature Adoption & Discovery Analysis',
    description:
      "Measure whether users are discovering and adopting new features — and diagnose why they're not.",
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define feature adoption metrics: breadth, depth, and frequency of use',
      'Build a feature adoption funnel from discovery to habitual use',
      "Identify the discoverability gap: features users don't know exist",
      'Measure feature stickiness: DAU/MAU for a specific feature',
      'Use adoption data to prioritize improvements vs deprecations',
    ],
  },
  {
    slug: 'pa-churn-analysis',
    title: 'Churn Analysis & Prediction',
    description:
      'Understand why users churn, predict who is at risk, and design interventions to reduce churn.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate monthly churn rate and lifetime value (LTV)',
      'Conduct exit interviews and analyze churn survey data',
      'Build a churn risk score using behavioral signals',
      'Design an at-risk user intervention: in-app messaging, success outreach',
      'Apply survival analysis to understand time-to-churn patterns',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'pa-experimentation-at-scale',
    title: 'Experimentation Platform & Culture',
    description:
      'Build an experimentation culture and platform that enables teams to run hundreds of experiments per year.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design an experimentation platform with assignment, tracking, and analysis layers',
      'Apply multi-armed bandit algorithms for faster experimentation',
      'Manage the false discovery rate when running many concurrent experiments',
      'Build a culture of experimentation: hypothesis logging, result sharing, failure tolerance',
      'Implement guardrail metrics to prevent experiments from causing harm',
    ],
  },
  {
    slug: 'pa-causal-inference',
    title: 'Causal Inference in Product Analytics',
    description:
      'Go beyond correlation — apply causal methods to understand what actually drives product outcomes.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why correlation is not causation with product examples',
      'Apply difference-in-differences analysis for natural experiments',
      'Use regression discontinuity design for threshold-based interventions',
      'Apply instrumental variables to isolate causal effects',
      'Design a holdout group study to measure the long-term impact of a feature',
    ],
  },
  {
    slug: 'pa-predictive-analytics',
    title: 'Predictive Analytics & ML for Product',
    description:
      'Use machine learning models to predict user behavior and personalize the product experience.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a churn prediction model using logistic regression',
      'Apply propensity scoring to target interventions to the right users',
      'Use recommendation algorithms to personalize content or feature discovery',
      'Evaluate ML model quality: precision, recall, AUC-ROC for product use cases',
      'Integrate ML predictions into product workflows: in-app triggers, segmentation',
    ],
  },
  {
    slug: 'pa-data-warehouse',
    title: 'Data Warehouse & Analytics Infrastructure for PMs',
    description:
      'Understand the modern data stack — how data flows from product to warehouse to dashboards.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the modern data stack: collection → warehouse → transform → visualize',
      'Understand how Segment, Snowflake/BigQuery, dbt, and Looker connect',
      'Write dbt models that clean and transform raw product events into analytics tables',
      'Work with data engineers to define analytics data requirements',
      'Debug data quality issues: missing events, double counting, schema drift',
    ],
  },
];
