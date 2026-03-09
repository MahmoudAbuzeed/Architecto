import type { TopicConfig } from './topics.config';

export const PRODUCT_STRATEGY_TOPICS: TopicConfig[] = [
  {
    slug: 'ps-vision-and-mission',
    title: 'Product Vision & Mission',
    description:
      'Learn how to craft a compelling product vision that inspires your team and a clear mission statement that guides daily decision-making. Understand the difference between vision and mission, and how they connect to company strategy.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish between product vision (aspirational future state) and mission (how you get there)',
      'Write a concise product vision statement using frameworks like Geoffrey Moore\'s elevator pitch template',
      'Align product vision with broader company objectives and OKRs',
      'Communicate product vision effectively to cross-functional stakeholders',
      'Evaluate and iterate on vision statements as market conditions evolve',
    ],
  },
  {
    slug: 'ps-competitive-analysis',
    title: 'Competitive Analysis & Positioning',
    description:
      'Master the techniques for analyzing your competitive landscape, identifying strategic positioning opportunities, and building defensible moats. Learn frameworks like Porter\'s Five Forces, SWOT analysis, and perceptual mapping to inform product strategy decisions.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Conduct a structured competitive analysis using Porter\'s Five Forces and SWOT frameworks',
      'Build a competitive feature matrix that highlights differentiation opportunities',
      'Create perceptual maps to visualize market positioning relative to competitors',
      'Identify and articulate sustainable competitive advantages and defensible moats',
      'Translate competitive insights into actionable product strategy recommendations',
    ],
  },
  {
    slug: 'ps-product-market-fit',
    title: 'Achieving & Measuring Product-Market Fit',
    description:
      'Explore the concept of product-market fit (PMF), how to measure it quantitatively, and strategies for reaching it. Study Sean Ellis\'s 40% test, retention curves, and cohort analysis to determine whether your product truly resonates with its target market.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define product-market fit and explain why it is the most critical milestone for early-stage products',
      'Apply Sean Ellis\'s survey method (the 40% "very disappointed" benchmark) to gauge PMF',
      'Analyze retention curves and cohort data to identify leading indicators of product-market fit',
      'Design experiments to iterate toward PMF when initial traction signals are weak',
      'Build a PMF dashboard combining qualitative feedback and quantitative usage metrics',
    ],
  },
];
