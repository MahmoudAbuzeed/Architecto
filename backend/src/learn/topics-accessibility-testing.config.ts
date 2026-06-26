import type { TopicConfig } from './topics.config';

export const ACCESSIBILITY_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'a11y-fundamentals',
    title: 'Accessibility Fundamentals',
    description:
      'Understand web accessibility — WCAG, disabilities, and why accessibility testing matters legally and ethically.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the 4 WCAG principles: Perceivable, Operable, Understandable, Robust',
      'Understand the different types of disabilities: visual, motor, auditory, cognitive',
      'Identify the WCAG 2.1 and 2.2 success criteria levels: A, AA, AAA',
      'Understand legal requirements (ADA, Section 508, EAA)',
      'Explain why accessibility benefits everyone (curb-cut effect)',
    ],
  },
  {
    slug: 'a11y-manual-testing',
    title: 'Manual Accessibility Testing',
    description:
      'Test for accessibility issues manually — keyboard navigation, screen readers, and visual inspection.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test full keyboard navigation without a mouse',
      'Verify focus management and visible focus indicators',
      'Use NVDA/JAWS on Windows and VoiceOver on macOS/iOS for screen reader testing',
      'Check color contrast ratios with the eyedropper tool',
      'Verify text resize up to 200% without content loss',
    ],
  },
  {
    slug: 'a11y-automated-tools',
    title: 'Automated Accessibility Testing Tools',
    description:
      'Use axe-core, Lighthouse, and Wave to automatically detect accessibility issues.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Run Lighthouse accessibility audit in Chrome DevTools',
      'Install the axe DevTools browser extension',
      'Use the WAVE browser extension for visual inspection',
      'Interpret automated tool results and identify false negatives',
      'Understand that automated tools catch only ~30-40% of issues',
    ],
  },
  {
    slug: 'a11y-semantic-html',
    title: 'Semantic HTML for Accessibility',
    description:
      'Write semantic HTML that is inherently accessible — headings, landmarks, and ARIA.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use appropriate heading hierarchy (h1-h6)',
      'Apply HTML landmark elements: header, nav, main, footer, aside',
      'Use semantic elements: button vs div, a vs span, table for tabular data',
      'Write descriptive alt text for images',
      'Apply form labels with for/id association or aria-labelledby',
    ],
  },
  {
    slug: 'a11y-aria',
    title: 'ARIA: Accessible Rich Internet Applications',
    description:
      'Apply ARIA roles, states, and properties to make complex UI components accessible.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Understand the ARIA specification and when to use it',
      'Apply ARIA roles to custom interactive elements',
      'Use ARIA states: aria-expanded, aria-selected, aria-checked, aria-disabled',
      'Implement aria-live regions for dynamic content announcements',
      'Follow the rule "no ARIA is better than bad ARIA"',
    ],
  },
  {
    slug: 'a11y-component-testing',
    title: 'Component Accessibility Testing',
    description:
      'Test accessibility at the component level with axe-core in Jest, Vitest, and Storybook.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Integrate axe-core with jest-axe for unit-level a11y testing',
      'Use Storybook a11y addon for component-level testing',
      'Write accessible component tests with @testing-library/dom',
      'Prevent accessibility regressions in CI',
      'Apply accessibility annotations in Storybook for documentation',
    ],
  },
  {
    slug: 'a11y-e2e-testing',
    title: 'E2E Accessibility Testing',
    description:
      'Integrate accessibility testing into E2E test suites with Playwright and Cypress axe plugins.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use @axe-core/playwright for full-page accessibility scans',
      'Configure cypress-axe for Cypress E2E tests',
      'Test keyboard interactions end-to-end with Playwright',
      'Scan each page for WCAG 2.1 AA violations in CI',
      'Fail the build on new accessibility violations',
    ],
  },
  {
    slug: 'a11y-wcag-checklist',
    title: 'WCAG Compliance Testing',
    description:
      'Systematically test against WCAG 2.1 AA criteria using structured checklists and audits.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Work through a WCAG 2.1 AA compliance checklist',
      'Test each success criterion systematically',
      'Document accessibility audit findings with severity and WCAG reference',
      'Prioritize remediation by user impact and frequency',
      'Produce an accessibility conformance report (VPAT)',
    ],
  },
  {
    slug: 'a11y-inclusive-design',
    title: 'Inclusive Design Testing',
    description:
      'Test for cognitive accessibility — readability, error prevention, and complexity reduction.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Test for plain language and reading level',
      'Verify error messages are clear and suggest correction',
      'Test time limits and autoplaying content controls',
      'Apply cognitive load reduction patterns',
      'Test with cognitive disability simulations',
    ],
  },
  {
    slug: 'a11y-program',
    title: 'Building an Accessibility Testing Program',
    description:
      'Embed accessibility testing across the SDLC — training, tooling, and organizational change.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define an accessibility testing strategy across the SDLC',
      'Train designers and developers on accessibility basics',
      'Establish accessibility acceptance criteria in Definition of Done',
      'Set up continuous accessibility monitoring in production',
      'Build relationships with disabled users for user research',
    ],
  },
  {
    slug: 'a11y-mobile-native',
    title: 'Mobile and Native App Accessibility Testing',
    description:
      'Test accessibility on iOS and Android native apps using platform accessibility APIs and assistive technologies.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Test iOS apps with VoiceOver and the Accessibility Inspector, verifying accessibilityLabel, accessibilityHint, and accessibilityTraits',
      'Test Android apps with TalkBack and Accessibility Scanner, validating contentDescription and the accessibility node tree',
      'Map mobile gesture navigation (rotor, swipe, explore-by-touch) to focus order and grouped semantics',
      'Automate native a11y assertions with XCUITest/Espresso and detect missing labels or unreachable elements as failure modes',
      "Reconcile WCAG criteria with platform-specific guidance (Apple HIG, Material) where native semantics diverge from web ARIA",
    ],
  },
  {
    slug: 'a11y-ci-regression-gating',
    title: 'Accessibility CI Gating and Regression Tracking',
    description:
      'Engineer a CI pipeline that scans for accessibility violations, baselines known issues, and blocks regressions without flaky failures.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure axe-core rule sets and tags (wcag2a, wcag2aa, best-practice) to scope CI scans and reduce noise',
      'Establish a violation baseline (snapshot of known issues) and fail the build only on net-new regressions',
      'Diagnose and mitigate flaky a11y scans caused by async rendering, animations, and unstable focus timing',
      'Aggregate violations across pages into trend dashboards and enforce per-team SLAs on remediation',
      'Compare trade-offs between blocking gates and non-blocking advisory reporting for adoption versus enforcement',
    ],
  },
  {
    slug: 'a11y-data-visualization',
    title: 'Accessible Data Visualization Testing',
    description:
      'Test charts, graphs, and complex data displays for screen reader access, color independence, and keyboard interaction.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Verify charts convey data without relying on color alone using patterns, labels, and direct annotation',
      'Test SVG-based visualizations for accessible structure with role="img", title/desc, and equivalent data tables',
      'Validate that interactive charts expose keyboard navigation and announce data points via aria-live or focusable elements',
      'Measure non-text contrast (3:1) for chart strokes, gridlines, and UI affordances per WCAG 1.4.11',
      'Evaluate the trade-offs between live-region announcements, summary text, and downloadable data as alternative formats',
    ],
  },
];
