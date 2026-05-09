import type { TopicConfig } from './topics.config';

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'test-why-test',
    title: 'Why Testing Matters',
    description:
      'The value of automated testing: confidence in deployments, faster debugging, and living documentation. ROI of tests vs bugs.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 15,
    learningObjectives: [
      'Articulate the business case for automated testing',
      'Distinguish between catching bugs early vs late in the cycle',
      'Understand testing as a feedback loop, not a gate',
      'Identify the cost of defects at different lifecycle stages',
    ],
  },
  {
    slug: 'test-testing-pyramid',
    title: 'The Testing Pyramid',
    description:
      'Unit, integration, and E2E tests — the three layers and why you need the right balance. The testing trophy model.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the three layers of the testing pyramid',
      'Explain why the pyramid suggests more unit tests than E2E',
      'Understand Kent C. Dodds\'s "Testing Trophy" alternative',
      'Choose the right test type for a given scenario',
    ],
  },
  {
    slug: 'test-unit-testing-fundamentals',
    title: 'Unit Testing Fundamentals',
    description:
      'Write your first unit tests. Arrange-Act-Assert, test isolation, pure functions, and fast feedback cycles.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a unit test using Arrange-Act-Assert',
      'Test pure functions for all edge cases',
      'Understand what makes a good unit test: fast, isolated, deterministic',
      'Group related tests with describe/context blocks',
    ],
  },
  {
    slug: 'test-test-doubles',
    title: 'Test Doubles: Mocks, Stubs & Spies',
    description:
      'Replace real dependencies with test doubles. Understand fakes, stubs, mocks, spies, and when to use each.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Differentiate between fakes, stubs, mocks, and spies',
      'Use a stub to return controlled values from a dependency',
      'Use a spy to verify a function was called with certain arguments',
      'Avoid over-mocking by testing behavior, not implementation',
    ],
  },
  {
    slug: 'test-assertions',
    title: 'Assertions & Matchers',
    description:
      'Write expressive assertions with expect/assert APIs. Custom matchers, asymmetric matchers, and snapshot assertions.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write assertions for equality, truthiness, and exceptions',
      'Use asymmetric matchers like expect.any() and expect.objectContaining()',
      'Create custom matchers for domain-specific assertions',
      'Use snapshot testing for complex object shapes',
    ],
  },
  {
    slug: 'test-tdd-introduction',
    title: 'Test-Driven Development (TDD)',
    description:
      'Red-Green-Refactor cycle, TDD benefits and limitations, and practical kata exercises to build the habit.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Describe the Red-Green-Refactor cycle',
      'Write a failing test before writing any production code',
      'Refactor safely with a passing test suite',
      'Complete a simple kata (e.g., FizzBuzz, bowling score) using TDD',
    ],
  },
  {
    slug: 'test-integration-testing',
    title: 'Integration Testing',
    description:
      'Test how multiple components work together. Database integration, HTTP integration, and test data management.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write an integration test that queries a real (or in-memory) database',
      'Test a full HTTP request-response cycle with a test server',
      'Manage test data with setup/teardown hooks',
      'Decide what belongs in unit tests vs integration tests',
    ],
  },
  {
    slug: 'test-api-testing',
    title: 'API Testing',
    description:
      'Test REST APIs with tools like Supertest, Postman, and Newman. Status codes, response body validation, and auth testing.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Send HTTP requests in tests and assert on responses',
      'Validate response schemas with JSON Schema or Zod',
      'Test authentication flows (JWT, OAuth)',
      'Run API tests in CI with Newman',
    ],
  },
  {
    slug: 'test-code-coverage',
    title: 'Code Coverage',
    description:
      'Measure and interpret code coverage. Line, branch, and statement coverage — and why 100% coverage can still miss bugs.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Generate a coverage report from your test suite',
      'Understand line, branch, and statement coverage metrics',
      'Interpret coverage as a guide, not a goal',
      'Identify untested branches and critical paths',
    ],
  },
  {
    slug: 'test-ci-automation',
    title: 'Running Tests in CI',
    description:
      'Integrate your test suite into CI/CD. GitHub Actions, test parallelization, test caching, and failing builds on test failure.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Configure a GitHub Actions workflow to run tests on every PR',
      'Parallelize tests across multiple workers for speed',
      'Fail the build on any test failure',
      'Cache dependencies to speed up CI runs',
    ],
  },
  {
    slug: 'test-testing-tools-ecosystem',
    title: 'Testing Tools & Ecosystem Overview',
    description:
      'A tour of popular testing tools: Jest, Vitest, Pytest, JUnit, Mocha, Jasmine, and when to choose each.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare Jest vs Vitest vs Mocha for JavaScript testing',
      'Understand Pytest fixtures and parametrize for Python',
      'Know when to use JUnit vs TestNG in Java',
      'Choose a test framework based on ecosystem fit and speed',
    ],
  },
  {
    slug: 'test-naming-organization',
    title: 'Test Naming & Organization',
    description:
      'Write tests that read like documentation. Naming patterns, file organization, and the "given-when-then" structure.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 15,
    learningObjectives: [
      'Name tests with "should [behavior] when [condition]" convention',
      'Organize test files to mirror source file structure',
      'Use describe blocks to group tests by feature or class',
      'Write tests that serve as living documentation',
    ],
  },
];

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'test-bdd-behavior-driven',
    title: 'Behavior-Driven Development (BDD)',
    description:
      'Bridge dev and business with Gherkin scenarios, Cucumber/SpecFlow, and acceptance tests as shared language.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write a feature file in Gherkin with Given-When-Then',
      'Implement step definitions that map to application code',
      'Involve non-technical stakeholders in scenario authoring',
      'Use BDD tests as living documentation',
    ],
  },
  {
    slug: 'test-contract-testing-pact',
    title: 'Contract Testing with Pact',
    description:
      'Verify API contracts between consumers and providers without running the full stack. Pact workflow and consumer-driven contracts.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write a consumer Pact test that captures expected interactions',
      'Verify the provider satisfies all consumer contracts',
      'Publish pacts to a Pact Broker and tag versions',
      'Use pact can-i-deploy to gate deployments',
    ],
  },
  {
    slug: 'test-property-based-testing',
    title: 'Property-Based Testing',
    description:
      'Generate hundreds of test cases automatically. FastCheck, Hypothesis, QuickCheck — find edge cases you never thought of.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write a property test that holds for all valid inputs',
      'Use generators to produce random structured input',
      'Shrink failing examples to the minimal reproduction',
      'Identify invariants and properties of your system',
    ],
  },
  {
    slug: 'test-e2e-playwright',
    title: 'End-to-End Testing with Playwright',
    description:
      'Browser automation with Playwright. Page Object Model, waiting strategies, visual regression, and CI integration.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write Playwright tests that interact with a real browser',
      'Implement the Page Object Model for maintainable tests',
      "Handle dynamic content with Playwright's auto-waiting",
      'Run E2E tests in CI with headless Chrome',
    ],
  },
  {
    slug: 'test-visual-regression',
    title: 'Visual Regression Testing',
    description:
      'Catch unintended UI changes with screenshot comparison. Percy, Chromatic, and baseline management.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 25,
    learningObjectives: [
      'Capture a baseline screenshot and compare on every PR',
      'Configure Percy or Chromatic in a CI pipeline',
      'Manage snapshot updates for intentional UI changes',
      'Reduce flakiness with consistent rendering environments',
    ],
  },
  {
    slug: 'test-performance-testing-basics',
    title: 'Performance Testing Basics',
    description:
      'Load testing with k6 or Locust. Define performance goals, run load scenarios, and interpret results.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define SLO-based performance acceptance criteria',
      'Write a k6 script to simulate virtual users',
      'Run ramp-up, sustained, and spike load scenarios',
      'Identify bottlenecks from throughput, latency, and error rate graphs',
    ],
  },
  {
    slug: 'test-mutation-testing',
    title: 'Mutation Testing',
    description:
      'Verify test quality by introducing bugs (mutants) and checking that tests catch them. Stryker and PIT.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain what mutation testing measures beyond coverage',
      'Run Stryker and interpret the mutation score',
      'Identify weak tests that survive mutations (survived mutants)',
      'Balance mutation testing cost vs thoroughness',
    ],
  },
  {
    slug: 'test-test-data-management',
    title: 'Test Data Management',
    description:
      'Factories, fixtures, seeding, data anonymization, and managing test data across environments.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create test factories that generate realistic domain objects',
      'Seed a test database with consistent data for each test run',
      'Anonymize production data for use in test environments',
      'Handle test data isolation between parallel test runs',
    ],
  },
  {
    slug: 'test-testing-microservices',
    title: 'Testing Microservices',
    description:
      'Strategies for testing distributed systems: component tests, contract tests, and targeted integration tests.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write component tests for a microservice in isolation',
      'Use WireMock or Testcontainers to stub dependencies',
      'Test event-driven interactions with an embedded message broker',
      'Define a test strategy across unit, component, and contract tests',
    ],
  },
  {
    slug: 'test-flaky-tests',
    title: 'Dealing with Flaky Tests',
    description:
      'Identify, quarantine, and fix flaky tests. Root causes: timing, shared state, network, and test order dependencies.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify root causes of flakiness in a test suite',
      'Quarantine flaky tests to prevent CI disruption',
      'Fix timing issues by replacing sleep with explicit waits',
      'Eliminate shared state between tests',
    ],
  },
  {
    slug: 'test-shift-left-quality',
    title: 'Shift-Left Quality & Developer Testing',
    description:
      'Embed quality earlier in the development cycle: pre-commit hooks, linting, static analysis, and developer ownership.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up pre-commit hooks to run linting and unit tests',
      'Configure static analysis (SonarQube, ESLint rules) in CI',
      'Integrate type checkers (TypeScript, mypy) as test gates',
      'Measure and improve mean time to detect (MTTD) regressions',
    ],
  },
  {
    slug: 'test-accessibility-testing',
    title: 'Accessibility Testing',
    description:
      'Automated and manual accessibility testing. Axe, screen readers, WCAG compliance, and building accessible-by-default.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run automated accessibility audits with axe-core in tests',
      'Test keyboard navigation and focus management',
      'Verify color contrast ratios meet WCAG AA',
      'Perform manual screen reader testing on critical flows',
    ],
  },
];

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'test-stress-soak-spike',
    title: 'Advanced Performance Testing: Stress, Soak & Spike',
    description:
      'Stress test to find breaking points, soak test for memory leaks, and spike test for sudden traffic bursts.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      "Design a stress test to find the system's breaking point",
      'Run a 24-hour soak test to detect memory leaks',
      'Execute a spike test to validate auto-scaling behavior',
      'Correlate performance test results with infrastructure metrics',
    ],
  },
  {
    slug: 'test-security-testing',
    title: 'Security Testing (DAST & SAST)',
    description:
      'Dynamic and static application security testing. OWASP ZAP, CodeQL, Semgrep, and shifting security left.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 40,
    learningObjectives: [
      'Run OWASP ZAP in automated scan mode against a staging environment',
      'Integrate SAST with CodeQL or Semgrep in CI',
      'Interpret and triage DAST findings',
      'Apply OWASP Top 10 checks in a security test plan',
    ],
  },
  {
    slug: 'test-chaos-testing',
    title: 'Chaos & Resilience Testing',
    description:
      'Deliberately inject failures to verify system resilience. Chaos Monkey, network partitions, and fault injection frameworks.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a chaos experiment with clear hypothesis and rollback plan',
      'Inject CPU, memory, and network failures with Chaos Mesh',
      'Verify that circuit breakers activate under injected failures',
      'Document chaos experiment outcomes and system improvements',
    ],
  },
  {
    slug: 'test-ai-ml-testing',
    title: 'Testing ML Models & AI Systems',
    description:
      'Unit test ML pipelines, validate model outputs, detect data drift, and evaluate model fairness.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write unit tests for data preprocessing and feature engineering',
      'Validate model outputs with statistical assertions',
      'Detect data drift with population stability index',
      'Evaluate model fairness across demographic groups',
    ],
  },
  {
    slug: 'test-testcontainers',
    title: 'Testcontainers for Integration Tests',
    description:
      'Spin up real databases, message brokers, and services in Docker containers during tests with Testcontainers.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Start a PostgreSQL container for integration tests',
      'Use Testcontainers with Kafka for event-driven service testing',
      'Parallelize tests with isolated containers per test class',
      'Clean up containers and optimize startup with module reuse',
    ],
  },
  {
    slug: 'test-observability-testing',
    title: 'Testing Observability & Telemetry',
    description:
      'Verify that your services emit the right logs, metrics, and traces. Test for observability, not just functionality.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write tests that assert on structured log output',
      'Verify that metrics are emitted correctly in integration tests',
      'Assert on trace spans and attributes with OpenTelemetry test SDK',
      'Test alert conditions without waiting for production failures',
    ],
  },
  {
    slug: 'test-golden-path-testing',
    title: 'Golden Path & Journey Testing',
    description:
      'Map critical user journeys and test them end-to-end. Synthetic monitoring, canary testing, and production verification.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 35,
    learningObjectives: [
      'Identify and document the top 5 critical user journeys',
      'Build synthetic monitors that run E2E scenarios in production',
      'Use canary releases with automated smoke tests as a gate',
      'Design a production verification test suite',
    ],
  },
  {
    slug: 'test-quality-metrics-dora',
    title: 'Quality Metrics & DORA',
    description:
      'Measure software quality with DORA metrics, test health score, cycle time, and change failure rate. Drive improvement with data.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate deployment frequency, lead time, MTTR, and CFR',
      'Track test suite health: pass rate, flake rate, and duration trends',
      'Connect quality metrics to engineering productivity',
      'Build a quality dashboard for the engineering team',
    ],
  },
  {
    slug: 'test-test-architecture',
    title: 'Test Architecture & Test Suite Design',
    description:
      'Design a test suite that scales with the codebase: test abstraction layers, shared utilities, and test code quality.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply DRY principles to test code with shared fixtures and builders',
      'Build a test DSL that mirrors the domain language',
      'Manage the trade-off between test isolation and setup cost',
      'Evolve the test architecture as the codebase grows',
    ],
  },
  {
    slug: 'test-mobile-testing',
    title: 'Mobile Testing Strategies',
    description:
      'Test iOS and Android apps with XCTest, Espresso, Appium, and real device farms. CI for mobile.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write Espresso UI tests for Android',
      'Run XCUITest UI tests for iOS',
      'Execute mobile tests on Firebase Test Lab or BrowserStack',
      'Set up a mobile CI pipeline with automated test runs',
    ],
  },
  {
    slug: 'test-continuous-testing',
    title: 'Continuous Testing in Production',
    description:
      'Progressive delivery with feature flags, automated canary analysis, blue-green testing, and production testing patterns.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 35,
    learningObjectives: [
      'Gate feature releases with automated canary analysis',
      'Use feature flags to run A/B experiments safely',
      'Implement production shadowing for risk-free testing',
      'Design a "test in production" strategy for your organization',
    ],
  },
  {
    slug: 'test-case-study',
    title: 'Testing Strategy Case Study',
    description:
      'Design the end-to-end testing strategy for a new product: from unit tests through chaos engineering and production monitoring.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Develop a testing pyramid allocation for a given system',
      'Choose tools for each layer of the pyramid',
      'Plan a shift-left quality initiative for an engineering team',
      'Write a test strategy document covering risk, coverage, and tooling',
    ],
  },
];

export const TESTING_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
