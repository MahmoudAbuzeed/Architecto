import type { TopicConfig } from './topics.config';

export const SAFE_TOPICS: TopicConfig[] = [
  {
    slug: 'safe-pi-planning',
    title: 'PI Planning Essentials',
    description:
      'Learn how to plan, facilitate, and execute a Program Increment (PI) Planning event that aligns multiple Agile teams around a shared mission and objectives.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the purpose and structure of a PI Planning event including pre-planning, day one, and day two activities',
      'Define PI Objectives and distinguish committed from uncommitted objectives',
      'Identify the key roles in PI Planning: Release Train Engineer, Product Management, System Architect, and team representatives',
      'Create a program board that visualizes features, dependencies, and milestones across teams',
      'Apply confidence voting to assess team alignment and surface risks before the PI begins',
    ],
  },
  {
    slug: 'safe-core-values',
    title: 'SAFe Core Values & Principles',
    description:
      'Understand the foundational values and Lean-Agile principles that underpin the Scaled Agile Framework. These principles guide decision-making at every level of the organization.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the four SAFe Core Values: alignment, built-in quality, transparency, and program execution',
      'Explain the ten SAFe Lean-Agile Principles and how they derive from Lean thinking, systems thinking, and Agile development',
      'Apply the concept of decentralized decision-making to determine which decisions should be made locally vs centrally',
      'Identify how economic sequencing (WSJF) drives prioritization at every level of the framework',
    ],
  },
  {
    slug: 'safe-team-level',
    title: 'SAFe Team Level Practices',
    description:
      'Explore how individual Agile teams operate within the SAFe framework, including iteration execution, team backlogs, and built-in quality practices that feed into the larger ART cadence.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Describe the SAFe team-level events: iteration planning, daily stand-up, iteration review, and iteration retrospective',
      'Explain how team backlogs are populated from the ART backlog and how features decompose into stories',
      'Apply built-in quality practices including continuous integration, test-driven development, and collective ownership at the team level',
      'Distinguish SAFe team roles — Scrum Master, Product Owner, and developers — from their ART-level counterparts',
    ],
  },
  {
    slug: 'safe-iteration-execution',
    title: 'Iteration Execution in SAFe',
    description:
      'Master the mechanics of executing iterations within a Program Increment, including the Innovation and Planning (IP) iteration and how teams synchronize their delivery cadence.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Plan and execute a two-week iteration that contributes to PI Objectives and the overall ART mission',
      'Explain the purpose of the Innovation and Planning (IP) iteration for exploration, infrastructure, and PI Planning preparation',
      'Apply the iteration cadence to synchronize cross-team delivery and enable reliable inspect-and-adapt cycles',
      'Use iteration metrics — velocity, say/do ratio, and stories accepted — to track progress toward PI Objectives',
    ],
  },
  {
    slug: 'safe-agile-release-trains',
    title: 'Agile Release Trains',
    description:
      'Understand the Agile Release Train (ART) as the primary value delivery mechanism in SAFe — its structure, roles, events, and how it coordinates multiple teams toward continuous delivery.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Describe the Agile Release Train structure and how it organizes 50-125 people around a single value stream',
      'Distinguish the ART-level roles: Release Train Engineer, Product Management, and System Architect from team-level roles',
      'Apply the Inspect and Adapt event to drive relentless improvement at the ART level using quantitative metrics',
      'Coordinate cross-team dependencies using Scrum of Scrums, PO Sync, and the ART Sync meeting cadence',
      'Measure ART performance using flow metrics, PI predictability, and feature cycle time',
    ],
  },
  {
    slug: 'safe-value-streams',
    title: 'Value Streams & ARTs Alignment',
    description:
      'Learn how to identify, map, and organize around value streams to optimize the flow of value from concept to cash. Understand how ARTs align to operational and development value streams.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish operational value streams from development value streams and map both for your organization',
      'Apply value stream mapping techniques to identify delays, handoffs, and bottlenecks in the flow of work',
      'Organize ARTs around value streams rather than functional silos to reduce dependencies and increase autonomy',
      'Evaluate when a single ART is sufficient vs when a Solution Train is needed for large multi-ART solutions',
    ],
  },
  {
    slug: 'safe-wsjf-prioritization',
    title: 'WSJF Prioritization',
    description:
      'Apply Weighted Shortest Job First (WSJF) to make economically optimal sequencing decisions for features and epics, balancing cost of delay against job size to maximize value delivery.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Calculate WSJF scores using the three components of cost of delay: user-business value, time criticality, and risk reduction/opportunity enablement',
      'Facilitate a WSJF prioritization session with Product Management and stakeholders to rank features objectively',
      'Apply relative estimation techniques for both cost of delay and job size to avoid analysis paralysis',
      'Identify common WSJF pitfalls including gaming scores, anchoring bias, and conflating urgency with importance',
      'Use WSJF at multiple levels — team backlog, ART backlog, and portfolio backlog — for consistent economic decision-making',
    ],
  },
  {
    slug: 'safe-portfolio-agility',
    title: 'Lean Portfolio Management',
    description:
      'Apply Lean Portfolio Management to connect strategy to execution — fund value streams, govern with guardrails, and optimize the flow of strategic initiatives across the enterprise.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Shift from project-based funding to Lean budgeting with value stream funding and guardrails',
      'Define and manage Strategic Themes that connect enterprise strategy to portfolio execution',
      'Apply portfolio Kanban to visualize, prioritize, and limit WIP for epics across the portfolio',
      'Establish Lean governance with participatory budgeting and decentralized decision-making',
      'Measure portfolio performance using Lean-Agile metrics including flow distribution, time-to-market, and innovation accounting',
    ],
  },
  {
    slug: 'safe-solution-train',
    title: 'Solution Trains & Large Solutions',
    description:
      'Coordinate multiple ARTs to deliver large, complex solutions using the Solution Train construct. Manage suppliers, subsystems, and cross-ART integration in regulated or hardware-software environments.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Describe the Solution Train structure and its key roles: Solution Train Engineer, Solution Management, and Solution Architect',
      'Facilitate Pre-PI Planning and Post-PI Planning events to align multiple ARTs around a shared solution vision',
      'Apply solution Kanban and solution intent to manage capabilities and enablers across the Solution Train',
      'Coordinate with external suppliers and manage compliance requirements within the large solution context',
      'Evaluate solution-level metrics including integration frequency, solution demo cadence, and cross-ART dependency resolution time',
    ],
  },
  {
    slug: 'safe-continuous-learning',
    title: 'SAFe Continuous Learning Culture',
    description:
      'Build a continuous learning culture across the enterprise using SAFe principles — foster innovation, enable relentless improvement, and measure organizational agility maturity.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design an organizational learning strategy using the three dimensions: learning organization, innovation culture, and relentless improvement',
      'Apply the SAFe Measure and Grow framework to assess and advance organizational agility across competencies',
      'Establish Communities of Practice that share knowledge, patterns, and innovations across ARTs and value streams',
      'Implement innovation accounting to fund and evaluate exploratory initiatives alongside sustaining work',
      'Create a transformation roadmap that sequences SAFe adoption from Essential through Portfolio and Large Solution configurations',
    ],
  },
  {
    slug: 'safe-continuous-delivery-pipeline',
    title: 'Continuous Delivery Pipeline & DevOps',
    description:
      'Build the SAFe Continuous Delivery Pipeline across continuous exploration, continuous integration, continuous deployment, and release on demand, supported by a CALMR DevOps approach.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Describe the four elements of the Continuous Delivery Pipeline — continuous exploration, continuous integration, continuous deployment, and release on demand — and how they enable flow',
      'Apply the CALMR approach (Culture, Automation, Lean flow, Measurement, Recovery) to guide a DevOps transformation across an ART',
      'Decouple deployment from release using feature toggles, dark launches, and canary releases to reduce release risk',
      'Measure pipeline health with DORA metrics — deployment frequency, lead time for changes, change failure rate, and mean time to restore',
      "Judge when release on demand should be continuous versus batched, weighing market timing, compliance, and customer readiness rather than defaulting to ship-everything",
    ],
  },
  {
    slug: 'safe-system-demo',
    title: 'The System Demo',
    description:
      'Run an effective System Demo at the end of every iteration to show integrated, working value from the full ART and gather objective stakeholder feedback that drives the next iteration.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish the System Demo from team-level iteration reviews and the PI System Demo in terms of scope, audience, and cadence',
      'Facilitate a System Demo from a staging environment that integrates all teams\' work to provide an objective measure of ART progress',
      'Capture and triage stakeholder feedback into the ART backlog so it informs backlog refinement and the next iteration',
      'Apply the System Demo as a flow metric, using demo readiness and integration frequency to surface integration debt early',
      "Decide when a feature is genuinely demo-ready versus when showing partial work would mislead stakeholders, and defer accordingly",
    ],
  },
];
