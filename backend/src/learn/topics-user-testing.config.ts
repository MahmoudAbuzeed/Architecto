import type { TopicConfig } from './topics.config';

export const USER_TESTING_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'ut-usability-testing-foundations',
    title: 'Usability Testing Foundations',
    description:
      'Learn the core principles of usability testing — planning test sessions, writing effective tasks, recruiting participants, and identifying actionable usability issues.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define usability testing and distinguish it from other UX research methods like A/B testing and surveys',
      'Write task-based test scenarios with clear success criteria and realistic context',
      'Recruit representative participants using screener questionnaires and demographic filters',
      'Facilitate a think-aloud usability test without leading or biasing participant behavior',
      'Analyze test recordings to categorize findings by severity: critical, major, minor, cosmetic',
    ],
  },
  {
    slug: 'ut-research-methods-overview',
    title: 'User Research Methods Overview',
    description:
      'Survey the landscape of user research methods — qualitative vs quantitative, attitudinal vs behavioral — and learn when to apply each method for maximum insight.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Classify research methods along the qualitative-quantitative and attitudinal-behavioral axes',
      'Select the appropriate research method based on project phase, timeline, and research question',
      'Identify the strengths and limitations of interviews, surveys, diary studies, and contextual inquiry',
      'Plan a multi-method research approach that triangulates findings across complementary techniques',
    ],
  },
  {
    slug: 'ut-participant-recruitment',
    title: 'Participant Recruitment & Screening',
    description:
      'Build effective participant recruitment strategies — writing screener surveys, defining inclusion criteria, managing participant panels, and ensuring diverse representation in test groups.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design screener questionnaires that filter for target user characteristics without revealing desired answers',
      'Calculate the appropriate sample size for qualitative usability tests versus quantitative benchmarking studies',
      'Identify and mitigate recruitment biases including self-selection bias and professional participant effects',
      'Manage a participant panel with proper incentive structures, scheduling workflows, and consent documentation',
    ],
  },
  {
    slug: 'ut-test-planning-facilitation',
    title: 'Test Planning & Facilitation Techniques',
    description:
      'Create comprehensive test plans and master facilitation skills — building discussion guides, managing session timing, handling difficult participants, and capturing rich observational data.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a usability test plan covering objectives, methodology, participant criteria, tasks, and success metrics',
      'Build a discussion guide with warm-up questions, core tasks, and debrief probes that elicit deep insights',
      'Apply active listening techniques including silence, mirroring, and laddering to draw out participant reasoning',
      'Handle challenging participant situations: over-talkers, silent users, off-topic tangents, and task abandonment',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'ut-moderated-unmoderated-sessions',
    title: 'Moderated vs Unmoderated Testing',
    description:
      'Master both moderated and unmoderated usability testing approaches — know when to use each, set up remote unmoderated tests at scale, and conduct deep moderated sessions for complex flows.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare moderated and unmoderated testing across cost, depth of insight, scalability, and time-to-results',
      'Configure an unmoderated remote test using tools like Maze, UserTesting, or Lookback with proper task design',
      'Conduct a moderated session with probing follow-up questions that uncover user mental models',
      'Design branching task flows for unmoderated tests that adapt based on participant actions',
      'Combine moderated and unmoderated results to triangulate findings and increase confidence',
    ],
  },
  {
    slug: 'ut-surveys-and-questionnaires',
    title: 'UX Surveys & Standardized Questionnaires',
    description:
      'Design effective UX surveys and leverage standardized questionnaires — SUS, CSAT, NPS, and UEQ — to quantify user experience and track satisfaction across product releases.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design unbiased survey questions avoiding leading language, double-barreled items, and acquiescence bias',
      'Administer and score the System Usability Scale (SUS) and interpret results against industry benchmarks',
      'Apply Net Promoter Score (NPS) and Customer Satisfaction (CSAT) surveys at appropriate touchpoints in the user journey',
      'Analyze survey data using descriptive statistics, cross-tabulation, and open-ended response coding techniques',
    ],
  },
  {
    slug: 'ut-ab-testing-experimentation',
    title: 'A/B Testing & Controlled Experimentation',
    description:
      'Design and run controlled experiments to validate design decisions — formulating hypotheses, calculating sample sizes, interpreting statistical significance, and avoiding common experimentation pitfalls.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Formulate testable hypotheses linking a specific design change to a measurable outcome metric',
      'Calculate minimum sample size using statistical power analysis to detect meaningful effect sizes',
      'Interpret A/B test results including p-values, confidence intervals, and practical significance versus statistical significance',
      'Identify and avoid common experimentation errors: peeking, multiple comparisons, novelty effects, and survivorship bias',
      'Design multivariate tests and sequential experiments for optimizing complex multi-element interfaces',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'ut-advanced-analysis-reporting',
    title: 'Advanced Test Analysis & Stakeholder Reporting',
    description:
      'Go beyond surface-level findings — apply quantitative usability metrics, benchmark across iterations, and present results that drive product decisions with executive stakeholders.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate and interpret key usability metrics: task success rate, time-on-task, error rate, and Single Ease Question (SEQ)',
      'Build a usability benchmark baseline and track improvements across product iterations',
      'Apply the rainbow spreadsheet method to systematically organize findings across participants',
      'Create executive-ready usability reports with video highlights, severity ratings, and recommended actions',
      'Estimate the cost of inaction by mapping usability issues to support tickets, churn risk, and conversion drop-off',
    ],
  },
  {
    slug: 'ut-research-ops-at-scale',
    title: 'Research Operations & Scaling UX Research',
    description:
      'Build a research operations practice that scales user testing across an organization — centralizing participant databases, standardizing tooling, creating research repositories, and democratizing insights.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a ResearchOps framework covering participant management, tool standardization, and knowledge management',
      'Build a searchable research repository that catalogs findings, clips, and insights for cross-team discovery',
      'Create research templates and playbooks that enable non-researchers to conduct lightweight usability tests safely',
      'Establish research governance policies covering consent, data privacy (GDPR/CCPA), and ethical review processes',
      'Measure research impact by tracking insight adoption rates, time-to-decision, and product outcome attribution',
    ],
  },
  {
    slug: 'ut-continuous-discovery-integration',
    title: 'Continuous Discovery & Product Integration',
    description:
      'Embed user testing into continuous product discovery — running weekly touchpoints, integrating research with agile sprints, and building a culture of evidence-based decision making.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      "Implement Teresa Torres' continuous discovery habits: weekly customer touchpoints tied to active product outcomes",
      'Integrate user testing into dual-track agile workflows where discovery and delivery run in parallel',
      'Build opportunity solution trees that map research findings to product opportunities and testable solutions',
      'Design rapid experiment cycles that validate assumptions in days rather than weeks using concierge and Wizard of Oz techniques',
      'Evaluate organizational research maturity and create a roadmap for moving from ad-hoc testing to embedded continuous discovery',
    ],
  },
  {
    slug: 'ut-information-architecture-validation',
    title: 'Information Architecture Validation',
    description:
      'Validate navigation and content structure using card sorting and tree testing — discovering how users mentally group content and whether they can find it in your proposed hierarchy.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Run open, closed, and hybrid card sorts and analyze results with similarity matrices and dendrograms',
      'Design tree testing studies that isolate findability from visual design and measure success rate, directness, and time',
      "Interpret a tree test's first-click data to pinpoint the exact node where users diverge from the expected path",
      'Decide when card sorting is appropriate (generative IA design) versus tree testing (evaluative IA validation)',
      'Recognize when IA testing is the wrong tool and a usability test or analytics review would yield better evidence',
    ],
  },
  {
    slug: 'ut-accessibility-usability-testing',
    title: 'Accessibility Usability Testing',
    description:
      'Test products with disabled participants and assistive technologies to uncover barriers that automated WCAG checkers miss, ensuring real-world usability beyond compliance.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Recruit and ethically compensate participants who use screen readers, switch access, magnification, and voice control',
      'Facilitate sessions with assistive technology users without coaching, while observing real navigation strategies',
      'Distinguish WCAG 2.2 conformance failures from genuine usability barriers that pass automated audits',
      'Map findings to specific success criteria and prioritize fixes by severity and the breadth of users affected',
      'Judge when accessibility testing with users is warranted versus when an expert audit or automated scan suffices',
    ],
  },
];
