import type { TopicConfig } from './topics.config';

export const LEAN_TOPICS: TopicConfig[] = [
  {
    slug: 'lean-thinking',
    title: 'Lean Thinking Fundamentals',
    description:
      'Understand Lean thinking — value, waste, flow, pull, and perfection — and how it applies to software development.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the 5 Lean principles: Value, Value Stream, Flow, Pull, Perfection',
      'Distinguish Lean manufacturing origins from Lean software development',
      "Define value from the customer's perspective",
      'Understand why Lean focuses on the whole system, not individual efficiency',
      'Connect Lean thinking to Agile values and principles',
    ],
  },
  {
    slug: 'lean-seven-wastes',
    title: 'The 7 Wastes in Software Development',
    description:
      'Identify and eliminate the 7 wastes (Muda) adapted from manufacturing to software delivery.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Name and describe the 7 wastes: Defects, Overproduction, Waiting, Non-utilized Talent, Transportation, Inventory, Motion (DOWNTIME)',
      'Identify waste examples in software: unused features, handoff delays, context switching',
      'Distinguish value-added from non-value-added but necessary activities',
      "Run a waste identification exercise on your team's workflow",
      'Prioritize waste elimination by impact on flow and customer value',
    ],
  },
  {
    slug: 'lean-value-stream-mapping',
    title: 'Value Stream Mapping',
    description:
      'Map your end-to-end delivery process to identify bottlenecks, waste, and improvement opportunities.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Draw a current-state value stream map for a software delivery process',
      'Identify process time vs wait time for each workflow step',
      'Calculate the Process Cycle Efficiency (PCE) of your value stream',
      'Identify the biggest waste and bottleneck in the current state',
      'Design a future-state value stream map with improvement targets',
    ],
  },
  {
    slug: 'lean-pull-systems',
    title: 'Pull Systems & Just-In-Time Delivery',
    description:
      'Apply pull thinking to software delivery — work is pulled by demand, not pushed by schedules.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain pull vs push systems in software delivery',
      'Apply the pull principle with Kanban boards and WIP limits',
      'Understand Just-In-Time (JIT) as a software delivery concept',
      'Reduce batch sizes to improve flow and feedback frequency',
      'Apply one-piece flow thinking to software delivery pipelines',
    ],
  },
  {
    slug: 'lean-kaizen',
    title: 'Kaizen: Continuous Improvement',
    description:
      'Apply Kaizen principles to create a culture of continuous, incremental improvement at all levels.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define Kaizen: small, continuous improvements made by everyone',
      'Facilitate a Kaizen event (rapid improvement workshop)',
      'Apply the Plan-Do-Check-Act (PDCA) cycle to improvement experiments',
      'Create a Kaizen culture: psychological safety, learning from failure',
      'Track improvement experiments and their outcomes over time',
    ],
  },
  {
    slug: 'lean-a3-thinking',
    title: 'A3 Problem Solving',
    description:
      'Apply the A3 problem-solving method to diagnose complex problems and design sustainable solutions.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the origin and purpose of A3 thinking in Lean',
      'Complete an A3 template: Background, Current Condition, Goal, Root Cause, Countermeasures, Plan, Follow-up',
      'Apply the 5 Whys within the A3 root cause analysis section',
      'Use A3 as a coaching and mentoring tool for problem owners',
      'Share A3s across teams to build organizational learning',
    ],
  },
  {
    slug: 'lean-5s',
    title: '5S: Workplace Organization',
    description:
      'Apply 5S (Sort, Set, Shine, Standardize, Sustain) to create organized, waste-free team environments — physical and digital.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply 5S: Sort (remove clutter), Set (organize), Shine (clean/standardize), Standardize, Sustain',
      'Translate 5S to digital environments: wikis, codebases, dashboards, CI pipelines',
      "Run a 5S event on a team's digital workspace",
      'Sustain 5S improvements with visual standards and regular audits',
      'Connect 5S to psychological safety and team pride',
    ],
  },
  {
    slug: 'lean-theory-of-constraints',
    title: 'Theory of Constraints',
    description:
      'Apply the Theory of Constraints (TOC) to identify and eliminate the system bottleneck that limits throughput.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain TOC: every system has one constraint that limits throughput',
      'Apply the 5 focusing steps: Identify, Exploit, Subordinate, Elevate, Repeat',
      'Identify the constraint in a software delivery value stream',
      'Distinguish between policy constraints and physical constraints',
      'Apply Drum-Buffer-Rope scheduling in software delivery contexts',
    ],
  },
  {
    slug: 'lean-visual-management',
    title: 'Visual Management & Information Radiators',
    description:
      'Create visual management systems that make team work, status, and problems visible at a glance.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design an information radiator that answers key questions without asking',
      'Apply andon cord thinking: make problems visible immediately',
      'Create visual standards for workflow policies and quality criteria',
      'Build a team dashboard using metrics that matter for flow',
      'Distinguish useful information radiators from noise and vanity metrics',
    ],
  },
  {
    slug: 'lean-lean-startup',
    title: 'Lean Startup & Build-Measure-Learn',
    description:
      'Apply Lean Startup methodology to reduce product risk through rapid experimentation and validated learning.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the Build-Measure-Learn loop for hypothesis-driven development',
      'Define a Minimum Viable Product (MVP) that tests the riskiest assumption',
      'Write a hypothesis in the format: We believe [assumption]. We will test it by [experiment]. We will know we are right if [metric].',
      'Apply pivot vs persevere decision-making after experiment results',
      'Connect Lean Startup to product discovery and Agile delivery',
    ],
  },
  {
    slug: 'lean-transformation',
    title: 'Lean Transformation in Organizations',
    description:
      'Lead an organizational Lean transformation — from waste identification to a sustainable continuous improvement culture.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a Lean transformation strategy: start small, prove value, scale',
      'Build a Lean transformation office (LTO) or center of excellence',
      'Overcome resistance to Lean transformation: management by walking around',
      'Apply Hoshin Kanri (Policy Deployment) to align Lean transformation with strategy',
      'Measure Lean transformation ROI: lead time reduction, cost savings, quality improvement',
    ],
  },
  {
    slug: 'lean-hoshin-kanri',
    title: 'Hoshin Kanri: Strategy Deployment',
    description:
      'Align organizational strategy with daily team work using Hoshin Kanri (Policy Deployment / X-Matrix).',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain Hoshin Kanri as a strategy-to-execution framework',
      'Build an X-Matrix connecting strategy, tactics, metrics, and owners',
      'Apply catchball: iterative top-down and bottom-up goal alignment',
      'Run a monthly Hoshin review to track strategy execution',
      'Connect Hoshin Kanri to OKRs for technology teams',
    ],
  },
];
