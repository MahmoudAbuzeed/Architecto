import type { TopicConfig } from './topics.config';

export const ACCESSIBILITY_DESIGN_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'ad-wcag-foundations',
    title: 'WCAG Foundations & Inclusive Design Principles',
    description:
      'Learn the Web Content Accessibility Guidelines (WCAG) framework, its four principles (POUR), conformance levels, and why accessibility is both an ethical and legal imperative.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the four WCAG principles: Perceivable, Operable, Understandable, and Robust',
      'Distinguish between WCAG conformance levels A, AA, and AAA and identify which level most organizations target',
      'Apply color contrast requirements (4.5:1 for text, 3:1 for large text) using contrast checking tools',
      'Write semantic HTML that conveys meaning to assistive technologies: headings, landmarks, lists, and labels',
      'Identify the most common accessibility violations: missing alt text, poor focus management, and inaccessible forms',
    ],
  },
  {
    slug: 'ad-disability-types-barriers',
    title: 'Disability Types & Digital Barriers',
    description:
      'Understand the spectrum of disabilities — visual, auditory, motor, cognitive, and situational — and recognize how common design patterns create barriers for different user populations.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Categorize disability types: permanent, temporary, and situational impairments across visual, auditory, motor, and cognitive dimensions',
      'Identify specific digital barriers each disability type encounters: low contrast, auto-playing audio, small touch targets, and complex language',
      'Apply the social model of disability to reframe accessibility as removing environmental barriers rather than fixing users',
      'Map common UI patterns to the specific accessibility barriers they create and propose inclusive alternatives',
    ],
  },
  {
    slug: 'ad-accessible-visual-design',
    title: 'Accessible Visual Design',
    description:
      'Design visually appealing interfaces that are accessible to all — choosing color palettes with sufficient contrast, using typography for readability, and ensuring information is never conveyed by color alone.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Select color palettes that meet WCAG AA contrast ratios while maintaining brand aesthetics using tools like Stark or Color Safe',
      'Design UI elements that do not rely on color alone to convey meaning by adding icons, patterns, or text labels as secondary indicators',
      'Apply accessible typography principles: minimum font sizes, adequate line height, sufficient letter spacing, and readable font choices',
      'Create focus indicator styles that are clearly visible (minimum 3:1 contrast) and do not rely solely on browser defaults',
      'Design data visualizations that are accessible to colorblind users through texture, shape, and labeling strategies',
    ],
  },
  {
    slug: 'ad-keyboard-and-focus',
    title: 'Keyboard Accessibility & Focus Management',
    description:
      'Ensure every interactive element is fully operable via keyboard — tab order, focus trapping, skip navigation, and managing focus during dynamic content changes like modals and route transitions.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Verify that all interactive elements are reachable and operable via keyboard using Tab, Enter, Space, and Arrow keys',
      'Implement logical tab order using semantic HTML structure and tabindex values (0, -1) while avoiding positive tabindex',
      'Build skip navigation links that allow keyboard users to bypass repetitive navigation blocks',
      'Manage focus correctly during dynamic interactions: trapping focus in modals, restoring focus on close, and moving focus to new content',
      'Test keyboard accessibility by navigating an entire user flow without a mouse and documenting all keyboard traps',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'ad-assistive-tech-patterns',
    title: 'Assistive Technology & Inclusive UI Patterns',
    description:
      'Design for screen readers, keyboard navigation, switch devices, and voice control — build UI components that work for everyone using ARIA patterns and inclusive interaction design.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test a web application with a screen reader (VoiceOver, NVDA, or JAWS) and identify announcement gaps',
      'Implement keyboard navigation patterns for complex widgets: modals, tabs, dropdowns, and data grids using ARIA roles',
      'Apply the WAI-ARIA Authoring Practices to build accessible custom components with proper roles, states, and properties',
      'Design touch targets that meet minimum size requirements (44x44px) for motor-impaired users',
      'Create accessible form patterns with proper labeling, error messaging, and input assistance that work across assistive technologies',
    ],
  },
  {
    slug: 'ad-accessible-content-media',
    title: 'Accessible Content & Media',
    description:
      'Make multimedia content accessible to all users — writing effective alt text, providing captions and transcripts for audio/video, and creating documents that are readable by assistive technologies.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write descriptive alt text that conveys the purpose and content of images based on their context (informative, decorative, functional)',
      'Produce synchronized captions for video content that include speaker identification, sound effects, and musical descriptions',
      'Create accessible PDF and document formats with proper heading structure, reading order, and tagged content',
      'Design accessible data tables with proper header associations, captions, and summaries that screen readers can navigate',
    ],
  },
  {
    slug: 'ad-cognitive-accessibility',
    title: 'Cognitive Accessibility & Plain Language',
    description:
      'Design interfaces that are usable by people with cognitive disabilities, learning differences, and neurodiverse conditions — simplifying language, reducing cognitive load, and supporting diverse thinking styles.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply WCAG 2.2 cognitive accessibility success criteria including consistent navigation, error prevention, and input assistance',
      'Write content using plain language principles: short sentences, common vocabulary, active voice, and clear instructions',
      'Design for attention and memory limitations using chunking, progressive disclosure, and persistent context cues',
      'Create error prevention and recovery patterns that use clear language, inline validation, and undo capabilities',
      'Evaluate content readability using Flesch-Kincaid scores and simplify complex information without losing essential meaning',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'ad-auditing-and-compliance',
    title: 'Accessibility Auditing & Organizational Compliance',
    description:
      'Conduct comprehensive accessibility audits, build automated testing pipelines, and establish organizational processes that maintain accessibility as products evolve.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Perform a full WCAG 2.2 AA audit combining automated tools (axe, Lighthouse) with manual testing and assistive technology verification',
      'Build an accessibility testing pipeline using axe-core, Pa11y, or Playwright accessibility assertions in CI/CD',
      'Create a Voluntary Product Accessibility Template (VPAT) or Accessibility Conformance Report for enterprise compliance',
      'Design an organizational accessibility maturity model with training programs, champions, and design system integration',
      'Prioritize remediation using impact-effort analysis: map violations to user impact severity and development effort',
    ],
  },
  {
    slug: 'ad-accessible-design-systems',
    title: 'Building Accessible Design Systems',
    description:
      'Embed accessibility into design system foundations — creating component libraries with built-in ARIA patterns, automated accessibility testing for every component, and documentation that guides accessible usage.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define accessibility requirements for each design system component: required ARIA attributes, keyboard interactions, and focus behavior',
      'Build accessible component primitives (buttons, inputs, dialogs, tabs) that enforce correct semantics and prevent misuse',
      'Integrate automated accessibility tests into component development using Storybook a11y addon and unit-level ARIA assertions',
      "Create accessibility documentation for each component covering usage guidelines, do/don't examples, and screen reader announcements",
      'Establish a design system contribution process that requires accessibility review and testing before new components are merged',
    ],
  },
  {
    slug: 'ad-legal-landscape-advocacy',
    title: 'Accessibility Legal Landscape & Organizational Advocacy',
    description:
      'Navigate the legal requirements for digital accessibility across jurisdictions — ADA, Section 508, EAA, EN 301 549 — and build the business case for accessibility investment.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare accessibility legal requirements across jurisdictions: ADA (US), Section 508, European Accessibility Act, and AODA (Canada)',
      'Build a business case for accessibility investment using data on market size, legal risk, SEO benefits, and brand reputation',
      'Design an accessibility training program tailored to different roles: designers, developers, content authors, and QA testers',
      'Create an organizational accessibility roadmap that phases remediation, training, and process changes over multiple quarters',
      'Evaluate emerging accessibility standards including WCAG 3.0 draft guidelines and their potential impact on current compliance strategies',
    ],
  },
  {
    slug: 'ad-motion-animation-accessibility',
    title: 'Motion, Animation & Vestibular Safety',
    description:
      'Design animation and motion that does not trigger vestibular disorders, seizures, or distraction — honoring user motion preferences while preserving meaningful interaction feedback.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply WCAG 2.3.1 (Three Flashes) and 2.3.3 (Animation from Interactions) to identify motion that risks seizures or vestibular discomfort',
      'Honor the prefers-reduced-motion preference to provide reduced or static alternatives without removing essential meaning',
      "Decide when motion is functional (orienting, status feedback) versus decorative, and pare back only the latter rather than disabling all animation",
      'Audit parallax, autoplay carousels, and large-area transitions against vestibular safety thresholds for amplitude, speed, and trigger',
      'Define team motion-design tokens and guidelines that bound duration, easing, and scale so accessibility is enforced by default',
    ],
  },
  {
    slug: 'ad-procurement-vendor-accessibility',
    title: 'Procurement & Third-Party Accessibility Governance',
    description:
      'Embed accessibility into vendor selection and procurement so purchased software, plugins, and embedded services do not silently break organizational conformance.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Evaluate vendor VPAT and Accessibility Conformance Reports critically, distinguishing tested claims from boilerplate "supports" assertions',
      'Write accessibility acceptance criteria and WCAG 2.2 AA conformance clauses into RFPs, contracts, and statements of work',
      'Decide when to accept a partially conformant vendor with a remediation roadmap versus rejecting or wrapping it with compensating controls',
      'Establish an intake review process that tests third-party widgets and embeds in context before they ship to production',
      'Track third-party accessibility debt in a risk register and assign ownership for ongoing vendor reassessment',
    ],
  },
];
