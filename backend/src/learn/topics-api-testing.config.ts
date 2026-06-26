import type { TopicConfig } from './topics.config';

export const API_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'apitst-fundamentals',
    title: 'API Testing Fundamentals',
    description:
      'Understand REST API testing — request types, status codes, and what makes a good API test.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Test REST APIs with curl and Postman',
      'Verify HTTP status codes, response bodies, and headers',
      'Test all HTTP methods: GET, POST, PUT, PATCH, DELETE',
      'Understand authentication: API keys, Bearer tokens, OAuth',
      'Apply CRUD testing patterns for REST resources',
    ],
  },
  {
    slug: 'apitst-postman',
    title: 'Postman Collections & Newman',
    description:
      'Build and automate API test suites with Postman and Newman CI runner.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Organize tests in Postman collections with folders',
      'Write Postman test scripts with pm.test() assertions',
      'Use variables: global, collection, and environment',
      'Chain requests with data from previous responses',
      'Run collections with Newman in CI',
    ],
  },
  {
    slug: 'apitst-graphql',
    title: 'GraphQL API Testing',
    description:
      'Test GraphQL APIs — queries, mutations, subscriptions, and schema validation.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test GraphQL queries and mutations with Postman and Insomnia',
      'Validate GraphQL responses against schema expectations',
      'Test GraphQL subscriptions with WebSocket clients',
      'Apply query complexity and depth limit testing',
      'Automate GraphQL tests with Jest and graphql-request',
    ],
  },
  {
    slug: 'apitst-contract-testing',
    title: 'Contract Testing with Pact',
    description:
      'Implement consumer-driven contract tests to ensure API compatibility between services.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain consumer-driven contract testing and why it matters',
      'Write consumer pact tests with the Pact library',
      'Implement provider verification against consumer pacts',
      'Use Pact Broker to share and version pacts',
      'Integrate contract tests in CI for both consumer and provider',
    ],
  },
  {
    slug: 'apitst-schema-validation',
    title: 'API Schema & Response Validation',
    description:
      'Validate API responses against OpenAPI schemas automatically.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Validate API responses against OpenAPI 3.x specifications',
      'Use Dredd for API blueprint testing',
      'Apply JSON Schema validation in test assertions',
      'Test schema backward compatibility',
      'Automate schema validation in CI pipelines',
    ],
  },
  {
    slug: 'apitst-mocking',
    title: 'API Mocking & Virtualization',
    description:
      'Mock APIs for testing and development — WireMock, MSW, and Prism.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up WireMock for HTTP API mocking',
      'Use Mock Service Worker (MSW) for frontend API mocking',
      'Use Prism to mock from OpenAPI specs',
      'Apply stateful mocking for complex test scenarios',
      'Record and replay real API responses for testing',
    ],
  },
  {
    slug: 'apitst-security',
    title: 'API Security Testing',
    description:
      'Test APIs for security vulnerabilities — injection, broken auth, and excessive data exposure.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test for OWASP API Security Top 10 vulnerabilities',
      'Test authentication and authorization controls',
      'Check for excessive data exposure in API responses',
      'Apply rate limiting and injection testing',
      'Use OWASP ZAP for automated API security scanning',
    ],
  },
  {
    slug: 'apitst-performance',
    title: 'API Performance Testing',
    description:
      'Load test APIs with k6 — measuring response times, throughput, and error rates under load.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write k6 scripts for API load testing',
      'Define SLO thresholds in k6 checks',
      'Ramp traffic gradually with k6 stages',
      'Measure p50, p95, p99 response times',
      'Run k6 in CI to catch performance regressions',
    ],
  },
  {
    slug: 'apitst-monitoring',
    title: 'API Monitoring & Synthetic Testing',
    description:
      'Monitor API health in production with synthetic checks, uptime monitoring, and alerting.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up synthetic API monitoring with Checkly or Postman monitors',
      'Configure uptime alerting for critical API endpoints',
      'Monitor API response time trends over time',
      'Apply canary testing for API deployments',
      'Build API health dashboards in Grafana',
    ],
  },
  {
    slug: 'apitst-chaos',
    title: 'API Chaos & Fault Injection',
    description:
      'Test API resilience by injecting failures — timeouts, errors, and network issues.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Inject API faults with WireMock fault responses',
      'Test retry and circuit breaker behavior with injected failures',
      'Apply Toxiproxy for network-level fault injection',
      'Validate graceful degradation when dependencies fail',
      'Document API failure modes and test coverage',
    ],
  },
  {
    slug: 'apitst-test-data-management',
    title: 'API Test Data Management & Isolation',
    description:
      'Provision, isolate, and tear down test data so API suites stay deterministic and parallel-safe across runs.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build deterministic fixtures with factories and seeders instead of shared mutable state',
      'Isolate parallel test runs using per-worker tenants, schemas, or transactional rollbacks',
      'Manage referential integrity and FK ordering when seeding and cleaning up entities',
      'Trade off setup via API calls versus direct DB seeding for speed and fidelity',
      'Detect and eliminate test pollution and order-dependent flakiness across CI shards',
    ],
  },
  {
    slug: 'apitst-async-event-driven',
    title: 'Testing Async & Event-Driven APIs',
    description:
      'Verify webhooks, message queues, and eventually-consistent flows where the response is decoupled from the request.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Capture and assert outbound webhooks with request bins and signature verification',
      'Test Kafka and RabbitMQ producers and consumers with embedded brokers and Testcontainers',
      'Poll and await eventual consistency without flaky fixed sleeps using bounded retries',
      'Validate idempotency keys and at-least-once delivery handling for duplicate events',
      'Assert dead-letter routing and ordering guarantees under consumer failure',
    ],
  },
  {
    slug: 'apitst-versioning-compatibility',
    title: 'API Versioning & Backward Compatibility Testing',
    description:
      'Guard against breaking changes across API versions by testing compatibility, deprecation, and migration paths.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Classify breaking versus non-breaking changes for fields, enums, and status codes',
      'Run old-client-against-new-server compatibility suites to catch silent regressions',
      'Diff OpenAPI specs across versions with openapi-diff to gate releases in CI',
      'Test deprecation signals such as Sunset headers and dual-write migration windows',
      'Verify default and unknown-field handling so additive changes stay backward compatible',
    ],
  },
];
