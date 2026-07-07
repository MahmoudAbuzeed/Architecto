import type { TopicConfig } from './topics.config';

export const MANUAL_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'mt-fundamentals',
    title: 'QA & Testing Fundamentals',
    description:
      'Understand the role of QA, testing principles, and the testing pyramid.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the purpose of QA in software development',
      'Describe the testing pyramid: unit → integration → E2E',
      'Distinguish verification vs validation',
      'Explain the difference between error, defect, and failure',
      'Understand static vs dynamic testing',
    ],
  },
  {
    slug: 'mt-test-planning',
    title: 'Test Planning',
    description:
      'Create comprehensive test plans that define scope, approach, resources, and schedule.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a test plan document with scope, objectives, and approach',
      'Define in-scope and out-of-scope items',
      'Identify test objectives and success criteria',
      'Estimate testing effort and timelines',
      'Define entry and exit criteria for testing phases',
    ],
  },
  {
    slug: 'mt-test-case-design',
    title: 'Test Case Design Techniques',
    description:
      'Design effective test cases using black-box techniques — equivalence partitioning, boundary value analysis, and decision tables.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply equivalence partitioning to reduce test cases',
      'Use boundary value analysis for range testing',
      'Create decision tables for complex logic',
      'Apply state transition testing for workflow systems',
      'Write clear, reproducible test cases with steps and expected results',
    ],
  },
  {
    slug: 'mt-bug-reporting',
    title: 'Bug Reporting & Defect Management',
    description:
      'Write bug reports that developers can actually fix — reproducing, documenting, and tracking defects.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write clear, reproducible bug reports with steps to reproduce',
      'Classify defect severity and priority correctly',
      'Use Jira for defect tracking and lifecycle management',
      'Attach relevant logs, screenshots, and recordings',
      'Apply defect triage processes for prioritization',
    ],
  },
  {
    slug: 'mt-exploratory-testing',
    title: 'Exploratory Testing',
    description:
      'Test software intuitively and creatively — charter-based exploration, heuristics, and session-based testing.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply exploratory testing as a complement to scripted testing',
      'Use test charters for focused exploration',
      'Apply testing heuristics (SFDPOT, RCRCRC)',
      'Document findings with session sheets',
      'Combine exploratory testing with other test types',
    ],
  },
  {
    slug: 'mt-regression-testing',
    title: 'Regression Testing',
    description:
      "Efficiently verify that bug fixes and new features don't break existing functionality.",
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define a regression test suite from the full test case library',
      'Prioritize regression tests by risk and coverage',
      'Maintain regression test suites as the system evolves',
      'Track regression testing metrics: coverage, pass rate, execution time',
      'Automate high-value regression tests',
    ],
  },
  {
    slug: 'mt-test-management-tools',
    title: 'Test Management Tools',
    description:
      'Use TestRail, Zephyr, and Xray to manage test cases, plans, and execution results.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Organize test cases in TestRail with suites and sections',
      'Create test plans and runs in TestRail',
      'Integrate TestRail with Jira for defect linking',
      'Use Zephyr Scale for Jira-native test management',
      'Generate test reports and coverage metrics',
    ],
  },
  {
    slug: 'mt-uat',
    title: 'User Acceptance Testing (UAT)',
    description:
      'Lead UAT with business stakeholders — planning, execution, and sign-off processes.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Plan a UAT cycle with business users',
      'Write user-focused acceptance criteria as test conditions',
      'Facilitate UAT sessions and collect feedback',
      'Manage UAT defects and prioritization with stakeholders',
      'Obtain formal UAT sign-off for release approval',
    ],
  },
  {
    slug: 'mt-risk-based',
    title: 'Risk-Based Testing',
    description:
      'Focus testing effort on the highest-risk areas — risk analysis, prioritization, and coverage.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply risk-based testing: identify risks × impact × likelihood',
      'Create risk matrices for test prioritization',
      'Adjust test depth based on risk level',
      'Communicate risk-based testing decisions to stakeholders',
      'Review and update risk assessments during the project',
    ],
  },
  {
    slug: 'mt-metrics',
    title: 'QA Metrics & Reporting',
    description:
      'Measure QA effectiveness with metrics — defect density, test coverage, and escape rate.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Calculate defect density, defect escape rate, and detection rate',
      'Measure test execution progress and pass/fail ratios',
      'Track test coverage (requirements and code coverage)',
      'Build QA dashboards for management reporting',
      'Use metrics to identify process improvement opportunities',
    ],
  },
  {
    slug: 'mt-agile-qa',
    title: 'QA in Agile Teams',
    description:
      'Integrate QA effectively in Agile — sprint testing, Definition of Done, and shift-left testing.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply shift-left testing: involve QA from story creation',
      'Contribute to Definition of Done with testability criteria',
      'Test in sprint alongside development',
      'Write acceptance criteria collaboratively using BDD (Given-When-Then)',
      'Balance testing debt with feature testing in sprints',
    ],
  },
  {
    slug: 'mt-api-testing',
    title: 'Manual API Testing with Postman',
    description:
      'Validate REST APIs by hand using Postman — crafting requests, asserting on status codes and payloads, and chaining authenticated flows.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Construct GET, POST, PUT, PATCH, and DELETE requests with correct headers and bodies in Postman',
      'Verify HTTP status codes, response schemas, and error envelopes against the API contract',
      'Chain requests using Postman environments and variables to pass tokens and IDs between calls',
      'Test authentication and authorization flows including bearer tokens, refresh, and 401/403 boundaries',
      'Probe negative and edge cases such as malformed payloads, missing fields, and pagination limits',
    ],
  },
  {
    slug: 'mt-accessibility-testing',
    title: 'Manual Accessibility Testing',
    description:
      'Evaluate web interfaces against WCAG 2.1 using keyboard navigation, screen readers, and contrast checks to surface barriers automated scans miss.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map WCAG 2.1 success criteria to concrete manual test steps at levels A and AA',
      'Navigate and operate full workflows using only the keyboard to detect focus traps and missing focus order',
      'Verify semantics and announcements with screen readers such as NVDA and VoiceOver',
      'Assess color contrast ratios and non-text alternatives for images, icons, and media',
      'Distinguish defects automated tools like axe miss from those they catch, and document remediation guidance',
    ],
  },
];
