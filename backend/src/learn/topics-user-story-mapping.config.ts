import type { TopicConfig } from './topics.config';

export const USER_STORY_MAPPING_TOPICS: TopicConfig[] = [
  {
    slug: 'usm-backbone-and-activities',
    title: 'Story Map Backbone & User Activities',
    description:
      "Learn the fundamentals of Jeff Patton's User Story Mapping technique. Understand how to lay out the narrative backbone of user activities and tasks that form the top-level structure of a story map, providing a shared understanding of the user journey.",
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the purpose of a user story map and how it differs from a flat product backlog',
      'Identify user activities (big goals) and decompose them into sequential user tasks',
      'Arrange tasks left-to-right in narrative flow to form the story map backbone',
      'Add user story details beneath each task to represent specific interactions and variations',
      'Facilitate a collaborative story mapping workshop with cross-functional team members',
    ],
  },
  {
    slug: 'usm-walking-skeleton',
    title: 'Walking Skeleton & Minimum Viable Slice',
    description:
      'Learn how to use story maps to identify the thinnest possible end-to-end slice of functionality: the walking skeleton. Understand how this concept enables early validation, architectural risk reduction, and faster feedback loops.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define a walking skeleton as the thinnest end-to-end implementation that exercises all architectural layers',
      'Draw a horizontal slice across the story map that represents the minimum viable product experience',
      'Evaluate trade-offs between scope, learning, and technical risk when selecting the walking skeleton',
      'Use the walking skeleton to validate architectural decisions and integration points early in development',
      'Iterate on the walking skeleton by progressively adding slices informed by user feedback and discovery',
    ],
  },
  {
    slug: 'usm-release-slicing',
    title: 'Release Slicing & Incremental Delivery',
    description:
      'Master the art of slicing a story map into meaningful, deliverable releases. Learn strategies for grouping stories into release slices that maximize user value, manage risk, and enable continuous delivery with each increment building on the last.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Slice a story map into multiple horizontal release lines based on user outcome and business value',
      'Apply the "necessary vs. nice-to-have" lens to determine which stories belong in each release',
      'Balance release slices across technical feasibility, user value, and learning objectives',
      'Communicate release plans derived from story maps to stakeholders with clear value propositions per slice',
      'Integrate story map release slicing with continuous delivery pipelines and sprint planning cycles',
    ],
  },
  {
    slug: 'usm-personas-and-journeys',
    title: 'Personas & Journey Mapping for Story Maps',
    description:
      'Learn how to ground your story maps in well-researched user personas and journey maps. Understand how to create personas from research data, map their end-to-end journeys, and use these artifacts as the foundation for building accurate story maps.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create research-backed personas that capture user goals, behaviors, pain points, and context',
      'Map the end-to-end user journey including touchpoints, emotions, and pain points for each persona',
      'Translate journey map stages into story map activities and tasks for a seamless connection',
      'Handle multiple personas by layering or splitting story maps to represent different user journeys',
    ],
  },
  {
    slug: 'usm-writing-effective-stories',
    title: 'Writing Effective User Stories',
    description:
      'Master the craft of writing user stories that are clear, testable, and valuable. Learn story formats, acceptance criteria, splitting techniques, and the INVEST criteria to ensure your stories are ready for development and deliver real user value.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write user stories in the standard format: "As a [user], I want [goal], so that [benefit]"',
      'Apply the INVEST criteria (Independent, Negotiable, Valuable, Estimable, Small, Testable) to evaluate story quality',
      'Write clear acceptance criteria using Given-When-Then or checklist formats',
      'Split large stories into smaller, independently deliverable stories while preserving user value',
    ],
  },
  {
    slug: 'usm-facilitation-techniques',
    title: 'Story Mapping Workshop Facilitation',
    description:
      'Develop the facilitation skills needed to run effective story mapping workshops. Learn how to prepare, set the right scope, manage group dynamics, handle disagreements, and produce a story map that the whole team owns and understands.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Plan a story mapping workshop including participant selection, pre-work, materials, and time allocation',
      'Set clear scope boundaries at the start of the session to prevent the map from growing uncontrollably',
      'Facilitate group discussions that surface diverse perspectives while keeping the session on track',
      'Handle common workshop challenges like dominant voices, scope creep, and analysis paralysis',
    ],
  },
  {
    slug: 'usm-story-splitting-patterns',
    title: 'Story Splitting Patterns & Techniques',
    description:
      'Deep dive into advanced story splitting patterns that help teams break down complex features into thin, valuable slices. Learn workflow steps, business rule variations, data variations, and other splitting heuristics that maintain end-to-end coherence.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the nine common story splitting patterns: workflow steps, business rules, happy/unhappy paths, data variations, and more',
      'Identify stories on the map that are too large and select the best splitting strategy for each',
      'Ensure each split story still delivers end-to-end user value rather than creating partial technical layers',
      'Use story splitting to expose hidden complexity and reduce estimation uncertainty',
      'Practice splitting stories in a collaborative team exercise and validate splits against INVEST criteria',
    ],
  },
  {
    slug: 'usm-discovery-integration',
    title: 'Integrating Story Maps with Product Discovery',
    description:
      'Connect story mapping with continuous product discovery practices. Learn how to update story maps based on discovery findings, use maps to identify knowledge gaps that need research, and maintain story maps as living documents throughout the product lifecycle.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use story maps to identify assumptions and knowledge gaps that should be explored through discovery',
      'Update story maps iteratively as new customer insights emerge from interviews, tests, and analytics',
      'Annotate story maps with confidence levels, open questions, and links to discovery evidence',
      'Integrate story mapping sessions into the continuous discovery cadence alongside opportunity solution trees',
      'Use the story map as a shared artifact that bridges discovery insights and delivery planning',
    ],
  },
  {
    slug: 'usm-remote-and-digital',
    title: 'Remote & Digital Story Mapping',
    description:
      'Adapt story mapping practices for distributed teams using digital collaboration tools. Learn techniques for running effective remote story mapping sessions, choosing the right tools, and maintaining engagement and collaboration quality in virtual settings.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Select and configure digital tools (Miro, FigJam, Mural) for effective remote story mapping sessions',
      'Design remote workshop agendas that account for screen fatigue, time zones, and reduced nonverbal cues',
      'Use asynchronous pre-work and follow-up activities to maximize the value of synchronous mapping time',
      'Maintain a persistent digital story map that serves as a living reference for the entire team',
      'Facilitate hybrid (in-person + remote) story mapping sessions with equitable participation for all attendees',
    ],
  },
  {
    slug: 'usm-scaling-story-maps',
    title: 'Scaling Story Maps for Large Products',
    description:
      'Apply story mapping techniques to large, complex products with multiple teams, personas, and feature areas. Learn how to create hierarchical story maps, coordinate across teams, and manage the complexity of mapping enterprise-scale products.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Create hierarchical story maps with high-level epic maps feeding into detailed feature-level maps',
      'Coordinate story mapping across multiple teams working on different areas of a shared product',
      'Manage story map complexity by using zoom levels, filters, and modular sub-maps for different product areas',
      'Connect story maps to portfolio-level roadmaps so strategic themes flow down to team-level delivery plans',
      'Establish governance practices for maintaining story map consistency and currency across a large organization',
    ],
  },
  {
    slug: 'usm-prioritization-frameworks',
    title: 'Prioritizing Story Map Slices with WSJF, RICE & Kano',
    description:
      'Apply structured prioritization frameworks to decide which story map slices to build first. Learn how WSJF, RICE, MoSCoW, and the Kano model produce different rankings, and develop judgment about which framework fits a given product context.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate Weighted Shortest Job First (WSJF) scores using cost of delay over job size to sequence slices',
      'Rank stories with the RICE model (Reach, Impact, Confidence, Effort) and interpret confidence as a discount factor',
      'Classify features with the Kano model into basic, performance, and delighter categories to balance a release',
      'Distinguish when MoSCoW is appropriate for fixed-deadline commitments versus when WSJF better fits continuous flow',
      "Recognize when quantitative scoring masks real uncertainty and a discovery spike beats a prioritization number",
    ],
  },
  {
    slug: 'usm-outcome-mapping-and-validation',
    title: 'Outcome-Based Mapping & Slice Validation',
    description:
      'Tie story map slices to measurable user and business outcomes rather than output. Learn to attach leading and lagging metrics to slices, define success thresholds before building, and validate whether a delivered slice actually moved the intended metric.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Frame each release slice around a target outcome using the North Star Metric and supporting input metrics',
      'Define leading versus lagging indicators for a slice and set explicit success thresholds before development starts',
      "Apply pirate metrics (AARRR) or HEART to choose the right signal for the slice's stage in the user journey",
      'Design a lightweight experiment or A/B test to validate whether a delivered slice changed the target metric',
      'Decide when to persevere, iterate, or remove a slice based on validated learning rather than effort sunk into it',
    ],
  },
];
