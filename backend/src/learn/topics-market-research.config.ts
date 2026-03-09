import type { TopicConfig } from './topics.config';

export const MARKET_RESEARCH_TOPICS: TopicConfig[] = [
  {
    slug: 'mr-tam-sam-som',
    title: 'TAM, SAM & SOM Market Sizing',
    description:
      'Learn the foundational market sizing framework used by product teams and investors: Total Addressable Market (TAM), Serviceable Addressable Market (SAM), and Serviceable Obtainable Market (SOM). Understand both top-down and bottom-up estimation approaches.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define TAM, SAM, and SOM and explain why each layer matters for product strategy and fundraising',
      'Apply top-down market sizing using industry reports, analyst data, and demographic segmentation',
      'Apply bottom-up market sizing using unit economics, pricing assumptions, and customer segment counts',
      'Triangulate top-down and bottom-up estimates to build credible market size ranges with stated assumptions',
      'Present market sizing analysis to stakeholders with clear methodology, data sources, and sensitivity ranges',
    ],
  },
  {
    slug: 'mr-competitive-intelligence',
    title: 'Competitive Intelligence Gathering',
    description:
      'Master the art of systematic competitive intelligence: tracking competitors, analyzing their strategies, and turning insights into strategic advantage. Learn ethical approaches to monitoring competitor moves across product, pricing, marketing, and hiring signals.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build a competitive intelligence framework that systematically tracks product launches, pricing changes, and messaging shifts',
      'Analyze competitor positioning using their public communications, job postings, patent filings, and technology choices',
      'Use tools and techniques (review mining, social listening, SEC filings) to surface competitive insights ethically',
      'Create competitive battle cards that equip sales and customer success teams with up-to-date competitive responses',
      'Synthesize competitive intelligence into strategic recommendations that inform product roadmap and positioning decisions',
    ],
  },
  {
    slug: 'mr-advanced-market-analysis',
    title: 'Advanced Market Analysis & Segmentation',
    description:
      'Go beyond basic market sizing to advanced segmentation, market trend analysis, and strategic market entry evaluation. Learn frameworks like Blue Ocean Strategy, jobs-based segmentation, and market attractiveness scoring to make high-stakes market decisions.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply jobs-to-be-done segmentation to identify market segments based on customer needs rather than demographics',
      'Evaluate market attractiveness using a multi-criteria scoring model (size, growth, competition, barriers to entry, margins)',
      'Use Blue Ocean Strategy\'s strategy canvas to find uncontested market space and create new demand',
      'Conduct trend analysis using signals from adjacent markets, technology adoption curves, and regulatory shifts',
      'Build a market entry decision framework that weighs go-to-market cost, time-to-revenue, and strategic fit',
    ],
  },
];
