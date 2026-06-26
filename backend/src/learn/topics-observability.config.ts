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
  {
    slug: 'obs-cardinality-cost',
    title: 'Metric Cardinality & Cost Control',
    description:
      'Diagnose and contain the cardinality explosions that blow up time-series storage and query cost in Prometheus-style systems.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why each unique label-value combination creates a separate time series and drives memory and TSDB index growth',
      'Identify unbounded labels (user IDs, request paths, UUIDs) as the primary source of cardinality explosions',
      'Use Prometheus tsdb analysis and topk by __name__ to locate the most expensive metrics and labels',
      'Apply metric_relabel_configs, recording rules, and aggregation-at-write to bound cardinality before ingestion',
      "Compare downsampling and retention trade-offs across Thanos, Cortex, Mimir, and VictoriaMetrics for long-term cost",
    ],
  },
  {
    slug: 'obs-continuous-profiling',
    title: 'Continuous Profiling with eBPF',
    description:
      'Capture always-on CPU and memory profiles in production using eBPF-based profilers and flame graphs to find regressions invisible to metrics and traces.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast continuous profiling with sampling-based APM and explain what each pillar misses',
      'Describe how eBPF stack-sampling collects whole-system profiles with low overhead and no recompilation',
      'Instrument services with Parca, Pyroscope, or Polar Signals and read differential flame graphs',
      'Correlate profiles with traces and deploys to attribute a CPU or allocation regression to a code change',
      "Reason about the overhead, kernel-version, and symbolization trade-offs of eBPF profiling in production",
    ],
  },
  {
    slug: 'obs-frontend-rum',
    title: 'Frontend Observability & Real User Monitoring',
    description:
      'Measure real client-side performance and errors using Core Web Vitals, RUM, and browser instrumentation rather than backend signals alone.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Capture Core Web Vitals (LCP, INP, CLS) with the web-vitals library and the browser Performance API',
      'Explain how Real User Monitoring differs from synthetic monitoring and lab benchmarks like Lighthouse',
      'Propagate trace context from the browser into backend spans for full end-to-end traces',
      'Instrument JavaScript error and unhandled-rejection capture with source-map-based symbolication',
      "Analyze RUM data by percentile, device, and geography to find segments that aggregate dashboards hide",
    ],
  },
  {
    slug: 'obs-incident-management',
    title: 'Incident Response & Blameless Postmortems',
    description:
      'Run production incidents with clear command roles and turn them into systemic fixes through blameless postmortems and action tracking.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the Incident Command System roles (commander, scribe, comms, operations) to coordinate a response',
      'Distinguish MTTD, MTTA, MTTR, and MTBF and explain which observability investments move each',
      'Drive a blameless postmortem that separates contributing causes from human error',
      'Write a timeline-based incident report with detection gaps, remediation, and tracked action items',
      "Identify how missing alerts, logs, or traces lengthened an incident and feed those gaps back into coverage",
    ],
  },
  {
    slug: 'obs-synthetic-monitoring',
    title: 'Synthetic Monitoring & Health Checks',
    description:
      'Proactively detect outages and SLA violations with scripted probes, uptime checks, and health endpoints before real users are affected.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 22,
    learningObjectives: [
      'Distinguish liveness, readiness, and startup probes and explain how each affects orchestrator routing decisions',
      'Build multi-step synthetic transactions with Grafana Synthetic Monitoring, Checkly, or Playwright probes',
      'Run probes from multiple geographic regions to separate network-path failures from service failures',
      'Define blackbox uptime SLAs and alert on synthetic failures distinctly from blackbox-vs-whitebox signals',
      "Explain why synthetic checks catch silent failures that traffic-dependent metrics miss during low-traffic windows",
    ],
  },
];
