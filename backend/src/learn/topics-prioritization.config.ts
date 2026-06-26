import type { TopicConfig } from './topics.config';

export const PRIORITIZATION_TOPICS: TopicConfig[] = [
  {
    slug: 'pri-rice-and-ice',
    title: 'RICE & ICE Scoring Frameworks',
    description:
      'Learn the RICE (Reach, Impact, Confidence, Effort) and ICE (Impact, Confidence, Ease) scoring frameworks for objectively prioritizing product initiatives. Understand when to use each framework and how to avoid common scoring pitfalls.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Calculate a RICE score by estimating Reach, Impact, Confidence, and Effort for a product initiative',
      'Apply the ICE framework as a lighter-weight alternative when rapid prioritization is needed',
      'Define consistent scoring scales and calibration methods to ensure team-wide alignment',
      'Recognize common pitfalls such as inflated confidence scores and inconsistent effort estimates',
      'Compare RICE and ICE results to validate prioritization decisions and surface hidden biases',
    ],
  },
  {
    slug: 'pri-moscow-and-kano',
    title: 'MoSCoW & Kano Model Prioritization',
    description:
      "Explore qualitative prioritization frameworks including MoSCoW (Must, Should, Could, Won't) for scope negotiation and the Kano Model for understanding how features drive customer satisfaction. Learn to combine both for well-rounded prioritization.",
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply MoSCoW categorization to negotiate scope boundaries with stakeholders during planning',
      'Classify features using the Kano Model into must-be, one-dimensional, attractive, indifferent, and reverse categories',
      'Design and administer a Kano questionnaire to gather customer preference data systematically',
      'Combine MoSCoW and Kano insights to create a prioritized backlog that balances stakeholder needs and customer delight',
      'Adapt prioritization framework choice based on product maturity stage (early-stage vs. growth vs. mature)',
    ],
  },
  {
    slug: 'pri-weighted-scoring-and-opportunity',
    title: 'Weighted Scoring & Opportunity Scoring',
    description:
      'Master advanced quantitative prioritization using weighted scoring models and the Opportunity Scoring method (importance vs. satisfaction). Learn to build custom scoring matrices, handle multi-stakeholder input, and make defensible priority trade-offs.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a weighted scoring model with custom criteria, weights, and normalized scales tailored to your product context',
      'Apply Opportunity Scoring by plotting features on an importance-vs-satisfaction matrix to find underserved needs',
      'Aggregate input from multiple stakeholders using weighted voting or Delphi-style estimation rounds',
      'Sensitivity-test your prioritization model by varying weights and assumptions to identify fragile rankings',
      'Present prioritization rationale to leadership with transparent methodology that invites constructive challenge',
    ],
  },
  {
    slug: 'pri-value-vs-effort',
    title: 'Value vs. Effort Matrices',
    description:
      'Learn the simplest and most widely used prioritization technique: the 2x2 value-vs-effort matrix. Understand how to estimate value and effort consistently, plot initiatives on the matrix, and use quadrant placement to drive quick prioritization decisions.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Construct a value-vs-effort matrix with clearly defined axes and consistent estimation scales',
      'Estimate business value using proxies like revenue impact, user reach, and strategic alignment',
      'Estimate effort using T-shirt sizing or relative comparison against known reference initiatives',
      'Categorize initiatives into quick wins, big bets, fill-ins, and time sinks based on quadrant placement',
    ],
  },
  {
    slug: 'pri-cost-of-delay',
    title: 'Cost of Delay & WSJF',
    description:
      'Understand the economic concept of Cost of Delay and how it transforms prioritization from subjective debates into time-value trade-offs. Learn Weighted Shortest Job First (WSJF) to sequence work for maximum economic value delivery.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain Cost of Delay as the economic impact of not delivering a feature per unit of time',
      'Identify the three components of Cost of Delay: user-business value, time criticality, and risk reduction',
      'Calculate WSJF scores by dividing Cost of Delay by job duration to optimize delivery sequencing',
      'Apply Cost of Delay profiles (standard, urgent, fixed-date, intangible) to classify different types of work',
    ],
  },
  {
    slug: 'pri-stack-ranking',
    title: 'Stack Ranking & Forced Trade-offs',
    description:
      'Learn the practice of stack ranking where every initiative is assigned a unique priority position with no ties allowed. Understand when forced ranking is valuable, how to facilitate stack ranking sessions, and how to handle the discomfort of explicit trade-offs.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Facilitate a stack ranking exercise that forces explicit priority trade-offs among competing initiatives',
      'Use pairwise comparison techniques to build a ranked list when direct ordering feels overwhelming',
      'Apply the "if you could only ship one thing" constraint to surface true priorities from stakeholders',
      'Communicate stack-ranked priorities transparently, explaining why lower-ranked items are deferred, not rejected',
    ],
  },
  {
    slug: 'pri-stakeholder-buy-in',
    title: 'Building Stakeholder Buy-in for Priorities',
    description:
      'Address the human side of prioritization: getting alignment and buy-in from stakeholders who have competing interests. Learn negotiation techniques, communication strategies, and governance frameworks that turn prioritization conflicts into productive discussions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify stakeholder motivations and incentives that drive their prioritization preferences',
      'Facilitate prioritization workshops that surface and resolve conflicts through structured trade-off discussions',
      'Use data and customer evidence to depersonalize prioritization debates and ground decisions in facts',
      'Design a prioritization governance process with clear decision rights, escalation paths, and review cadences',
      'Communicate priority decisions with empathy, explaining reasoning and offering visibility into future consideration',
    ],
  },
  {
    slug: 'pri-technical-debt-prioritization',
    title: 'Prioritizing Technical Debt & Platform Work',
    description:
      'Tackle the challenge of prioritizing technical debt, infrastructure improvements, and platform investments alongside customer-facing features. Learn frameworks for quantifying tech debt impact, making the business case, and integrating platform work into the product backlog.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Categorize technical debt by type (deliberate vs. accidental, reckless vs. prudent) using the tech debt quadrant',
      'Quantify the cost of technical debt in terms of developer velocity, incident frequency, and opportunity cost',
      'Apply allocation models (e.g., 20% tech debt budget, dedicated platform sprints) to ensure consistent investment',
      'Make a compelling business case for platform work by connecting it to customer outcomes and delivery speed',
      'Integrate technical debt items into the product backlog alongside feature work with transparent prioritization criteria',
    ],
  },
  {
    slug: 'pri-data-driven-prioritization',
    title: 'Data-Driven Prioritization',
    description:
      'Move beyond gut-feel prioritization by leveraging product analytics, customer data, and experimentation results to inform priority decisions. Learn how to build a data-informed prioritization practice that combines quantitative signals with strategic judgment.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define key metrics and data sources that should inform prioritization decisions for your product',
      'Use product analytics (feature adoption, retention impact, funnel conversion) to estimate initiative value objectively',
      'Incorporate experiment results and discovery evidence into prioritization scoring models',
      'Build a prioritization decision log that captures the data, assumptions, and rationale behind each decision',
      'Avoid data-driven anti-patterns such as over-indexing on easily measurable metrics at the expense of strategic bets',
    ],
  },
  {
    slug: 'pri-multi-team-prioritization',
    title: 'Multi-Team & Portfolio-Level Prioritization',
    description:
      'Scale prioritization practices across multiple product teams and a product portfolio. Learn how to allocate resources across teams, resolve cross-team priority conflicts, and maintain strategic coherence when many teams are competing for shared resources.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a portfolio-level prioritization process that allocates investment across product teams and strategic themes',
      'Resolve cross-team priority conflicts using shared scoring criteria and executive arbitration frameworks',
      'Apply portfolio balancing techniques to ensure the right mix of innovation, growth, and sustaining investments',
      'Coordinate shared resource prioritization (platform teams, design, data science) across consuming product teams',
      'Establish portfolio review cadences that reassess priorities as market conditions and strategic context evolve',
    ],
  },
  {
    slug: 'pri-strategy-aligned-roadmapping',
    title: 'Strategy-Aligned Roadmap Prioritization',
    description:
      'Connect feature-level prioritization to strategy using outcome-based roadmaps. Learn to prioritize themes and bets against OKRs and a Now-Next-Later horizon rather than ranking a flat list of features.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Translate company OKRs into prioritization criteria so that each initiative maps to a measurable strategic outcome',
      'Structure a Now-Next-Later roadmap that communicates commitment levels without implying false delivery-date precision',
      'Prioritize problem themes and bets ahead of individual features to keep teams focused on outcomes over output',
      "Apply a strategy-fit filter to reject high-scoring initiatives that do not advance the period's objectives",
      'Recognize when outcome-based roadmapping is premature (e.g., pre-product-market-fit) and a simpler backlog suffices',
    ],
  },
  {
    slug: 'pri-operational-triage',
    title: 'Operational Triage: Bugs, Requests & Incidents',
    description:
      'Prioritize the continuous inflow of bug reports, support escalations, and incidents that compete with planned roadmap work. Learn severity classification, SLA-driven triage, and how to protect strategic capacity from reactive churn.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Classify incoming issues using a severity-by-priority matrix (e.g., Sev1-Sev4 mapped to P0-P3) to drive consistent triage',
      'Define and apply SLA and SLO targets that bound response and resolution time for each severity tier',
      'Allocate protected capacity (e.g., KTLO budget or a rotating triage role) to prevent reactive work from consuming the roadmap',
      "Distinguish a true incident requiring immediate response from a defect that can be queued into the normal backlog",
      'Decide when to escalate or interrupt planned work versus deferring, balancing customer impact against context-switching cost',
    ],
  },
];
