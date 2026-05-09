import type { TopicConfig } from './topics.config';

export const OBSERVABILITY_TOPICS: TopicConfig[] = [
  {
    slug: 'obs-three-pillars',
    title: 'The Three Pillars of Observability',
    description:
      'Understand logs, metrics, and traces — the three pillars of observability and how they complement each other.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish logs, metrics, and traces',
      'Explain when to use each pillar for different debugging tasks',
      'Understand structured vs unstructured logging',
      'Describe the RED method (Rate, Errors, Duration) for services',
      'Explain the four golden signals (latency, traffic, errors, saturation)',
    ],
  },
  {
    slug: 'obs-prometheus',
    title: 'Prometheus & Metrics',
    description:
      'Collect and query metrics with Prometheus — metrics types, PromQL, and alerting.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Understand Prometheus metric types: counter, gauge, histogram, summary',
      'Instrument a Node.js or Go service with the Prometheus client',
      'Write PromQL queries for rate, increase, and aggregations',
      'Configure Prometheus scraping targets',
      'Set up Alertmanager for metric-based alerts',
    ],
  },
  {
    slug: 'obs-grafana',
    title: 'Grafana Dashboards',
    description:
      'Build actionable dashboards with Grafana — panels, variables, and alert visualization.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Connect Grafana to Prometheus, Loki, and Tempo data sources',
      'Build service health dashboards with RED method panels',
      'Use template variables for dynamic, reusable dashboards',
      'Configure Grafana alerts and notification channels',
      'Import community dashboards from Grafana Labs',
    ],
  },
  {
    slug: 'obs-distributed-tracing',
    title: 'Distributed Tracing',
    description:
      'Trace requests across services with OpenTelemetry, Jaeger, and Tempo.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Instrument services with OpenTelemetry SDK',
      'Propagate trace context across HTTP and message queue boundaries',
      'Visualize traces in Jaeger or Grafana Tempo',
      'Identify slow spans and service-to-service latency',
      'Apply sampling strategies for high-volume production tracing',
    ],
  },
  {
    slug: 'obs-logging',
    title: 'Centralized Logging',
    description:
      'Aggregate and analyze logs at scale with Loki, ELK Stack, and structured logging.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement structured JSON logging in your services',
      'Ship logs with Promtail, Fluentbit, or Filebeat',
      'Query logs with LogQL in Grafana Loki',
      'Build log-based alerts for error rate spikes',
      'Apply log correlation with trace IDs',
    ],
  },
  {
    slug: 'obs-opentelemetry',
    title: 'OpenTelemetry',
    description:
      'Adopt OpenTelemetry as the unified observability framework for all signals.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Instrument services with the OpenTelemetry SDK (Node.js, Python, Go)',
      'Configure the OTel Collector for telemetry routing',
      'Export signals to multiple backends (Grafana, Datadog, Honeycomb)',
      'Use auto-instrumentation for zero-code observability',
      'Implement custom spans and attributes for business context',
    ],
  },
  {
    slug: 'obs-alerting',
    title: 'Alerting Strategy & On-Call',
    description:
      'Design effective alerting that pages on what matters — symptoms, not causes.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the symptom-based alerting philosophy',
      'Configure Alertmanager routing, grouping, and inhibition',
      'Design multi-window multi-burn-rate SLO alerts',
      'Apply PagerDuty or Opsgenie for on-call management',
      'Reduce alert fatigue with deduplication and silencing',
    ],
  },
  {
    slug: 'obs-apm',
    title: 'Application Performance Monitoring',
    description:
      'Monitor application performance in depth with APM tools — DataDog, New Relic, and Dynatrace.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up DataDog APM with auto-instrumentation',
      'Analyze flame graphs and call stacks for performance bottlenecks',
      'Configure error tracking and user session replay',
      'Apply synthetic monitoring for proactive issue detection',
      'Build custom dashboards for business-relevant metrics',
    ],
  },
  {
    slug: 'obs-chaos-engineering',
    title: 'Chaos Engineering & Failure Testing',
    description:
      'Proactively test system resilience by injecting controlled failures.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define chaos engineering principles (Netflix Simian Army)',
      'Run experiments with Chaos Monkey, Gremlin, or LitmusChaos',
      'Inject CPU, memory, network, and disk failures safely',
      'Define steady-state hypotheses before running chaos',
      'Use chaos engineering to validate observability coverage',
    ],
  },
  {
    slug: 'obs-slo-dashboard',
    title: 'SLO Dashboards & Error Budgets',
    description:
      'Measure service reliability with SLOs and track error budgets in Grafana.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define meaningful SLIs and SLOs for your services',
      'Calculate error budget burn rate',
      'Build multi-window error budget dashboards in Grafana',
      'Automate error budget alerting with multi-burn-rate alerts',
      'Use Sloth or OpenSLO for SLO-as-code',
    ],
  },
];
