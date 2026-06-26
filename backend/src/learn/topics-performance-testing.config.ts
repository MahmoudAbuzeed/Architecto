import type { TopicConfig } from './topics.config';

export const PERFORMANCE_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'perf-fundamentals',
    title: 'Performance Testing Fundamentals',
    description:
      'Understand performance testing types — load, stress, endurance, spike, and scalability testing.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish load, stress, soak, spike, and scalability tests',
      'Define performance SLOs: throughput, response time, error rate',
      'Identify system bottlenecks: CPU, memory, network, disk, database',
      'Understand concurrent users vs requests per second',
      'Plan a performance test with objectives and success criteria',
    ],
  },
  {
    slug: 'perf-k6',
    title: 'k6 Load Testing',
    description:
      'Write and run load tests with k6 — the modern developer-first performance testing tool.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write k6 scripts in JavaScript',
      'Configure virtual users (VUs) and test duration',
      'Define performance thresholds in k6',
      'Use k6 scenarios for complex traffic patterns',
      'Run k6 locally and in CI',
    ],
  },
  {
    slug: 'perf-jmeter',
    title: 'Apache JMeter',
    description:
      'Create and run load tests with JMeter — the widely-used Java-based performance testing tool.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create JMeter test plans with thread groups and samplers',
      'Configure HTTP Request samplers for API testing',
      'Apply assertions for response validation',
      'Use listeners: View Results Tree, Summary Report',
      'Parameterize tests with CSV data files',
    ],
  },
  {
    slug: 'perf-metrics',
    title: 'Performance Metrics & Analysis',
    description:
      'Understand and analyze performance metrics — latency percentiles, throughput, and saturation.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Interpret p50, p95, p99 latency percentiles',
      'Calculate throughput in requests per second',
      'Identify the inflection point where performance degrades',
      'Correlate application metrics with system resource metrics',
      'Use the USE method for bottleneck identification',
    ],
  },
  {
    slug: 'perf-profiling',
    title: 'Application Profiling',
    description:
      'Profile application code under load to identify hotspots — CPU flamegraphs, memory profiling.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Generate CPU flamegraphs from profiling data',
      'Identify memory leaks with heap profiling',
      'Profile database query performance under load',
      'Use async profiling for JVM-based applications',
      'Correlate profile data with load test results',
    ],
  },
  {
    slug: 'perf-database',
    title: 'Database Performance Testing',
    description:
      'Test and optimize database performance under concurrent load.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run concurrent query load tests against a database',
      'Identify slow queries under load with EXPLAIN ANALYZE',
      'Measure connection pool saturation under load',
      'Test index effectiveness under realistic data volumes',
      'Benchmark database throughput with pgbench or sysbench',
    ],
  },
  {
    slug: 'perf-distributed',
    title: 'Distributed Load Testing',
    description:
      'Run large-scale load tests from multiple machines — k6 Cloud, Gatling Enterprise, and Locust.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run distributed k6 tests with k6 Cloud or k6 operator',
      'Implement Locust for distributed Python load testing',
      'Coordinate load injectors across multiple regions',
      'Avoid network saturation from load generators',
      'Analyze distributed test results in centralized dashboards',
    ],
  },
  {
    slug: 'perf-ci-integration',
    title: 'Performance Testing in CI',
    description:
      'Integrate performance tests in CI/CD to detect regressions before production.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run lightweight performance smoke tests in every CI build',
      'Define performance regression thresholds in CI',
      'Fail the pipeline on performance SLO violations',
      'Track performance metrics over time for trend analysis',
      'Run full load tests in staging pre-release gates',
    ],
  },
  {
    slug: 'perf-web-vitals',
    title: 'Frontend Performance Testing',
    description:
      'Measure and optimize frontend performance — Core Web Vitals, Lighthouse, and real-user monitoring.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Measure LCP, FID/INP, CLS, and TTFB',
      'Audit frontend performance with Lighthouse CI',
      'Use WebPageTest for detailed waterfall analysis',
      'Apply Chrome DevTools for profiling render performance',
      'Set up real user monitoring (RUM) with web-vitals.js',
    ],
  },
  {
    slug: 'perf-chaos',
    title: 'Performance Under Failure Conditions',
    description:
      'Test how performance degrades under failure — resource exhaustion, dependency failures, and cascading load.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test performance during rolling deployment traffic shifts',
      'Measure performance with a database replica lag injected',
      'Test caching layer failure impact on response times',
      'Simulate network degradation with Toxiproxy under load',
      'Define performance SLOs for degraded operation modes',
    ],
  },
  {
    slug: 'perf-workload-modeling',
    title: 'Workload Modeling & Test Data Realism',
    description:
      'Build representative workload models from production telemetry so synthetic load reproduces real traffic mixes, arrival patterns, and data distributions.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Derive endpoint mix and weights from production access logs and APM traces',
      'Model open vs closed workloads and choose arrival-rate (RPS) over fixed-VU pacing',
      'Apply think time, pacing, and Poisson arrival distributions to avoid coordinated omission',
      'Generate cardinality-realistic test data to defeat unrealistic cache hit rates and skewed indexes',
      "Validate a workload model by comparing latency histograms against production's baseline",
    ],
  },
  {
    slug: 'perf-capacity-planning',
    title: 'Capacity Planning & Queueing Theory',
    description:
      'Translate load test results into capacity headroom and scaling decisions using Little’s Law, the Universal Scalability Law, and utilization-driven knee analysis.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      "Apply Little's Law (L = λW) to relate concurrency, throughput, and latency",
      'Locate the saturation knee where queueing delay dominates service time',
      'Fit the Universal Scalability Law to quantify contention and crosstalk coefficients',
      'Compute capacity headroom and a scale-out instance count from a target SLO and peak forecast',
      'Distinguish contention-bound from coherency-bound bottlenecks to choose vertical vs horizontal scaling',
    ],
  },
  {
    slug: 'perf-observability-correlation',
    title: 'Observability-Driven Load Analysis',
    description:
      'Correlate load generator metrics with distributed traces, server-side RED/USE signals, and continuous profiling to pinpoint the component responsible for tail latency.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Propagate trace context from the load tool into spans to attribute latency per service hop',
      'Correlate client-observed p99 with server-side RED metrics to detect coordinated omission gaps',
      'Use exemplars to jump from a latency histogram bucket to the exact slow trace',
      'Diagnose tail latency causes: GC pauses, lock contention, connection-pool starvation, and head-of-line blocking',
      'Combine continuous profiling with trace timelines to isolate the dominant on-CPU hotspot under load',
    ],
  },
];
