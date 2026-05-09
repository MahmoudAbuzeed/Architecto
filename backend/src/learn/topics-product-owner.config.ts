import type { TopicConfig } from './topics.config';

export const PRODUCT_OWNER_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'po-role-fundamentals',
    title: 'The Product Owner Role',
    description:
      'Understand what a Product Owner does — accountabilities, authority over the Product Backlog, and how to succeed in the role.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the three PO accountabilities in Scrum',
      'Describe the difference between PO and Product Manager',
      'Understand PO authority over the Product Backlog',
      'Navigate the relationship with the Scrum Master and Developers',
      'Identify common PO anti-patterns: proxy PO, absentee PO, committee PO',
    ],
  },
  {
    slug: 'po-product-vision',
    title: 'Product Vision & Strategy',
    description:
      'Define a compelling product vision that aligns the team and guides every backlog decision.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create a product vision using the Vision Board or Elevator Pitch format',
      'Distinguish product vision from product strategy and product roadmap',
      'Connect the vision to business goals and customer outcomes',
      'Use the product vision to make backlog prioritization decisions',
      'Communicate the vision compellingly to stakeholders and the team',
    ],
  },
  {
    slug: 'po-user-stories',
    title: 'Writing User Stories',
    description:
      'Write user stories that communicate value, intent, and acceptance criteria clearly.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write user stories using the "As a / I want / So that" format',
      'Apply INVEST criteria: Independent, Negotiable, Valuable, Estimable, Small, Testable',
      'Distinguish epics, features, and user stories',
      'Write clear, testable acceptance criteria using Given-When-Then',
      'Avoid common story-writing mistakes: solution stories, technical stories with no value',
    ],
  },
  {
    slug: 'po-acceptance-criteria',
    title: 'Acceptance Criteria & Definition of Ready',
    description:
      'Define clear acceptance criteria and a Definition of Ready to ensure stories are actionable before a Sprint starts.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write acceptance criteria as Given-When-Then scenarios',
      'Distinguish acceptance criteria from the Definition of Done',
      'Create a Definition of Ready (DoR) for backlog items',
      'Use acceptance criteria to drive development and testing',
      'Avoid over-specifying acceptance criteria that removes developer autonomy',
    ],
  },
  {
    slug: 'po-backlog-management',
    title: 'Product Backlog Management',
    description:
      'Create, order, and maintain a healthy Product Backlog that maximizes value delivery.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the four qualities of a good Product Backlog: DEEP (Detailed, Estimated, Emergent, Prioritized)',
      'Order the backlog by value, risk, dependency, and urgency',
      'Facilitate backlog refinement sessions effectively',
      'Manage backlog bloat: when to delete vs defer items',
      'Keep the top of the backlog Sprint-ready at all times',
    ],
  },
  {
    slug: 'po-stakeholder-communication',
    title: 'Stakeholder Communication',
    description:
      'Build trust with stakeholders through effective communication, expectation setting, and Sprint Reviews.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map stakeholders by interest, influence, and impact',
      'Communicate delivery timelines using forecast ranges, not fixed dates',
      'Facilitate Sprint Reviews to gather actionable stakeholder feedback',
      'Manage conflicting stakeholder priorities without compromising the team',
      'Say "no" diplomatically by explaining opportunity costs',
    ],
  },
  {
    slug: 'po-sprint-planning-po',
    title: 'Sprint Planning from the PO Perspective',
    description:
      'Prepare for and participate effectively in Sprint Planning — setting the Sprint Goal and negotiating scope with the team.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Prepare a Sprint-ready backlog before Sprint Planning begins',
      'Collaborate with Developers to define a meaningful Sprint Goal',
      'Negotiate scope during Sprint Planning without dictating solutions',
      "Answer Developers' questions about intent and priority during planning",
      "Understand the PO's role vs the Developers' role in Sprint Planning",
    ],
  },
  {
    slug: 'po-sprint-review-po',
    title: 'Running Effective Sprint Reviews',
    description:
      'Lead Sprint Reviews that gather actionable feedback and drive Product Backlog updates.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design a Sprint Review agenda that inspires stakeholder engagement',
      'Present the Increment in terms of business value, not just features shipped',
      'Facilitate structured feedback collection from diverse stakeholders',
      'Update the Product Backlog based on Sprint Review outcomes',
      'Distinguish Sprint Review from a demo, status report, or approval gate',
    ],
  },
  {
    slug: 'po-backlog-refinement',
    title: 'Backlog Refinement Techniques',
    description:
      'Run productive backlog refinement sessions that keep the team aligned and the backlog healthy.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Timebox backlog refinement to ~10% of Sprint capacity',
      'Split large epics and features into user-story-sized backlog items',
      'Facilitate team estimation during refinement (Planning Poker, T-shirt sizing)',
      'Identify and resolve story dependencies before Sprint Planning',
      'Keep refinement collaborative — avoid PO dictating requirements',
    ],
  },
  {
    slug: 'po-story-mapping',
    title: 'User Story Mapping',
    description:
      'Build a shared understanding of product scope using User Story Maps — sequence, slices, and MVP identification.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the user story map structure: backbone, walking skeleton, slices',
      'Facilitate a story mapping workshop with the team and stakeholders',
      'Identify an MVP slice from the story map',
      'Use story maps to plan release slices that deliver end-to-end value',
      'Maintain story maps as a living product artifact',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'po-prioritization-frameworks',
    title: 'Prioritization Frameworks',
    description:
      'Apply proven prioritization frameworks — RICE, MoSCoW, Kano, and Cost of Delay — to make defensible backlog decisions.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply RICE scoring: Reach × Impact × Confidence ÷ Effort',
      'Use MoSCoW for release scope prioritization',
      'Apply the Kano Model to categorize features by customer delight',
      'Calculate Cost of Delay for time-sensitive prioritization',
      'Use the Weighted Shortest Job First (WSJF) formula in SAFe contexts',
    ],
  },
  {
    slug: 'po-product-roadmap',
    title: 'Product Roadmapping',
    description:
      'Build outcome-based roadmaps that communicate strategy without locking in features.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish output roadmaps from outcome roadmaps',
      'Build a Now / Next / Later roadmap',
      'Apply the GO product roadmap (Goal, Product, Metrics, Time)',
      'Communicate roadmap uncertainty honestly with confidence levels',
      'Keep roadmaps aligned with product vision and company OKRs',
    ],
  },
  {
    slug: 'po-okrs',
    title: 'OKRs for Product Teams',
    description:
      'Connect backlog priorities to organizational strategy using Objectives and Key Results.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write meaningful Objectives that are qualitative and inspiring',
      'Define measurable Key Results that signal goal achievement',
      'Cascade company OKRs to team-level product OKRs',
      'Use OKRs to define Sprint Goals with business context',
      'Distinguish OKRs from KPIs, outputs, and feature lists',
    ],
  },
  {
    slug: 'po-product-metrics',
    title: 'Product Metrics & KPIs',
    description:
      'Define and track the right product metrics to validate decisions and demonstrate value.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the HEART framework (Happiness, Engagement, Adoption, Retention, Task success)',
      'Use the North Star Metric to align the team on one key outcome',
      'Track leading vs lagging indicators for product health',
      'Apply funnel metrics: acquisition, activation, retention, revenue, referral (AARRR)',
      'Avoid vanity metrics: pageviews, downloads, DAUs without context',
    ],
  },
  {
    slug: 'po-discovery',
    title: 'Product Discovery',
    description:
      'Run structured product discovery to validate ideas before building them.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the Dual-Track Agile model: discovery and delivery in parallel',
      'Run user interviews to discover real customer problems',
      'Use opportunity solution trees to map from outcomes to solutions',
      'Validate assumptions with prototypes, experiments, and concierge tests',
      'Apply the Jobs-to-be-Done (JTBD) framework for customer insight',
    ],
  },
  {
    slug: 'po-competitor-analysis',
    title: 'Competitive Analysis & Market Research',
    description:
      'Research the competitive landscape and market to inform product strategy and differentiation.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run a competitive analysis using feature matrices and positioning maps',
      "Apply Porter's Five Forces to understand market dynamics",
      'Conduct win/loss analysis from customer and sales interviews',
      'Identify product differentiation opportunities from competitive gaps',
      'Synthesize market research into product strategy recommendations',
    ],
  },
  {
    slug: 'po-hypothesis-driven',
    title: 'Hypothesis-Driven Development',
    description:
      "Build only what's been validated — apply hypothesis-driven development to reduce wasted effort.",
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 25,
    learningObjectives: [
      "Write a business hypothesis: We believe [assumption]. We will test by [experiment]. We know we're right if [metric].",
      'Design the minimal experiment to test the riskiest assumption',
      'Interpret experiment results: validate, invalidate, or inconclusive',
      'Apply A/B testing as a hypothesis validation mechanism',
      'Build a hypothesis backlog alongside the feature backlog',
    ],
  },
  {
    slug: 'po-release-planning',
    title: 'Release Planning & Forecasting',
    description:
      'Plan releases with realistic forecasts, managing scope, dependencies, and stakeholder expectations.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use velocity and story point sizing for Sprint-based release forecasting',
      'Apply probabilistic forecasting (Monte Carlo simulation) for release dates',
      'Manage scope, time, and quality trade-offs in release planning',
      'Identify and manage cross-team dependencies in release planning',
      'Communicate release forecasts as ranges, not fixed dates',
    ],
  },
  {
    slug: 'po-technical-debt',
    title: 'Managing Technical Debt as a PO',
    description:
      'Understand technical debt, prioritize it in the backlog, and build a sustainable approach with the development team.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain technical debt and its business impact to non-technical stakeholders',
      'Negotiate a sustainable tech debt budget (e.g., 20% of capacity)',
      'Prioritize technical debt items in the backlog using business risk criteria',
      'Avoid the PO anti-pattern of treating all tech debt as "nice to have"',
      'Use Definition of Done to prevent new technical debt from accumulating',
    ],
  },
  {
    slug: 'po-agile-contracts',
    title: 'Working with Contracts & Legal in Agile',
    description:
      'Navigate fixed-price, fixed-scope contracts in an Agile context without compromising the team.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain Agile-friendly contract patterns: time-and-material, capped T&M, story-point contracts',
      'Manage scope changes within a fixed-budget contract',
      'Work with procurement and legal teams to add Agile flexibility clauses',
      'Communicate the value of early delivery over fixed specs to clients',
      'Protect the team from impossible commitments in fixed-price contracts',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'po-product-strategy',
    title: 'Product Strategy Development',
    description:
      'Define and communicate a winning product strategy — positioning, differentiation, and strategic bets.',
    level: 'ADVANCED',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define product strategy as the set of choices that positions the product to win',
      "Apply Geoffrey Moore's Crossing the Chasm framework for market adoption",
      'Use the Blue Ocean Strategy canvas to identify uncontested market space',
      'Write a Product Strategy Document with objectives, target users, and key bets',
      'Align product strategy with business model and revenue objectives',
    ],
  },
  {
    slug: 'po-product-leadership',
    title: 'Product Leadership & Vision Communication',
    description:
      'Lead through influence without authority — inspiring teams, executives, and customers with clear product thinking.',
    level: 'ADVANCED',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Lead product direction without direct authority over developers',
      'Communicate product strategy to C-suite and board audiences',
      'Build a data-informed product culture on the team',
      'Facilitate product strategy workshops with senior stakeholders',
      'Manage up: influencing executives on prioritization decisions',
    ],
  },
  {
    slug: 'po-go-to-market',
    title: 'Go-to-Market Strategy for Product Launches',
    description:
      'Plan and execute product launches that drive adoption — positioning, launch sequencing, and success metrics.',
    level: 'ADVANCED',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define product positioning: target customer, problem, solution, differentiation',
      'Design a go-to-market launch plan with channels, messaging, and timing',
      'Collaborate with marketing, sales, and customer success on launch readiness',
      'Define launch success metrics and monitor adoption post-launch',
      'Apply phased launch strategies: beta, early access, general availability',
    ],
  },
  {
    slug: 'po-scaling-po',
    title: 'Scaling the PO Role: SAFe Product Management',
    description:
      'Scale the Product Owner role across multiple Agile teams with SAFe Product Management and Program Backlogs.',
    level: 'ADVANCED',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish the SAFe Product Owner role from the Product Manager role',
      'Manage a Program Backlog as a Product Manager in SAFe',
      'Participate in PI Planning as a Product Owner or Product Manager',
      'Decompose features into stories for multiple Scrum teams',
      'Apply the SAFe Solution Train for large product portfolios',
    ],
  },
  {
    slug: 'po-product-led-growth',
    title: 'Product-Led Growth (PLG)',
    description:
      'Build products that sell themselves — PLG strategy, freemium models, and growth loops.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define product-led growth and how it differs from sales-led growth',
      'Design a freemium or free-trial model with effective conversion triggers',
      'Build viral growth loops: invite flows, collaboration features, network effects',
      'Apply onboarding optimization to reduce time-to-value (TTV)',
      'Measure PLG health: activation rate, product qualified leads (PQL), expansion revenue',
    ],
  },
  {
    slug: 'po-product-analytics',
    title: 'Product Analytics & Data-Informed Decisions',
    description:
      'Build an analytics foundation for product decision-making — instrumentation, dashboards, and experimentation.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define instrumentation requirements for key user flows',
      'Build a product analytics dashboard with actionable metrics',
      'Design and analyze A/B tests to validate product changes',
      'Apply cohort analysis to understand user retention patterns',
      'Distinguish statistical significance from practical significance in experiments',
    ],
  },
];
