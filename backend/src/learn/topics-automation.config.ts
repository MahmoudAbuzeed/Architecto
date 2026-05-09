import type { TopicConfig } from './topics.config';

export const AUTOMATION_TOPICS: TopicConfig[] = [
  {
    slug: 'auto-intro',
    title: 'Test Automation Fundamentals',
    description:
      'Understand when and why to automate tests, test automation strategies, and the testing pyramid.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify which tests to automate vs keep manual',
      'Apply the automation pyramid: unit → integration → UI',
      'Explain ROI of automation: cost vs benefit',
      'Understand different automation scopes: unit, API, UI',
      'Set realistic automation coverage targets',
    ],
  },
  {
    slug: 'auto-playwright',
    title: 'Playwright for Web Automation',
    description:
      'Write reliable cross-browser E2E tests with Playwright — the modern standard for web automation.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Playwright and write your first test',
      'Use locators: role, text, testId, CSS, XPath',
      'Interact with forms, modals, and dynamic content',
      'Apply waiting strategies to handle async UI',
      'Run tests across Chromium, Firefox, and WebKit',
    ],
  },
  {
    slug: 'auto-cypress',
    title: 'Cypress for E2E Testing',
    description:
      'Write and debug E2E tests with Cypress — the developer-friendly web testing framework.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Cypress and write first E2E tests',
      'Use Cypress commands: visit, get, click, type, should',
      'Intercept and stub network requests with cy.intercept',
      'Write custom Cypress commands for reusable actions',
      'Run Cypress tests in CI with Docker',
    ],
  },
  {
    slug: 'auto-page-object-model',
    title: 'Page Object Model (POM)',
    description:
      'Structure test automation code with the Page Object Model for maintainability and reuse.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement the Page Object Model pattern',
      'Separate page locators from test logic',
      'Create reusable page actions and assertions',
      'Apply the Screenplay Pattern for advanced abstraction',
      'Maintain POM classes as the application evolves',
    ],
  },
  {
    slug: 'auto-selenium',
    title: 'Selenium WebDriver',
    description:
      'Automate web browsers with Selenium WebDriver — cross-browser, cross-language test automation.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Selenium with Java, Python, or JavaScript',
      'Locate elements with CSS, XPath, and by attributes',
      'Handle waits: implicit, explicit, and fluent waits',
      'Manage browser sessions and cookies',
      'Run Selenium tests in a Selenium Grid or Browserstack',
    ],
  },
  {
    slug: 'auto-appium',
    title: 'Appium for Mobile Automation',
    description: 'Automate native iOS and Android apps with Appium.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Appium Server and configure capabilities',
      'Write Appium tests for Android (UiAutomator2)',
      'Write Appium tests for iOS (XCUITest driver)',
      'Apply mobile locators: accessibility ID, UiSelector, XPath',
      'Run Appium tests on device farms (Sauce Labs, BrowserStack)',
    ],
  },
  {
    slug: 'auto-data-driven',
    title: 'Data-Driven Testing',
    description:
      'Parameterize tests with external data sources for comprehensive input coverage.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply data-driven testing with parameterized test cases',
      'Read test data from CSV, JSON, and Excel files',
      'Use test data factories for generating test inputs',
      'Implement data-driven tests with pytest parametrize and JUnit',
      'Design test data management for multiple environments',
    ],
  },
  {
    slug: 'auto-framework-design',
    title: 'Automation Framework Design',
    description:
      'Design a maintainable automation framework from scratch — structure, patterns, and tooling choices.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design the directory structure for a test framework',
      'Implement a base test class with common setup/teardown',
      'Apply reporting with Allure or HTML reporters',
      'Implement screenshot and video capture on failure',
      'Design for parallelism from the start',
    ],
  },
  {
    slug: 'auto-ci-integration',
    title: 'CI Integration for Automation',
    description:
      'Run test automation in CI — parallel execution, reporting, and failing the build on failures.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run Playwright or Cypress in GitHub Actions CI',
      'Configure parallel test execution for faster runs',
      'Parse test results and publish JUnit XML reports',
      'Fail the CI pipeline on test failures',
      'Use test sharding for distributed parallel runs',
    ],
  },
  {
    slug: 'auto-visual-testing',
    title: 'Visual Regression Testing',
    description:
      'Detect UI regressions automatically with screenshot comparison using Percy or Playwright snapshots.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Percy for visual regression testing',
      'Use Playwright visual comparison with snapshot assertions',
      'Configure acceptable diff thresholds',
      'Integrate visual tests in CI for PR review',
      'Handle dynamic content in visual comparison',
    ],
  },
  {
    slug: 'auto-ai-testing',
    title: 'AI-Assisted Testing',
    description:
      'Use AI tools to generate, maintain, and improve test automation.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Copilot and Claude to generate test code',
      'Apply self-healing locators to reduce test maintenance',
      'Use Testim or Mabl for AI-powered test automation',
      'Generate test cases from user stories with LLMs',
      'Evaluate AI-generated tests for quality and coverage',
    ],
  },
  {
    slug: 'auto-api-automation',
    title: 'API Test Automation with REST-Assured & Axios',
    description:
      'Automate REST and GraphQL API testing with REST-Assured (Java), Axios (JS), and Newman for collection runs.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write API tests that validate status codes, headers, and response bodies',
      'Test authentication flows (JWT, OAuth2) in automated tests',
      'Chain API requests: create → read → update → delete flows',
      'Validate response JSON schemas programmatically',
      'Run API test collections in CI with Newman or pytest-httpx',
    ],
  },
  {
    slug: 'auto-performance-automation',
    title: 'Performance Testing with k6',
    description:
      'Script realistic load tests with k6 — virtual users, scenarios, thresholds, and CI integration.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write a k6 script with realistic user flows',
      'Configure virtual user ramp-up and steady-state scenarios',
      'Set thresholds for p95 latency and error rate',
      'Parameterize test data with CSV datasets in k6',
      'Run k6 in CI and publish results to Grafana Cloud or Datadog',
    ],
  },
  {
    slug: 'auto-test-reporting',
    title: 'Test Reporting & Dashboards',
    description:
      'Build actionable test reports with Allure, HTML reporters, and test result dashboards.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 20,
    learningObjectives: [
      'Generate Allure reports with steps, screenshots, and attachments',
      'Configure JUnit XML output for CI test result parsing',
      'Build a test trend dashboard in Grafana or Datadog',
      'Track flakiness rate and test duration over time',
      'Configure Slack or email notifications for test failures',
    ],
  },
  {
    slug: 'auto-mobile-automation',
    title: 'Mobile Test Automation with Espresso & XCUITest',
    description:
      'Write native mobile automation tests with Espresso for Android and XCUITest for iOS.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write Espresso UI tests using ViewMatchers and ViewActions',
      'Write XCUITest scenarios in Swift for iOS flows',
      'Run mobile tests on Firebase Test Lab or BrowserStack',
      'Handle Android lifecycle and configuration changes in tests',
      'Integrate mobile test runs into a mobile CI pipeline',
    ],
  },
  {
    slug: 'auto-flakiness-reduction',
    title: 'Eliminating Test Flakiness',
    description:
      'Systematically identify, triage, quarantine, and fix flaky tests in large automation suites.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 30,
    learningObjectives: [
      'Classify flakiness root causes: timing, state, network, environment',
      'Apply the quarantine pattern to isolate flaky tests',
      'Replace fixed sleeps with explicit element/network waits',
      'Eliminate shared state between parallel test workers',
      'Track flakiness rate over time and set a zero-tolerance policy',
    ],
  },
];
