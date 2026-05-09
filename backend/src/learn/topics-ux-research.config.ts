import type { TopicConfig } from './topics.config';

export const UX_RESEARCH_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'uxr-fundamentals',
    title: 'UX Research Fundamentals',
    description:
      'Understand UX research — its role in product development, research methods landscape, and when to use each type.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the difference between generative and evaluative research',
      'Distinguish qualitative research from quantitative research',
      'Map research methods to product development stages',
      'Explain why research reduces product risk',
      'Identify common research anti-patterns: confirmation bias, HiPPO-driven decisions',
    ],
  },
  {
    slug: 'uxr-user-interviews',
    title: 'User Interviews',
    description:
      'Plan and conduct user interviews that uncover real problems — not just validate assumptions.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write an interview guide with open-ended questions',
      'Apply the Mom Test principles: avoid leading questions',
      'Recruit the right participants using screener surveys',
      'Run a 45-minute user interview with probing follow-ups',
      'Take structured notes and identify emerging themes',
    ],
  },
  {
    slug: 'uxr-surveys',
    title: 'Surveys & Questionnaires',
    description:
      'Design surveys that collect meaningful data — question design, scale selection, and bias avoidance.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write unbiased survey questions using neutral language',
      'Choose the right scale: Likert, NPS, semantic differential',
      'Design survey flow: screeners, skip logic, and completion length',
      'Determine statistically meaningful sample sizes',
      'Analyze survey results: crosstabs, filters, and statistical significance',
    ],
  },
  {
    slug: 'uxr-usability-testing-basics',
    title: 'Usability Testing Basics',
    description:
      'Run moderated usability tests to observe how real users interact with your product.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a usability test plan with tasks and success criteria',
      'Facilitate a moderated usability test without leading participants',
      'Apply the think-aloud protocol',
      'Identify usability issues vs feature requests during testing',
      'Run a usability test with 5 participants and identify the top issues',
    ],
  },
  {
    slug: 'uxr-personas',
    title: 'User Personas',
    description:
      'Create research-backed user personas that guide product decisions rather than decorate walls.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish research-based personas from marketing personas',
      'Build personas from user interview and behavioral data',
      'Write a persona with goals, frustrations, behaviors, and context',
      'Use personas to evaluate feature decisions and prioritization',
      'Avoid common persona pitfalls: fictional demographics, too many personas',
    ],
  },
  {
    slug: 'uxr-jobs-to-be-done',
    title: 'Jobs-to-Be-Done (JTBD)',
    description:
      "Apply the Jobs-to-Be-Done framework to understand why users hire your product and what progress they're trying to make.",
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the JTBD core concept: people hire products to make progress',
      'Conduct a JTBD switch interview to understand the moment of purchase',
      'Write a job statement: When [situation], I want to [motivation], so I can [outcome]',
      'Map functional, emotional, and social dimensions of a job',
      'Use JTBD to evaluate feature ideas and identify unmet jobs',
    ],
  },
  {
    slug: 'uxr-competitive-ux',
    title: 'Competitive UX Analysis',
    description:
      'Evaluate competitor products systematically to identify gaps, patterns, and opportunities.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define the scope of a competitive UX analysis',
      'Apply heuristic evaluation to competitor products',
      'Create a feature comparison matrix across competitors',
      'Identify UX patterns that users already expect in your category',
      'Document competitive findings as product opportunities',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'uxr-journey-mapping',
    title: 'Customer Journey Mapping',
    description:
      'Map the end-to-end customer experience to find pain points, moments of delight, and opportunities.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define the scope and persona for a journey map',
      'Map touchpoints, actions, thoughts, and emotions across the journey',
      'Identify the moments of truth and peak pain points',
      'Facilitate a cross-functional journey mapping workshop',
      'Use journey maps to align stakeholders on product priorities',
    ],
  },
  {
    slug: 'uxr-card-sorting',
    title: 'Card Sorting & Tree Testing',
    description:
      'Use card sorting and tree testing to design information architectures that match user mental models.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design an open card sort to discover natural groupings',
      'Run a closed card sort to validate an existing IA',
      'Analyze card sorting data with dendrograms and similarity matrices',
      'Design a tree test to validate navigation structure',
      'Apply findings to improve navigation, labeling, and content structure',
    ],
  },
  {
    slug: 'uxr-diary-studies',
    title: 'Diary Studies & Longitudinal Research',
    description:
      "Capture in-context user behavior over time with diary studies for experiences that can't be observed in a lab.",
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a diary study for a multi-week longitudinal experience',
      'Choose the right diary format: text, photo, video, or in-app prompts',
      'Recruit and onboard diary study participants',
      'Analyze longitudinal diary data for patterns and behavioral change',
      'Apply diary study insights to product onboarding and retention',
    ],
  },
  {
    slug: 'uxr-synthesis',
    title: 'Research Synthesis & Affinity Mapping',
    description:
      'Transform raw research data into clear, actionable insights using affinity mapping and synthesis frameworks.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Transcribe and code qualitative research data',
      'Run an affinity mapping session to cluster themes',
      'Write insight statements from synthesized research',
      'Prioritize insights by frequency, severity, and business impact',
      'Present research findings in a format that drives product decisions',
    ],
  },
  {
    slug: 'uxr-unmoderated-testing',
    title: 'Unmoderated & Remote Usability Testing',
    description:
      'Scale usability testing with unmoderated remote tools — Maze, UserTesting, Lookback, and Hotjar.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design an unmoderated usability test with clear task instructions',
      'Use Maze or UserTesting for remote prototype testing',
      'Interpret task completion rates, time-on-task, and error rates',
      'Apply session recordings and heatmaps from Hotjar or FullStory',
      'Combine unmoderated testing with moderated follow-up interviews',
    ],
  },
  {
    slug: 'uxr-desirability-testing',
    title: 'Desirability & Emotional Response Testing',
    description:
      "Measure how users feel about your product's design, brand, and personality.",
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the Microsoft Desirability Toolkit (product reaction cards)',
      'Use semantic differential scales to measure design perception',
      'Conduct an emotion mapping exercise after usability tests',
      'Measure Net Promoter Score (NPS) and interpret its limitations',
      'Apply the HEART framework: Happiness dimension measurement',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'uxr-research-ops',
    title: 'Research Operations (ReOps)',
    description:
      'Build a scalable research practice — participant recruitment systems, tooling, templates, and research democratization.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a participant recruitment pipeline and research panel',
      'Build a research repository in Dovetail, Notion, or EnjoyHQ',
      'Create research templates that non-researchers can run',
      'Define research governance: who can run what, ethics, consent',
      'Scale research by enabling product managers and designers to self-serve',
    ],
  },
  {
    slug: 'uxr-measuring-ux',
    title: 'Measuring UX Quality & Return on Research',
    description:
      'Quantify UX improvements and demonstrate the ROI of UX research to stakeholders.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the System Usability Scale (SUS) for benchmark usability scoring',
      'Use the Single Ease Question (SEQ) and SUPR-Q for task measurement',
      'Track UX quality metrics over time with a UX scorecard',
      'Calculate the ROI of UX research: cost of errors found vs cost of fixing post-launch',
      'Build a UX metrics dashboard that connects to business outcomes',
    ],
  },
  {
    slug: 'uxr-participatory-design',
    title: 'Participatory Design & Co-Creation',
    description:
      'Involve users directly in the design process through co-creation workshops and participatory design sessions.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design and facilitate a co-creation workshop with users',
      'Apply participatory design techniques: card-based design, paper prototyping with users',
      'Use design sprints to involve users at every stage',
      'Incorporate co-creation findings into product backlogs',
      'Manage the tension between user input and product vision',
    ],
  },
  {
    slug: 'uxr-mixed-methods',
    title: 'Mixed Methods Research',
    description:
      'Combine qualitative and quantitative research for comprehensive product insights that neither alone can provide.',
    level: 'ADVANCED',
    order: 17,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a mixed-methods study: qualitative insight + quantitative validation',
      'Use analytics data to form hypotheses for qualitative investigation',
      'Triangulate findings across research methods for confidence',
      'Apply sequential and concurrent mixed-method designs',
      'Present mixed-method research findings to executive stakeholders',
    ],
  },
];
