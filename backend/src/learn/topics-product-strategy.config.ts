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
      "Write a concise product vision statement using frameworks like Geoffrey Moore's elevator pitch template",
      'Align product vision with broader company objectives and OKRs',
      'Communicate product vision effectively to cross-functional stakeholders',
      'Evaluate and iterate on vision statements as market conditions evolve',
    ],
  },
  {
    slug: 'ps-competitive-analysis',
    title: 'Competitive Analysis & Positioning',
    description:
      "Master the techniques for analyzing your competitive landscape, identifying strategic positioning opportunities, and building defensible moats. Learn frameworks like Porter's Five Forces, SWOT analysis, and perceptual mapping to inform product strategy decisions.",
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      "Conduct a structured competitive analysis using Porter's Five Forces and SWOT frameworks",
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
      "Explore the concept of product-market fit (PMF), how to measure it quantitatively, and strategies for reaching it. Study Sean Ellis's 40% test, retention curves, and cohort analysis to determine whether your product truly resonates with its target market.",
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
  {
    slug: 'ps-strategy-frameworks',
    title: 'Product Strategy Frameworks',
    description:
      'Survey the most widely used product strategy frameworks including Playing to Win, Jobs-to-be-Done strategy, and the Strategy Stack. Learn how to select the right framework for your context and apply it to make coherent strategic choices.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Describe the core elements of the Playing to Win strategy cascade (winning aspiration, where to play, how to win)',
      'Apply the Strategy Stack to connect company mission, strategy, product strategy, and roadmap',
      'Use the Jobs-to-be-Done lens to identify strategic opportunities based on unmet customer needs',
      'Compare and contrast strategy frameworks to select the best fit for your product stage and market',
    ],
  },
  {
    slug: 'ps-okrs-and-goal-setting',
    title: 'OKRs & Strategic Goal Setting',
    description:
      'Learn how to set and manage Objectives and Key Results (OKRs) that translate product strategy into measurable goals. Understand the cadence of goal setting, alignment across teams, and the common mistakes that make OKRs ineffective.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write outcome-oriented objectives with measurable key results that track real progress',
      'Align product OKRs vertically with company strategy and horizontally with partner teams',
      'Establish a quarterly OKR cadence with check-ins, scoring, and retrospective reviews',
      'Avoid common OKR anti-patterns such as sandbagging, output-based key results, and goal overload',
    ],
  },
  {
    slug: 'ps-business-model-design',
    title: 'Business Model Design for Products',
    description:
      'Understand how product strategy connects to business model viability. Learn to use the Business Model Canvas and Lean Canvas to map value propositions, revenue streams, cost structures, and key partnerships that sustain your product.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map out a Business Model Canvas covering all nine building blocks for your product',
      'Identify and validate key assumptions in your business model using the Lean Canvas',
      'Evaluate different revenue models (subscription, transactional, marketplace, advertising) and their strategic implications',
      'Assess unit economics including CAC, LTV, and payback period to determine business model sustainability',
    ],
  },
  {
    slug: 'ps-pricing-strategy',
    title: 'Pricing Strategy & Monetization',
    description:
      'Dive into pricing as a strategic lever for product growth and profitability. Learn value-based pricing, pricing psychology, packaging tiers, and how to run pricing experiments without alienating existing customers.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply value-based pricing by quantifying the economic value your product delivers to customers',
      'Design pricing tiers and packaging that segment customers by willingness to pay and usage patterns',
      'Use pricing psychology principles (anchoring, decoy effect, charm pricing) to influence purchasing decisions',
      'Plan and execute pricing experiments using A/B tests, Van Westendorp surveys, or conjoint analysis',
      'Manage pricing changes for existing customers with grandfathering and migration strategies',
    ],
  },
  {
    slug: 'ps-go-to-market-strategy',
    title: 'Go-to-Market Strategy',
    description:
      'Plan a successful product launch by developing a comprehensive go-to-market strategy. Learn how to coordinate messaging, channel selection, launch sequencing, and cross-functional alignment to maximize market impact and adoption.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define target customer segments and ideal customer profiles for a focused go-to-market approach',
      'Craft compelling product positioning and messaging that resonates with each target segment',
      'Select and prioritize distribution channels (direct sales, self-serve, partnerships, marketplaces) based on product and market fit',
      'Build a cross-functional launch plan coordinating product, marketing, sales, and customer success teams',
      'Establish launch success metrics and a post-launch feedback loop to iterate on go-to-market execution',
    ],
  },
  {
    slug: 'ps-portfolio-strategy',
    title: 'Product Portfolio Strategy',
    description:
      'Learn how to manage a portfolio of products or product lines strategically. Understand investment allocation across products at different lifecycle stages, portfolio balancing, and sunset decisions using frameworks like the BCG matrix and the Three Horizons model.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the Three Horizons framework to balance investment across core, adjacent, and transformational products',
      'Use the BCG Growth-Share matrix to categorize products and guide resource allocation decisions',
      'Evaluate product lifecycle stage (introduction, growth, maturity, decline) and adjust strategy accordingly',
      'Make data-driven product sunset decisions by analyzing usage trends, revenue contribution, and maintenance cost',
      'Design a portfolio governance process with regular reviews and rebalancing triggers',
    ],
  },
  {
    slug: 'ps-strategic-partnerships',
    title: 'Strategic Partnerships & Ecosystem Strategy',
    description:
      'Explore how strategic partnerships, platform ecosystems, and integration strategies can accelerate product growth and create defensible competitive advantages. Learn to evaluate, negotiate, and manage partnerships that amplify your product strategy.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      "Identify partnership opportunities that complement your product's value proposition and fill capability gaps",
      'Evaluate potential partners using a strategic fit scorecard covering reach, brand alignment, and technical compatibility',
      'Design integration and API strategies that create ecosystem lock-in and switching costs for mutual benefit',
      'Structure partnership agreements with clear value exchange, success metrics, and governance mechanisms',
      'Build a platform ecosystem strategy that attracts third-party developers and creates network effects',
    ],
  },
  {
    slug: 'ps-roadmap-prioritization',
    title: 'Roadmap Prioritization & Tradeoffs',
    description:
      'Learn how to turn strategy into a defensible roadmap by scoring and sequencing initiatives. Compare prioritization frameworks, manage stakeholder pressure, and decide when a prioritization model helps versus when it gives false precision.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Score competing initiatives using RICE (Reach, Impact, Confidence, Effort) and weighted scoring models',
      'Apply the Kano model to separate must-have, performance, and delighter features when sequencing a roadmap',
      'Use cost of delay and WSJF to prioritize time-sensitive bets over lower-urgency work',
      'Recognize when prioritization frameworks add false precision and a strategy-driven judgment call is the right move instead',
      'Communicate roadmap tradeoffs and de-prioritization decisions to stakeholders using a now/next/later horizon view',
    ],
  },
  {
    slug: 'ps-discovery-and-experimentation',
    title: 'Product Discovery & Experimentation',
    description:
      'Master continuous product discovery to validate strategic bets before committing engineering effort. Learn to design experiments, define success metrics, and judge when an experiment is worthwhile versus when to just ship and learn.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map assumptions onto the opportunity solution tree to structure continuous discovery against a desired outcome',
      'Design and run assumption tests (fake door, concierge, Wizard of Oz) to validate demand before building',
      'Define a single primary success metric and guardrail metrics for each experiment to avoid local optimization',
      'Calculate the sample size and runtime an A/B test needs for statistical significance given a baseline conversion rate',
      'Decide when an experiment is justified versus when low reversibility cost makes shipping and learning the faster path',
    ],
  },
];
