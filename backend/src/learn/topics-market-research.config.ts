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
      "Use Blue Ocean Strategy's strategy canvas to find uncontested market space and create new demand",
      'Conduct trend analysis using signals from adjacent markets, technology adoption curves, and regulatory shifts',
      'Build a market entry decision framework that weighs go-to-market cost, time-to-revenue, and strategic fit',
    ],
  },
  {
    slug: 'mr-customer-segmentation',
    title: 'Customer Segmentation Fundamentals',
    description:
      'Learn the foundational techniques for segmenting your market into distinct customer groups. Understand demographic, behavioral, psychographic, and needs-based segmentation approaches and how to select the right method for your product and business context.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare demographic, behavioral, psychographic, and needs-based segmentation approaches and their trade-offs',
      'Define actionable customer segments that are measurable, accessible, substantial, and differentiable',
      'Use clustering techniques and data analysis to identify natural customer groupings in your user base',
      'Create detailed segment profiles including size, needs, willingness to pay, and acquisition channels',
    ],
  },
  {
    slug: 'mr-primary-research-methods',
    title: 'Primary Research Methods',
    description:
      'Master the core primary research methods for market research: surveys, interviews, focus groups, and observational studies. Learn when to use each method, how to design rigorous studies, and how to combine methods for comprehensive market understanding.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Select the appropriate primary research method (survey, interview, focus group, observation) based on research objectives',
      'Design research studies with proper sampling, question design, and bias mitigation techniques',
      'Conduct qualitative research (interviews, focus groups) with effective moderation and rigorous note-taking',
      'Analyze primary research data using thematic coding, statistical analysis, and triangulation across methods',
    ],
  },
  {
    slug: 'mr-secondary-research',
    title: 'Secondary Research & Industry Analysis',
    description:
      'Learn how to leverage existing data sources for market research. Understand how to find, evaluate, and synthesize industry reports, government data, academic research, and public datasets to build a comprehensive market picture without primary research costs.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify and access key secondary data sources including industry reports, government databases, and academic research',
      'Evaluate the credibility, recency, and relevance of secondary data sources before relying on them',
      'Synthesize findings from multiple secondary sources into a coherent market narrative with cited evidence',
      'Recognize the limitations of secondary research and identify gaps that require primary research to fill',
    ],
  },
  {
    slug: 'mr-market-trends-forecasting',
    title: 'Market Trends & Demand Forecasting',
    description:
      'Develop the ability to identify emerging market trends and forecast demand for your product category. Learn how to read weak signals, analyze technology adoption curves, and build demand forecasts that inform product strategy and resource planning.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify weak signals of emerging trends using technology adoption curves, patent analysis, and startup activity',
      'Apply the Gartner Hype Cycle and technology S-curves to assess the maturity of market trends',
      'Build demand forecasts using historical data, market analogies, and scenario planning techniques',
      'Distinguish between cyclical trends, structural shifts, and temporary fads to avoid misallocating product investment',
      'Communicate trend analysis and demand forecasts with appropriate uncertainty ranges and key assumptions',
    ],
  },
  {
    slug: 'mr-win-loss-analysis',
    title: 'Win/Loss Analysis',
    description:
      'Learn how to conduct systematic win/loss analysis to understand why customers choose your product or a competitor. Discover how to structure the analysis program, conduct post-decision interviews, and turn insights into product and go-to-market improvements.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a win/loss analysis program with consistent methodology, sampling criteria, and interview protocols',
      'Conduct post-decision interviews with buyers who chose your product and those who chose competitors',
      'Categorize win/loss reasons into product, pricing, sales experience, brand, and switching cost factors',
      'Quantify win/loss patterns to identify systemic strengths and weaknesses in your competitive positioning',
      'Translate win/loss insights into specific product, pricing, and sales enablement improvements',
    ],
  },
  {
    slug: 'mr-market-entry-strategy',
    title: 'Market Entry Strategy & Expansion',
    description:
      'Evaluate new market opportunities and develop market entry strategies. Learn frameworks for assessing market readiness, choosing entry approaches (organic build, partnership, acquisition), and planning phased market expansion with measurable milestones.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Evaluate new market opportunities using a structured assessment of size, growth, competition, and strategic fit',
      'Compare market entry approaches (organic build, partnership, acquisition, licensing) and select the best fit for your context',
      'Design a phased market entry plan with clear milestones, resource requirements, and go/no-go decision criteria',
      'Identify and mitigate market entry risks including regulatory barriers, cultural differences, and incumbent advantages',
      'Measure market entry success using leading indicators and adjust the strategy based on early market feedback',
    ],
  },
  {
    slug: 'mr-research-to-strategy',
    title: 'Translating Research into Product Strategy',
    description:
      'Bridge the gap between market research and actionable product strategy. Learn how to synthesize diverse research findings into strategic recommendations, present insights to decision-makers, and ensure research drives real product and business decisions.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Synthesize research findings from multiple sources into coherent strategic narratives with clear implications',
      'Build a market insight repository that makes research findings accessible and reusable across the organization',
      'Present market research to executive stakeholders with actionable recommendations tied to specific product decisions',
      'Design a research-to-action pipeline that ensures insights flow into roadmap planning and strategy reviews',
      'Measure the impact of market research on product decisions to justify ongoing research investment',
    ],
  },
  {
    slug: 'mr-pricing-willingness-to-pay',
    title: 'Pricing & Willingness-to-Pay Research',
    description:
      'Learn how to quantify what customers will actually pay using dedicated pricing research methods rather than guesswork. Covers the Van Westendorp Price Sensitivity Meter, Gabor-Granger, and choice-based conjoint, plus how to choose between them.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design and field a Van Westendorp Price Sensitivity Meter to estimate an acceptable price range and optimal price point',
      'Run a Gabor-Granger study to model demand and revenue curves at discrete price points',
      'Set up choice-based conjoint to isolate willingness-to-pay for individual features rather than the bundle',
      'Decide when survey-based pricing research is misleading and field experiments or A/B tests are required instead',
      'Translate willingness-to-pay findings into a packaging and price-tier recommendation with stated confidence limits',
    ],
  },
  {
    slug: 'mr-brand-positioning-tracking',
    title: 'Brand Awareness & Positioning Measurement',
    description:
      'Measure how a market perceives your brand and whether your positioning is landing. Covers aided and unaided awareness, brand tracking studies, perceptual mapping, and Net Promoter Score, plus the judgment to know which metric answers which question.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish aided from unaided brand awareness and design survey items that measure each without priming respondents',
      'Set up a recurring brand tracking study with stable wave-over-wave methodology and meaningful sample sizes',
      'Build a perceptual map from attribute-rating data to visualize positioning relative to competitors',
      'Interpret Net Promoter Score in context and explain why NPS alone cannot diagnose positioning problems',
      'Recommend when brand tracking is worth its cost versus when lightweight pulse surveys suffice for the decision at hand',
    ],
  },
];
