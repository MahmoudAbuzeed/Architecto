import type { TopicConfig } from './topics.config';

export const SPRINT_PLANNING_TOPICS: TopicConfig[] = [
  {
    slug: 'sp-capacity-planning',
    title: 'Sprint Capacity Planning',
    description:
      'Learn how to calculate team capacity, account for holidays and absences, and set realistic sprint goals that teams can actually deliver on.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Calculate team capacity using available hours, focus factor, and historical data',
      'Account for planned time off, meetings, and non-sprint work when determining sprint capacity',
      'Distinguish between capacity-based and velocity-based planning and know when to use each',
      'Set a Sprint Goal that provides focus and flexibility without over-committing the team',
      'Identify the warning signs of overcommitment and apply buffers for uncertainty and unplanned work',
    ],
  },
  {
    slug: 'sp-backlog-refinement',
    title: 'Backlog Refinement Essentials',
    description:
      'Understand how effective backlog refinement before sprint planning ensures stories are ready, well-understood, and appropriately sized for the upcoming sprint.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define the Definition of Ready and use it as a checklist before pulling stories into sprint planning',
      'Facilitate a refinement session that clarifies requirements, surfaces unknowns, and resolves ambiguity',
      'Apply the three amigos technique — developer, tester, and Product Owner — to validate story understanding',
      'Estimate the right amount of refinement work per sprint (typically 10% of team capacity) to maintain a healthy ready backlog',
    ],
  },
  {
    slug: 'sp-sprint-goal-setting',
    title: 'Crafting Effective Sprint Goals',
    description:
      'Learn how to define compelling sprint goals that provide direction and coherence to the sprint, enabling the team to make autonomous decisions about scope and implementation trade-offs.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write sprint goals that are outcome-oriented rather than output-oriented, focusing on value delivered',
      'Apply the Sprint Goal as a negotiation tool to enable flexible scope management during the sprint',
      'Distinguish between good sprint goals (focused, measurable, achievable) and anti-pattern goals (lists of stories, vague aspirations)',
      'Use sprint goals to improve stakeholder communication by summarizing sprint intent in one sentence',
      'Evaluate sprint success based on goal achievement rather than solely on story completion percentage',
    ],
  },
  {
    slug: 'sp-planning-meeting',
    title: 'Running the Sprint Planning Meeting',
    description:
      'Facilitate a productive sprint planning meeting from start to finish, covering the two-part structure of what to build and how to build it within the timebox.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Structure sprint planning into Part 1 (what: selecting items from the backlog) and Part 2 (how: task decomposition and design)',
      'Timebox sprint planning appropriately — two hours per sprint week — and keep the meeting focused',
      'Facilitate the conversation between the Product Owner presenting priorities and the development team committing to work',
      'Produce a sprint backlog with decomposed tasks, identified dependencies, and a clear sprint goal as output',
    ],
  },
  {
    slug: 'sp-story-breakdown',
    title: 'Breaking Down User Stories',
    description:
      'Master the art of decomposing epics and large stories into small, valuable, independently deliverable slices that fit within a single sprint.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply vertical slicing to break features into thin end-to-end slices instead of horizontal technical layers',
      'Use the INVEST criteria to validate that each story is Independent, Negotiable, Valuable, Estimable, Small, and Testable',
      'Apply nine splitting patterns: workflow steps, business rules, data variations, operations, personas, interfaces, defer performance, spike, and happy/unhappy paths',
      'Write clear acceptance criteria using Given-When-Then format that defines done without prescribing implementation',
      'Identify and handle stories that resist splitting — spikes, infrastructure, and cross-cutting concerns',
    ],
  },
  {
    slug: 'sp-dependency-management',
    title: 'Sprint Dependency Management',
    description:
      'Identify and manage dependencies during sprint planning to prevent blocked work, coordinate across teams, and ensure smooth execution throughout the sprint.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify internal dependencies (within the team), external dependencies (other teams or vendors), and technical dependencies during planning',
      'Visualize dependencies using a dependency board or matrix to assess risk and plan mitigation strategies',
      'Apply strategies to reduce dependencies: story sequencing, pairing, pre-work in prior sprints, and API contract agreements',
      'Coordinate cross-team dependencies through Scrum of Scrums, integration points, and shared sprint reviews',
      'Escalate unresolvable dependencies early with clear impact assessment and proposed alternatives',
    ],
  },
  {
    slug: 'sp-risk-and-uncertainty',
    title: 'Planning Under Uncertainty',
    description:
      'Apply techniques for effective sprint planning when requirements are unclear, technical unknowns exist, or external factors introduce risk into the sprint forecast.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use timeboxed spikes to investigate technical unknowns and feed results into future sprint planning',
      'Apply risk-adjusted planning by categorizing stories as high-confidence vs speculative and sequencing accordingly',
      'Build slack into the sprint plan using stretch goals and buffer stories to handle unexpected work without derailing the sprint goal',
      'Identify and communicate planning assumptions explicitly so the team can react quickly when assumptions prove wrong',
      'Apply the confidence spectrum (high, medium, low) to sprint forecasts and communicate uncertainty ranges to stakeholders',
    ],
  },
  {
    slug: 'sp-estimation-techniques',
    title: 'Agile Estimation Techniques',
    description:
      'Compare and apply multiple estimation techniques — story points, T-shirt sizing, Monte Carlo simulation, and #NoEstimates — to make better forecasting decisions.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Planning Poker with the modified Fibonacci sequence to reach consensus estimates efficiently',
      'Use reference story calibration to anchor the team on a shared understanding of relative sizing',
      'Apply probabilistic forecasting with Monte Carlo simulation using historical throughput data',
      'Evaluate when #NoEstimates or right-sizing approaches are more effective than story point estimation',
      'Communicate estimation uncertainty to stakeholders using confidence intervals and range-based forecasts instead of single-point estimates',
    ],
  },
  {
    slug: 'sp-multi-team-planning',
    title: 'Multi-Team Sprint Planning',
    description:
      'Coordinate sprint planning across multiple teams working on a shared product, aligning on integration points, shared components, and cross-team dependencies.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Facilitate a multi-team sprint planning event that aligns shared priorities while preserving team autonomy',
      'Design integration points and contracts between teams to enable parallel development without merge conflicts',
      'Apply the Nexus or LeSS sprint planning approach to coordinate up to nine teams on a single product backlog',
      'Resolve cross-team resource contention for shared specialists, environments, or infrastructure during planning',
      'Measure multi-team planning effectiveness using dependency resolution rate and cross-team blocker frequency',
    ],
  },
  {
    slug: 'sp-continuous-improvement',
    title: 'Improving Sprint Planning Over Time',
    description:
      'Analyze sprint planning effectiveness using data and team feedback, then apply targeted improvements to make planning sessions more accurate, efficient, and engaging.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Measure sprint planning accuracy by comparing planned vs actual delivery and tracking commitment reliability over time',
      'Analyze patterns in sprint planning failures — scope creep, underestimation, unclear requirements — and address root causes',
      'Apply A/B experimentation to sprint planning techniques (e.g., mob estimation vs Planning Poker) and measure which yields better outcomes',
      'Design a sprint planning maturity model from ad-hoc planning through optimized forecasting with probabilistic methods',
      'Use retrospective data to identify and implement one targeted improvement to the planning process each quarter',
    ],
  },
  {
    slug: 'sp-definition-of-done',
    title: 'Definition of Done in Sprint Planning',
    description:
      'Establish a shared Definition of Done that makes sprint commitments unambiguous, and learn how to factor done-criteria work into capacity so teams stop carrying hidden completion debt.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish the Definition of Done from acceptance criteria and the Definition of Ready, and explain why each operates at a different scope',
      'Build a Definition of Done checklist that covers code review, testing, documentation, and deployment so planning estimates include the full cost of "done"',
      'Account for Definition of Done activities in capacity planning to avoid the trap of estimating only happy-path coding effort',
      'Apply distinct Definition of Done levels for story, sprint, and release to clarify what increments are potentially shippable',
      "Recognize when an evolving or aspirational Definition of Done helps a maturing team versus when it just masks unfinished work and inflates carryover",
    ],
  },
  {
    slug: 'sp-prioritization-frameworks',
    title: 'Prioritization Frameworks for Sprint Selection',
    description:
      'Apply value-based prioritization frameworks during sprint planning to decide which backlog items earn a place in the sprint, balancing business value, effort, and risk against the sprint goal.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply WSJF (Weighted Shortest Job First) by scoring Cost of Delay against job size to sequence backlog items economically',
      'Use the MoSCoW method (Must, Should, Could, Won\'t) to protect the sprint goal while leaving negotiable scope',
      'Compare value-versus-effort matrix prioritization with RICE scoring and choose the right tool for the decision at hand',
      'Translate prioritization outputs into concrete sprint selection that respects capacity and the Product Owner\'s ordering authority',
      "Recognize when prioritization frameworks add false precision and a quick stakeholder conversation is the better call",
    ],
  },
];
