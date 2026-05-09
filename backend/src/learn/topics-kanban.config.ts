import type { TopicConfig } from './topics.config';

export const KANBAN_TOPICS: TopicConfig[] = [
  {
    slug: 'kanban-fundamentals',
    title: 'Kanban Fundamentals',
    description:
      'Understand the Kanban Method — its principles, practices, and how it differs from Scrum.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the 4 foundational Kanban principles',
      'Describe the 6 core Kanban practices',
      'Distinguish Kanban (method) from Scrum (framework)',
      'Understand why Kanban starts with the current process',
      'Identify the primary problems Kanban solves: work overload, unpredictability, long lead times',
    ],
  },
  {
    slug: 'kanban-board-design',
    title: 'Designing a Kanban Board',
    description:
      'Design a Kanban board that visualizes real workflow, not an idealized process.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      "Map your team's actual workflow stages to board columns",
      'Add buffer, queue, and blocked columns for real-world flows',
      'Define explicit policies for each column (entry and exit criteria)',
      'Design swimlanes for classes of service or request types',
      'Avoid common board design mistakes: too many columns, ignoring queue stages',
    ],
  },
  {
    slug: 'kanban-wip-limits',
    title: 'WIP Limits',
    description:
      'Apply Work-In-Progress limits to improve flow, reduce context switching, and surface bottlenecks.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      "Explain why limiting WIP improves throughput (Little's Law)",
      'Set initial WIP limits using current team capacity',
      'Apply WIP limits by person, column, or team',
      'Recognize the difference between a WIP limit breach and a blocked item',
      'Adjust WIP limits based on flow data over time',
    ],
  },
  {
    slug: 'kanban-classes-of-service',
    title: 'Classes of Service',
    description:
      'Categorize work by urgency and business risk to make scheduling decisions explicit and fair.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define 4 classes of service: Expedite, Fixed Date, Standard, Intangible',
      'Apply Cost of Delay as the basis for classes of service',
      'Assign visual signals (swimlane, card color) to each class',
      'Define explicit policies for each class: queue limits, SLAs',
      'Use classes of service to handle interruptions without chaos',
    ],
  },
  {
    slug: 'kanban-flow-metrics',
    title: 'Flow Metrics',
    description:
      'Measure and improve flow using cycle time, throughput, and work item age.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Calculate cycle time from commitment to delivery',
      'Calculate lead time from customer request to delivery',
      'Measure throughput (items per week/sprint)',
      "Calculate WIP using Little's Law: Lead Time = WIP ÷ Throughput",
      'Identify and diagnose flow inefficiency using work item age',
    ],
  },
  {
    slug: 'kanban-cfd',
    title: 'Cumulative Flow Diagrams',
    description:
      'Read and interpret Cumulative Flow Diagrams (CFDs) to diagnose bottlenecks and forecast delivery.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Read a CFD: understand what each band represents',
      'Identify bottlenecks from CFD band widening',
      'Spot starvation and flooding patterns in a CFD',
      'Use the CFD to forecast a completion date for a batch of items',
      'Detect stopped work and queue buildup from CFD shape',
    ],
  },
  {
    slug: 'kanban-monte-carlo',
    title: 'Monte Carlo Forecasting',
    description:
      'Use Monte Carlo simulation to give probabilistic delivery forecasts instead of point estimates.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why probabilistic forecasting beats story point estimation',
      'Apply Monte Carlo simulation using throughput history',
      'Produce a "how many items by date X?" forecast with confidence %',
      'Produce a "when will N items be done?" forecast with confidence %',
      'Communicate probabilistic forecasts to stakeholders used to fixed dates',
    ],
  },
  {
    slug: 'kanban-cadences',
    title: 'Kanban Cadences',
    description:
      'Design the seven Kanban cadences — regular meeting rhythms that keep flow and strategy in sync.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Describe the 7 Kanban cadences: Standup, Replenishment, Queue Replenishment, Kanban, Delivery Planning, Operations Review, Strategy Review',
      'Design a cadence calendar appropriate for team size and context',
      'Facilitate a Replenishment Meeting to pull new work into the system',
      'Facilitate a Kanban Meeting (daily standup focusing on flow, not people)',
      'Run an Operations Review with stakeholders using flow metrics',
    ],
  },
  {
    slug: 'kanban-policies',
    title: 'Explicit Policies',
    description:
      'Define and evolve explicit work policies that make team decisions consistent, fair, and improvable.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define explicit entry and exit criteria for each workflow stage',
      'Create a Definition of Done appropriate for Kanban delivery',
      'Document blocker escalation policies',
      'Write class-of-service policies that all team members understand',
      'Use policy violations as triggers for process improvement, not blame',
    ],
  },
  {
    slug: 'kanban-scrumban',
    title: 'Scrumban: Combining Scrum and Kanban',
    description:
      'Apply Kanban flow practices within Scrum to get the best of both frameworks.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Understand why teams adopt Scrumban (transition or permanent hybrid)',
      'Apply WIP limits within a Sprint Kanban board',
      'Add Kanban replenishment to replace or augment Sprint Planning',
      'Use flow metrics alongside Sprint velocity for planning',
      'Know when a team should fully transition from Scrum to Kanban',
    ],
  },
  {
    slug: 'kanban-portfolio',
    title: 'Portfolio Kanban',
    description:
      'Apply Kanban at the portfolio level to manage strategic initiatives, program dependencies, and investment decisions.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a Portfolio Kanban board for strategic initiatives',
      'Apply WIP limits and classes of service at portfolio level',
      'Measure portfolio flow with lead time and throughput across programs',
      'Integrate Portfolio Kanban with SAFe or LeSS portfolio management',
      'Use Portfolio Kanban to make portfolio prioritization decisions visually',
    ],
  },
  {
    slug: 'kanban-maturity-model',
    title: 'Kanban Maturity Model (KMM)',
    description:
      "Assess and evolve your team's Kanban practice using the Kanban Maturity Model.",
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Describe the 6 KMM levels from 0 (Oblivious) to 5 (Extreme Agility)',
      'Assess your team or organization at the current KMM level',
      'Identify the next-level practices to adopt for improvement',
      'Apply KMM as a coaching tool for organizational Kanban evolution',
      'Connect KMM levels to business outcome improvements',
    ],
  },
];
