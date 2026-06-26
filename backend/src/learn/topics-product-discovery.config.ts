import type { TopicConfig } from './topics.config';

export const PRODUCT_DISCOVERY_TOPICS: TopicConfig[] = [
  {
    slug: 'pd-customer-interviews',
    title: 'Customer Interview Techniques',
    description:
      'Learn the art and science of conducting effective customer interviews. Understand how to ask open-ended questions, avoid leading bias, and extract genuine insights about customer needs, pain points, and jobs-to-be-done.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design a customer interview script using the "Mom Test" principles to avoid biased feedback',
      'Identify the right participants for discovery interviews based on target persona and segment',
      'Practice active listening techniques and follow-up probing to uncover root causes',
      'Synthesize interview notes into actionable themes using affinity mapping',
      'Avoid common pitfalls such as leading questions, confirmation bias, and solution-first thinking',
    ],
  },
  {
    slug: 'pd-opportunity-solution-trees',
    title: 'Opportunity Solution Trees',
    description:
      "Master Teresa Torres's Opportunity Solution Tree (OST) framework for continuous product discovery. Learn how to map desired outcomes to opportunities, generate multiple solution ideas, and design assumption tests to validate them rapidly.",
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Construct an Opportunity Solution Tree starting from a clear desired business outcome',
      'Decompose broad opportunities into specific, addressable sub-opportunities',
      'Generate multiple solution ideas per opportunity to avoid fixating on a single approach',
      'Identify the riskiest assumptions behind each solution using assumption mapping',
      'Design lightweight experiments (prototypes, concierge tests, Wizard of Oz) to validate assumptions',
    ],
  },
  {
    slug: 'pd-assumption-mapping',
    title: 'Assumption Mapping & Rapid Validation',
    description:
      'Deep dive into systematic assumption identification and validation. Learn how to categorize assumptions by risk, design minimum-cost experiments, and build a continuous discovery cadence that reduces product risk before committing engineering resources.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Categorize product assumptions into desirability, viability, feasibility, and usability risks',
      'Plot assumptions on a risk-vs-evidence matrix to prioritize which to test first',
      'Design one-week validation sprints with clear success criteria and kill metrics',
      'Apply Lean Startup build-measure-learn loops with disciplined pivot-or-persevere decisions',
      'Establish a continuous discovery cadence integrating weekly customer touchpoints with sprint planning',
    ],
  },
  {
    slug: 'pd-jobs-to-be-done',
    title: 'Jobs-to-be-Done Framework',
    description:
      'Learn the Jobs-to-be-Done (JTBD) framework to understand why customers hire your product. Discover how to uncover functional, emotional, and social jobs, and use these insights to drive product decisions that align with real customer motivations.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the core JTBD principle that customers "hire" products to make progress in specific circumstances',
      'Conduct switch interviews to uncover the push, pull, anxiety, and habit forces behind adoption decisions',
      'Write job statements using the standard format: "When [situation], I want to [motivation], so I can [outcome]"',
      'Distinguish between functional, emotional, and social dimensions of a customer job',
    ],
  },
  {
    slug: 'pd-prototyping-techniques',
    title: 'Prototyping Techniques for Discovery',
    description:
      'Explore a spectrum of prototyping methods from low-fidelity paper sketches to interactive clickable prototypes. Learn when to use each technique, how to prototype just enough to test your riskiest assumptions, and how to gather actionable feedback from prototype tests.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Select the appropriate prototype fidelity (paper, wireframe, clickable, coded) based on the assumption being tested',
      'Build low-fidelity prototypes in under a day using sketches, sticky notes, or simple wireframe tools',
      'Design clickable prototypes with tools like Figma that simulate realistic user flows for usability testing',
      'Run moderated prototype tests with 5-8 participants to gather qualitative feedback on usability and desirability',
    ],
  },
  {
    slug: 'pd-survey-design',
    title: 'Survey Design & Quantitative Discovery',
    description:
      'Learn how to design effective product surveys that yield reliable quantitative data. Understand question types, sampling strategies, response bias mitigation, and how to combine survey data with qualitative insights for a complete discovery picture.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design unbiased survey questions using proper phrasing, scale types, and response option ordering',
      'Calculate required sample sizes for statistically meaningful survey results given your user base',
      'Apply screening and segmentation criteria to target the right respondents for each research question',
      'Analyze survey results using frequency distributions, cross-tabulations, and statistical significance tests',
    ],
  },
  {
    slug: 'pd-usability-testing',
    title: 'Usability Testing Methods',
    description:
      'Master usability testing as a core discovery practice. Learn how to plan, recruit, moderate, and analyze usability tests that reveal how real users interact with your product, exposing friction points and validating design decisions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Plan a usability test including goal definition, task scenarios, participant criteria, and success metrics',
      'Moderate think-aloud usability sessions while minimizing facilitator bias and prompting effects',
      'Analyze usability findings by severity, frequency, and impact to prioritize design improvements',
      'Compare moderated vs. unmoderated and remote vs. in-person testing approaches for different contexts',
      'Communicate usability findings to stakeholders with highlight reels, severity ratings, and actionable recommendations',
    ],
  },
  {
    slug: 'pd-data-driven-discovery',
    title: 'Data-Driven Discovery & Analytics',
    description:
      'Complement qualitative discovery with quantitative product analytics. Learn how to use behavioral data, funnel analysis, and user segmentation to identify discovery opportunities, validate hypotheses, and prioritize where to focus deep qualitative research.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define and instrument key product events to capture meaningful behavioral data for discovery',
      'Use funnel analysis to identify where users drop off and generate hypotheses about why',
      'Segment users by behavior, demographics, or cohort to uncover patterns that inform discovery priorities',
      'Combine quantitative signals (what users do) with qualitative insights (why they do it) for robust discovery',
      'Build discovery dashboards that surface emerging opportunities and track validation progress',
    ],
  },
  {
    slug: 'pd-continuous-discovery-habits',
    title: 'Continuous Discovery Habits',
    description:
      "Build a sustainable discovery practice that integrates into your team's weekly rhythm. Learn how to establish regular customer touchpoints, maintain an opportunity backlog, and create feedback loops between discovery and delivery cycles.",
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Establish a weekly discovery cadence with at least one customer interaction per week per product team',
      'Maintain a living opportunity backlog that connects customer insights to product decisions over time',
      'Integrate discovery outputs into sprint planning so delivery work is always informed by recent evidence',
      'Coach team members across functions (design, engineering, data) to participate in discovery activities',
      'Measure discovery effectiveness using leading indicators like assumption validation rate and time-to-insight',
    ],
  },
  {
    slug: 'pd-discovery-at-scale',
    title: 'Discovery at Scale & Multi-Team Coordination',
    description:
      'Scale product discovery practices across multiple teams and complex organizations. Learn how to coordinate discovery efforts, share insights across teams, manage stakeholder involvement, and maintain discovery quality as your product organization grows.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a cross-team discovery knowledge base that prevents duplicated research and surfaces shared insights',
      'Coordinate discovery activities across multiple product teams working on adjacent problem spaces',
      'Establish research operations (ResearchOps) practices including participant panels, consent management, and tool standardization',
      'Balance strategic discovery (long-range, exploratory) with tactical discovery (near-term, validation-focused) at the portfolio level',
      'Evaluate organizational discovery maturity and create a roadmap for improving discovery capabilities',
    ],
  },
  {
    slug: 'pd-opportunity-prioritization',
    title: 'Prioritizing Discovery Opportunities',
    description:
      'Learn how to prioritize opportunities and feature bets surfaced during discovery using structured scoring frameworks. Understand when quantitative scoring helps and when it creates false precision that hides real judgment calls.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Score opportunities with the RICE framework (Reach, Impact, Confidence, Effort) and interpret the confidence multiplier honestly',
      'Apply the Kano model to classify features as basic, performance, or delighter needs and avoid over-investing in delighters too early',
      'Use weighted scoring and the MoSCoW method to align stakeholders when criteria are subjective',
      "Recognize when prioritization frameworks produce false precision and a leadership judgment call is the better tool",
      'Tie every prioritized opportunity back to a measurable desired outcome rather than output volume',
    ],
  },
  {
    slug: 'pd-insight-synthesis-storytelling',
    title: 'Synthesizing Insights & Research Storytelling',
    description:
      'Turn raw discovery data into shared understanding that drives decisions. Learn synthesis techniques and how to communicate findings so stakeholders act on evidence instead of opinion.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Synthesize qualitative data into themes using affinity diagramming and thematic coding without forcing premature conclusions',
      'Build evidence-based personas and journey maps grounded in real research rather than stakeholder assumptions',
      'Distinguish observations from interpretations so claims stay traceable to source evidence',
      'Craft a research narrative using the situation-complication-resolution structure to drive a specific decision',
      "Decide when a lightweight insight memo beats a polished report, and when investing in a research repository pays off",
    ],
  },
];
