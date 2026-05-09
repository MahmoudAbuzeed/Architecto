import type { TopicConfig } from './topics.config';

export const UX_DESIGN_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────
  {
    slug: 'uxd-foundations',
    title: 'UX Design Foundations',
    description:
      'Understand the core principles of user experience design, the UX process, and how UX fits within product development.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define user experience and its key components',
      'Understand the double diamond design process',
      'Differentiate between UX, UI, and product design roles',
      'Identify the stages of user-centered design',
    ],
  },
  {
    slug: 'uxd-design-thinking',
    title: 'Design Thinking Process',
    description:
      'Apply the five-stage design thinking framework (empathize, define, ideate, prototype, test) to solve user problems creatively.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 35,
    learningObjectives: [
      'Conduct empathy exercises and user observations',
      'Define problem statements using How Might We format',
      'Facilitate ideation sessions with diverse techniques',
      'Plan rapid prototype-and-test cycles',
    ],
  },
  {
    slug: 'uxd-user-flows',
    title: 'User Flows & Task Analysis',
    description:
      'Map user journeys and task flows to understand how users navigate through a product to accomplish their goals.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create task flow diagrams for key user scenarios',
      'Identify decision points and error paths in flows',
      'Analyze task complexity and simplification opportunities',
      'Map happy paths and edge cases',
    ],
  },
  {
    slug: 'uxd-wireframing',
    title: 'Wireframing Techniques',
    description:
      'Create low and mid-fidelity wireframes to explore layout options, content hierarchy, and interaction patterns quickly.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Sketch rapid wireframes by hand for early exploration',
      'Create digital wireframes with proper content hierarchy',
      'Annotate wireframes for developer and stakeholder communication',
      'Iterate on wireframes based on feedback efficiently',
    ],
  },
  {
    slug: 'uxd-prototyping-basics',
    title: 'Prototyping Basics',
    description:
      'Build interactive prototypes to test and validate design ideas before investing in full development.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Choose the right fidelity level for different testing goals',
      'Create clickable prototypes in Figma or similar tools',
      'Design prototype flows that test specific hypotheses',
      'Use prototypes to communicate design intent to stakeholders',
    ],
  },
  {
    slug: 'uxd-information-architecture',
    title: 'Information Architecture',
    description:
      'Organize and structure content so users can find what they need through clear labeling, grouping, and navigation systems.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply IA principles: organization, labeling, navigation, search',
      'Create site maps and content inventories',
      'Design clear taxonomy and categorization systems',
      'Validate IA decisions with tree testing and card sorting',
    ],
  },
  {
    slug: 'uxd-heuristic-evaluation',
    title: 'Heuristic Evaluation',
    description:
      'Evaluate interfaces against established usability heuristics to identify issues without user testing.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      "Apply Nielsen's 10 usability heuristics systematically",
      'Rate severity of usability issues found',
      'Document heuristic evaluation findings effectively',
      'Combine heuristic evaluation with other evaluation methods',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────
  {
    slug: 'uxd-advanced-prototyping',
    title: 'Advanced Prototyping',
    description:
      'Create high-fidelity interactive prototypes with realistic data, animations, and conditional logic for thorough user testing.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build prototypes with component variants and states',
      'Add realistic animations and transitions',
      'Use conditional logic and variables in prototypes',
      'Design prototypes for both usability testing and stakeholder demos',
    ],
  },
  {
    slug: 'uxd-ux-writing',
    title: 'Content Strategy & UX Writing',
    description:
      'Write clear, concise, and helpful interface copy including buttons, error messages, onboarding flows, and microcopy.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write action-oriented button labels and CTAs',
      'Craft helpful error messages that guide recovery',
      'Design content-first interfaces where copy drives layout',
      'Create a voice and tone guide for product copy',
    ],
  },
  {
    slug: 'uxd-cross-functional-collab',
    title: 'Cross-Functional Collaboration',
    description:
      'Work effectively with engineers, product managers, and stakeholders to deliver user-centered products.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Facilitate design workshops with cross-functional teams',
      'Create effective design specs for developer handoff',
      'Present design decisions with data and user evidence',
      'Navigate trade-offs between ideal UX and technical constraints',
    ],
  },
  {
    slug: 'uxd-mobile-ux-patterns',
    title: 'Mobile UX Patterns',
    description:
      'Design mobile-native experiences using platform-specific patterns, gestures, and progressive disclosure techniques.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply iOS Human Interface and Material Design guidelines',
      'Design for thumb zones and reachability',
      'Implement bottom sheets, action sheets, and contextual menus',
      'Handle mobile-specific constraints (connectivity, interruptions)',
    ],
  },
  {
    slug: 'uxd-onboarding-ux',
    title: 'Onboarding & First-Run UX',
    description:
      'Design onboarding experiences that help new users understand value quickly, set up accounts, and complete key actions.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design progressive onboarding that avoids information overload',
      'Create first-run experiences that drive activation',
      'Use tooltips, coachmarks, and contextual help appropriately',
      'Measure onboarding effectiveness with completion and activation metrics',
    ],
  },
  {
    slug: 'uxd-persuasive-design',
    title: 'Persuasive Design & Behavioral Nudges',
    description:
      'Apply behavioral psychology principles ethically to influence user behavior, increase engagement, and drive conversions.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      "Apply Cialdini's principles of persuasion to UI design",
      'Design ethical nudges that align with user goals',
      'Use social proof, scarcity, and anchoring thoughtfully',
      'Distinguish between persuasion and dark patterns',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────
  {
    slug: 'uxd-enterprise-ux',
    title: 'Enterprise UX Design',
    description:
      'Design complex enterprise applications with dense data, multiple user roles, and sophisticated workflows.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design for power users with keyboard shortcuts and bulk actions',
      'Handle complex data tables with filtering, sorting, and export',
      'Design role-based interfaces with appropriate permissions',
      'Balance feature density with learnability',
    ],
  },
  {
    slug: 'uxd-service-design',
    title: 'Service Design & Blueprinting',
    description:
      'Design end-to-end service experiences that span digital and physical touchpoints using service blueprints.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Create service blueprints mapping frontstage and backstage',
      'Identify service failures and moments of truth',
      'Design cross-channel experiences with consistent quality',
      'Map organizational capabilities needed to deliver the service',
    ],
  },
  {
    slug: 'uxd-strategy-roi',
    title: 'UX Strategy & ROI Measurement',
    description:
      'Define UX strategy, set measurable goals, and demonstrate the business value of design investments.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build a UX strategy aligned with business objectives',
      'Define and track UX metrics (SUS, NPS, task success rate)',
      'Calculate ROI of UX improvements using business data',
      'Present UX value to executive stakeholders',
    ],
  },
  {
    slug: 'uxd-inclusive-ethical-design',
    title: 'Inclusive & Ethical Design',
    description:
      'Design products that are inclusive of diverse users and make ethical choices about data, persuasion, and societal impact.',
    level: 'ADVANCED',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply inclusive design principles beyond accessibility compliance',
      'Identify and mitigate bias in design decisions',
      'Recognize and avoid dark patterns and deceptive design',
      'Design with awareness of environmental and social impact',
    ],
  },
];
