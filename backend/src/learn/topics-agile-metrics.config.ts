import type { TopicConfig } from './topics.config';

export const AGILE_METRICS_TOPICS: TopicConfig[] = [
  {
    slug: 'am-velocity-and-burndown',
    title: 'Velocity & Burndown Charts',
    description:
      'Understand velocity and burndown charts as foundational Agile metrics — what they measure, how to interpret them, and the common pitfalls that lead to misuse.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Calculate sprint velocity from completed story points and use it for future sprint capacity planning',
      'Read and interpret burndown charts to identify scope creep, slow starts, and blocked work patterns',
      'Distinguish between sprint burndown and release burndown and know when to use each',
      'Recognize velocity anti-patterns: gaming velocity, cross-team comparison, and treating velocity as a performance target',
      'Apply velocity trends over 3-5 sprints to create realistic release forecasts with confidence ranges',
    ],
  },
  {
    slug: 'am-cumulative-flow',
    title: 'Cumulative Flow Diagrams',
    description:
      'Use cumulative flow diagrams (CFDs) to visualize work in progress, identify bottlenecks, and measure flow efficiency across your team workflow stages.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Read a cumulative flow diagram and identify the meaning of band widths, slopes, and gaps between lines',
      'Detect common workflow problems from CFD patterns: growing WIP, stalled stages, and uneven arrival vs departure rates',
      'Calculate approximate lead time and WIP from a CFD using visual inspection techniques',
      'Use CFDs to evaluate the impact of process changes by comparing before-and-after flow patterns',
    ],
  },
  {
    slug: 'am-wip-limits',
    title: 'Work-in-Progress Limits & Flow Optimization',
    description:
      'Apply WIP limits to constrain concurrent work, reduce context switching, and improve flow predictability. Understand the theory behind WIP limits and how to set them effectively.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain why limiting WIP improves cycle time, quality, and team focus using queuing theory fundamentals',
      'Set initial WIP limits using team size, historical data, and the rule of thumb of n+1 or 2n limits',
      'Identify violations of WIP limits and facilitate team discussions about whether to enforce, adjust, or investigate root causes',
      'Apply column WIP limits, per-person WIP limits, and system-level WIP limits depending on team context',
      'Measure the impact of WIP limit changes on cycle time and throughput over multiple sprints',
    ],
  },
  {
    slug: 'am-sprint-health',
    title: 'Sprint Health Metrics',
    description:
      'Track a balanced set of sprint-level metrics that provide insight into team health, delivery predictability, and quality without creating perverse incentives or metric gaming.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define a balanced sprint health scorecard covering delivery (velocity, commitment reliability), quality (defect rate, test coverage), and team health (happiness index, collaboration rating)',
      'Calculate sprint commitment reliability (say/do ratio) and use it to improve planning accuracy over time',
      'Track escaped defects per sprint as a quality indicator and correlate spikes with root causes',
      'Avoid metric gaming by combining leading and lagging indicators and reviewing metrics as a team rather than as individual performance measures',
    ],
  },
  {
    slug: 'am-flow-metrics',
    title: 'Flow Metrics: Cycle Time, Lead Time & Throughput',
    description:
      'Apply flow-based metrics to measure how quickly and predictably your team delivers value — cycle time, lead time, throughput, and work-in-progress analysis.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish lead time (customer request to delivery) from cycle time (work started to work done) and measure both accurately',
      "Apply Little's Law to understand the relationship between WIP, throughput, and cycle time",
      'Use cycle time scatterplots and histograms to identify process bottlenecks and outliers',
      'Calculate throughput (items completed per time period) as a more reliable forecasting metric than velocity',
      'Apply cumulative flow diagrams to visualize WIP limits, bottlenecks, and flow efficiency across workflow stages',
    ],
  },
  {
    slug: 'am-forecasting',
    title: 'Probabilistic Forecasting',
    description:
      'Move beyond single-point estimates to probabilistic forecasting using Monte Carlo simulations, throughput-based models, and confidence intervals to answer when will it be done.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply Monte Carlo simulation using historical throughput data to forecast delivery dates with confidence percentiles',
      'Distinguish deterministic forecasting (velocity-based) from probabilistic forecasting and explain why the latter is more reliable',
      'Use throughput run charts to assess whether a team process is stable enough for reliable forecasting',
      'Communicate forecasts to stakeholders using probability distributions — e.g., 50% chance by March 15, 85% chance by March 30',
      'Identify when forecasting models break down due to process instability, scope changes, or team composition shifts',
    ],
  },
  {
    slug: 'am-quality-metrics',
    title: 'Quality & Technical Debt Metrics',
    description:
      'Measure software quality and technical debt using actionable metrics that help teams make informed decisions about investing in quality improvement vs feature delivery.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Track defect escape rate, defect density, and mean time to resolution as core quality indicators',
      'Measure technical debt using code quality metrics — code coverage trends, static analysis findings, and dependency age',
      'Calculate the cost of delay caused by technical debt to justify investment in refactoring to stakeholders',
      'Design a quality dashboard that combines automated tool metrics with manual assessment indicators',
      'Apply the quality-speed tradeoff framework to make explicit decisions about acceptable quality levels per context',
    ],
  },
  {
    slug: 'am-dora-metrics',
    title: 'DORA Metrics & Engineering Excellence',
    description:
      'Implement the four DORA metrics — deployment frequency, lead time for changes, mean time to restore, and change failure rate — to measure and improve software delivery performance.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define and measure the four DORA metrics: deployment frequency, lead time for changes, MTTR, and change failure rate',
      'Classify your team as Elite, High, Medium, or Low performer using the DORA benchmarks from the State of DevOps Report',
      'Design a DORA metrics dashboard that provides actionable insights without creating perverse incentives',
      'Correlate DORA metrics with business outcomes to demonstrate the value of engineering excellence to leadership',
      "Create an improvement plan that targets the specific DORA metric bottleneck limiting your team's delivery performance",
    ],
  },
  {
    slug: 'am-value-metrics',
    title: 'Outcome & Value-Based Metrics',
    description:
      'Shift from measuring output (stories completed, velocity) to measuring outcomes (customer impact, business value delivered) using OKRs, evidence-based management, and value stream analytics.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define value-based metrics that measure customer outcomes — adoption rate, task success rate, Net Promoter Score — alongside delivery metrics',
      'Apply the Evidence-Based Management framework with its four Key Value Areas: Current Value, Unrealized Value, Time to Market, and Ability to Innovate',
      'Design OKRs (Objectives and Key Results) for Agile teams that connect sprint work to measurable business outcomes',
      'Evaluate feature impact using A/B testing and usage analytics to determine whether delivered features actually created value',
      'Build a value delivery dashboard that tells the story from team activity through to customer and business impact',
    ],
  },
  {
    slug: 'am-metrics-strategy',
    title: 'Designing an Agile Metrics Strategy',
    description:
      'Design a comprehensive metrics strategy for your organization that balances team-level, program-level, and portfolio-level metrics without creating dysfunction or metric overload.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a metrics hierarchy that aligns team metrics (flow, quality) with program metrics (predictability, value) and portfolio metrics (strategic outcomes, ROI)',
      "Apply Goodhart's Law awareness to prevent metrics from becoming targets that distort the behavior they are meant to measure",
      'Create a metrics rollout plan that introduces metrics gradually, builds trust, and involves teams in metric selection',
      'Evaluate and retire metrics that are no longer providing actionable insights or are driving unintended behaviors',
      'Facilitate metrics review sessions that focus on learning and improvement rather than judgment and accountability',
    ],
  },
  {
    slug: 'am-estimation-and-sizing',
    title: 'Estimation & Relative Sizing Practices',
    description:
      'Compare estimation approaches — story points, Planning Poker, T-shirt sizing, and #NoEstimates — and decide which fits a given team and forecasting need without turning estimates into commitments.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Facilitate a Planning Poker session and use the Fibonacci scale to surface hidden assumptions through estimate divergence rather than to produce precise numbers',
      'Contrast relative sizing (story points, T-shirt sizing) with absolute time estimates and explain why relative estimates are more stable across a team',
      'Evaluate when a #NoEstimates approach using throughput and item-count forecasting is more appropriate than point-based estimation',
      "Recognize estimation anti-patterns — anchoring, converting points to hours, and treating estimates as deadlines — and apply Goodhart's Law to avoid them",
      'Decide when NOT to estimate at all (spikes, well-understood repetitive work, or when the cost of estimation exceeds its forecasting value)',
    ],
  },
  {
    slug: 'am-scaled-program-metrics',
    title: 'Scaled & Program-Level Metrics',
    description:
      'Measure delivery across multiple teams using program-level metrics such as PI predictability, feature cycle time, and cross-team dependency flow, while avoiding the rollup distortions that plague aggregated team data.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate SAFe Program Increment (PI) predictability as a percentage of committed business value delivered and interpret a healthy range across teams',
      'Track feature and epic cycle time across team boundaries to expose end-to-end value flow rather than isolated team velocity',
      'Visualize cross-team dependencies and measure dependency wait time as a leading indicator of program-level delays',
      'Explain why summing or averaging individual team velocities produces meaningless program metrics and use normalized or flow-based alternatives instead',
      'Decide when scaled metrics add value versus when they create reporting overhead that should be left at the team level',
    ],
  },
];
