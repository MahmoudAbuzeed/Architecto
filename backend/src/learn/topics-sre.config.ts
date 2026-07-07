import type { TopicConfig } from './topics.config';

export const SRE_TOPICS: TopicConfig[] = [
  {
    slug: 'sre-fundamentals',
    title: 'SRE Fundamentals',
    description:
      'Understand Site Reliability Engineering — the discipline, principles, and how it differs from DevOps.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define SRE and its relationship to DevOps and traditional operations',
      'Explain the key SRE principles: toil reduction, engineering approach to ops',
      'Describe the SRE engagement model (50% rule)',
      'Identify what an SRE team owns in an organization',
      'Read the Google SRE book core concepts',
    ],
  },
  {
    slug: 'sre-slo-sli-sla',
    title: 'SLOs, SLIs & SLAs',
    description:
      'Define and measure service reliability with SLOs, SLIs, and SLAs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish SLI, SLO, and SLA with concrete examples',
      'Choose meaningful SLIs for your service type (latency, availability, error rate)',
      'Set realistic SLO targets based on user expectations',
      'Calculate availability from uptime/downtime data',
      'Write SLAs based on SLOs with appropriate consequences',
    ],
  },
  {
    slug: 'sre-error-budgets',
    title: 'Error Budgets',
    description:
      'Use error budgets to balance reliability with feature velocity.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Calculate error budget from SLO targets',
      'Implement error budget policies (freeze deployments, prioritize reliability)',
      'Track error budget burn rate in real time',
      'Use error budgets to have data-driven reliability conversations',
      'Design error budget dashboards in Grafana',
    ],
  },
  {
    slug: 'sre-incident-management',
    title: 'Incident Management',
    description:
      'Respond to incidents systematically — on-call rotations, runbooks, and incident coordination.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define incident severity levels and escalation paths',
      'Apply the incident commander role for coordination',
      'Write effective incident runbooks',
      'Use PagerDuty or OpsGenie for on-call management',
      'Communicate incident status to stakeholders effectively',
    ],
  },
  {
    slug: 'sre-postmortems',
    title: 'Blameless Postmortems',
    description:
      'Learn from incidents with blameless postmortems that prevent recurrence.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the blameless postmortem culture',
      'Write a timeline of an incident from signals to resolution',
      'Conduct a 5-whys root cause analysis',
      'Define action items with owners and deadlines',
      'Track postmortem action item completion and effectiveness',
    ],
  },
  {
    slug: 'sre-toil',
    title: 'Toil Reduction',
    description:
      'Identify and eliminate repetitive operational toil through automation.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define toil and why reducing it is a core SRE principle',
      'Measure toil as a percentage of engineer time',
      'Prioritize high-toil tasks for automation',
      'Automate manual on-call tasks with runbook automation',
      'Apply the 50% rule to protect engineering time',
    ],
  },
  {
    slug: 'sre-capacity-planning',
    title: 'Capacity Planning',
    description:
      'Plan and provision capacity proactively to meet growth and handle load spikes.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Forecast traffic growth from historical trends',
      'Model resource requirements for projected load',
      'Apply load testing to validate capacity estimates',
      'Plan for seasonal spikes and marketing events',
      'Implement auto-scaling to handle unexpected load',
    ],
  },
  {
    slug: 'sre-reliability-testing',
    title: 'Reliability Testing',
    description:
      'Test system reliability proactively — load testing, chaos engineering, and disaster recovery drills.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Run load tests to find breaking points',
      'Apply chaos engineering to validate failure modes',
      'Conduct regular disaster recovery drills',
      'Test runbooks with tabletop exercises',
      'Measure MTTR and MTBF for reliability tracking',
    ],
  },
  {
    slug: 'sre-platform',
    title: 'SRE Platform Engineering',
    description:
      'Build internal reliability tooling and platforms that scale reliability practices across teams.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build self-service reliability tooling for development teams',
      'Implement automated SLO tracking pipelines',
      'Create shared observability infrastructure for all teams',
      'Design reliability review processes for new services',
      'Measure platform effectiveness with developer productivity metrics',
    ],
  },
  {
    slug: 'sre-on-call',
    title: 'On-Call Excellence',
    description:
      'Build sustainable on-call practices that keep engineers effective without burning them out.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design fair on-call rotations with shadow, primary, and secondary roles',
      'Reduce alert fatigue with actionable, high-quality alerts',
      'Measure on-call health: pages per shift, time to acknowledge, MTTR',
      'Apply shift handoff procedures for smooth on-call transitions',
      'Build psychological safety around incident response',
    ],
  },
  {
    slug: 'sre-observability',
    title: 'Observability: Metrics, Logs & Traces',
    description:
      'Instrument distributed systems with the three pillars of observability and the four golden signals to diagnose unknown failure modes.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Differentiate metrics, structured logs, and distributed traces and when each is the right tool',
      'Instrument services for the four golden signals (latency, traffic, errors, saturation) using Prometheus and OpenTelemetry',
      'Propagate trace context across service boundaries with W3C Trace Context and correlate spans in Jaeger or Tempo',
      'Choose between push and pull metric collection and reason about cardinality explosion in label sets',
      'Contrast monitoring (known failure modes) with observability (debugging unknown-unknowns) and explain why high-cardinality data matters',
    ],
  },
  {
    slug: 'sre-alerting-design',
    title: 'Symptom-Based Alerting Design',
    description:
      'Design alerts that page on user-facing symptoms rather than causes, using SLO burn rates to balance precision and recall.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish symptom-based from cause-based alerting and justify alerting on SLI violations',
      'Configure multi-window, multi-burn-rate alerts that trade detection speed against false-positive rate',
      'Tune alert precision and recall to minimize alert fatigue while preserving coverage',
      'Implement alert routing, grouping, and inhibition in Alertmanager to suppress dependent-alert storms',
      'Classify alerts into page, ticket, and log tiers so only actionable signals interrupt an engineer',
    ],
  },
  {
    slug: 'sre-disaster-recovery',
    title: 'Disaster Recovery & Backups',
    description:
      'Design backup and recovery strategies that meet RTO and RPO targets and validate them with regular restore drills.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define RTO and RPO targets and map them to backup frequency and replication topology',
      'Compare backup strategies: full, incremental, snapshot, and continuous WAL/binlog archiving with point-in-time recovery',
      'Evaluate multi-region DR patterns: backup-restore, pilot light, warm standby, and active-active trade-offs',
      'Validate recovery readiness with periodic restore drills and game days, measuring actual versus target RTO',
      'Protect backups against ransomware and operator error with immutability, encryption, and the 3-2-1 rule',
    ],
  },
  {
    slug: 'sre-progressive-delivery',
    title: 'Progressive Delivery & Safe Rollouts',
    description:
      'Reduce deployment risk with canary releases, feature flags, and automated rollback driven by live SLO signals.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare rolling, blue-green, and canary deployment strategies and their blast-radius trade-offs',
      'Drive automated canary analysis from real-time SLI metrics using Argo Rollouts or Flagger',
      'Decouple deploy from release with feature flags and progressive percentage-based rollouts',
      'Define automated rollback triggers and bake-time windows tied to error-budget burn',
      'Design database schema changes for backward and forward compatibility using expand-and-contract migrations',
    ],
  },
  {
    slug: 'sre-resilience-patterns',
    title: 'Resilience & Graceful Degradation',
    description:
      'Engineer services to survive partial failures using timeouts, retries, circuit breakers, and load shedding.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set deadline-aware timeouts and propagate deadlines across the call graph to prevent resource exhaustion',
      'Implement retries with exponential backoff, jitter, and budgets to avoid retry-storm amplification',
      'Apply the circuit breaker pattern and bulkhead isolation to contain cascading failures',
      'Shed load and apply backpressure at saturation to preserve a healthy subset of traffic',
      "Design graceful degradation and fallback paths so core functionality survives a dependency's outage",
    ],
  },
];
