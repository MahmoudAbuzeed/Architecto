import type { TopicConfig } from './topics.config';

export const TDD_TOPICS: TopicConfig[] = [
  {
    slug: 'tdd-fundamentals',
    title: 'TDD Fundamentals: Red-Green-Refactor',
    description:
      'Understand Test-Driven Development — the Red-Green-Refactor cycle and its benefits.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the TDD cycle: Red (failing test) → Green (minimal code) → Refactor',
      'Write a failing test before writing production code',
      'Implement just enough code to make the test pass',
      'Refactor confidently with tests as a safety net',
      'Understand how TDD drives better API design',
    ],
  },
  {
    slug: 'tdd-unit-testing',
    title: 'Unit Testing with Jest & Vitest',
    description:
      'Write effective unit tests with Jest and Vitest — assertions, mocks, and test structure.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Structure tests with describe, it/test, beforeEach, afterEach',
      'Write assertions with expect matchers',
      'Mock dependencies with jest.fn() and vi.fn()',
      'Apply AAA pattern: Arrange, Act, Assert',
      'Measure and improve code coverage',
    ],
  },
  {
    slug: 'tdd-bdd',
    title: 'BDD: Behavior-Driven Development',
    description:
      'Write human-readable tests with Gherkin, Cucumber, and BDD frameworks.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write Gherkin scenarios (Given-When-Then)',
      'Implement step definitions with Cucumber or Behave',
      'Organize feature files by business capability',
      'Use BDD as a collaboration tool between QA, devs, and PMs',
      'Apply living documentation from BDD test suites',
    ],
  },
  {
    slug: 'tdd-integration-tests',
    title: 'Integration Testing',
    description:
      'Test how components work together — database integration, API integration, and service tests.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write integration tests against a real database',
      'Use Testcontainers for reproducible database test environments',
      'Test REST API endpoints with Supertest',
      'Apply test isolation with database transactions or data setup/teardown',
      'Distinguish integration tests from E2E tests',
    ],
  },
  {
    slug: 'tdd-mocking',
    title: 'Mocking, Stubs & Fakes',
    description:
      'Use test doubles effectively — mocks, stubs, spies, and fakes to isolate units under test.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish mocks, stubs, spies, fakes, and dummies',
      'Mock external services (HTTP, database) in unit tests',
      'Apply dependency injection to make code testable',
      'Avoid over-mocking that creates brittle tests',
      'Use nock or msw for HTTP request mocking',
    ],
  },
  {
    slug: 'tdd-property-based',
    title: 'Property-Based Testing',
    description:
      'Generate hundreds of test cases automatically with property-based testing using fast-check.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain property-based testing vs example-based testing',
      'Write properties with fast-check or Hypothesis',
      'Use arbitraries to generate complex random inputs',
      'Identify business invariants as properties',
      'Shrink failing cases to minimal reproducible examples',
    ],
  },
  {
    slug: 'tdd-test-design',
    title: 'Test Design & Structure',
    description:
      'Design clean, maintainable tests — test isolation, shared fixtures, and avoiding antipatterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply test isolation: each test should be independent',
      'Use factories and builders for test data creation',
      'Avoid the mystery guest and shared fixture antipatterns',
      'Apply the single assertion principle',
      'Organize tests by behavior, not by file structure',
    ],
  },
  {
    slug: 'tdd-legacy-code',
    title: 'Testing Legacy Code',
    description:
      'Add tests to untested legacy code safely — characterization tests and seam introduction.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the Golden Master / Characterization Test technique',
      'Identify and introduce seams for testability',
      'Apply dependency injection to decouple legacy code',
      'Apply the Sprout and Wrap techniques from Working Effectively with Legacy Code',
      'Incrementally improve test coverage without rewriting everything',
    ],
  },
  {
    slug: 'tdd-test-coverage',
    title: 'Code Coverage & Mutation Testing',
    description:
      'Measure test quality with code coverage and mutation testing.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Measure line, branch, and statement coverage',
      'Identify meaningful coverage targets (80% is not magical)',
      'Apply mutation testing with Stryker for test quality measurement',
      'Fix surviving mutations by writing missing assertions',
      'Distinguish coverage that matters from coverage theater',
    ],
  },
  {
    slug: 'tdd-tdd-in-practice',
    title: 'TDD in Real Projects',
    description:
      'Apply TDD on real-world projects — outside-in TDD, test doubles at boundaries, and team adoption.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply outside-in TDD: start from acceptance tests, drive down to units',
      'Implement the London School TDD (mockist) style',
      'Apply the Chicago School (classicist) TDD style',
      'Introduce TDD gradually in a team without tests',
      'Measure team TDD adoption and its impact on defect rates',
    ],
  },
  {
    slug: 'tdd-contract-testing',
    title: 'Contract Testing with Pact',
    description:
      'Verify API contracts between microservices without running the full stack. Consumer-driven contracts and the Pact workflow.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain what consumer-driven contract testing is and why it matters',
      'Write a consumer Pact test that defines expected interactions',
      'Verify the provider satisfies all consumer contracts',
      'Publish pacts to a Pact Broker and use can-i-deploy',
      'Integrate contract tests into a microservices CI pipeline',
    ],
  },
  {
    slug: 'tdd-snapshot-testing',
    title: 'Snapshot Testing',
    description:
      'Capture component output and detect regressions automatically with snapshot tests in Jest and Playwright.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a snapshot test and understand what it captures',
      'Update snapshots intentionally when UI changes',
      'Avoid snapshot testing anti-patterns (auto-accepting diffs)',
      'Use inline snapshots for small, readable assertions',
      'Combine snapshot and unit testing for component testing',
    ],
  },
  {
    slug: 'tdd-parameterized-tests',
    title: 'Parameterized & Table-Driven Tests',
    description:
      'Eliminate repetitive test code with parameterized tests — test.each, pytest parametrize, and data-driven testing.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use test.each (Jest) or @ParameterizedTest (JUnit) for data tables',
      'Design readable table-driven tests with descriptive names',
      'Apply parametrize in pytest with fixtures',
      'Use parameterized tests for boundary value analysis',
      'Balance parameterized tests vs individual descriptive tests',
    ],
  },
  {
    slug: 'tdd-async-testing',
    title: 'Testing Asynchronous Code',
    description:
      'Test promises, async/await, callbacks, timers, and event emitters reliably without timing issues.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Await promises in async tests correctly',
      'Use fake timers (jest.useFakeTimers) to control time-dependent code',
      'Test event emitters and observable streams',
      'Handle rejected promises and error scenarios in async tests',
      'Debug and fix intermittent async test failures',
    ],
  },
  {
    slug: 'tdd-test-refactoring',
    title: 'Refactoring Test Code',
    description:
      'Apply the same code quality standards to tests: extract helpers, reduce duplication, and improve readability.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify and eliminate test code duplication with builders and helpers',
      'Extract a domain-specific test DSL for readability',
      'Refactor long setup blocks without losing test clarity',
      'Apply the Rule of Three to test helpers',
      'Balance DRY in test code vs test independence',
    ],
  },
];
