import type { TopicConfig } from './topics.config';

export const ACCESSIBILITY_TOPICS: TopicConfig[] = [
  {
    slug: 'a11y-wcag-fundamentals',
    title: 'WCAG 2.1 Fundamentals',
    description:
      'Understand the Web Content Accessibility Guidelines — the four principles (POUR) and key success criteria.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the four WCAG principles: Perceivable, Operable, Understandable, Robust',
      'Understand WCAG conformance levels A, AA, and AAA',
      'Identify the most impactful WCAG 2.1 success criteria',
      'Explain the legal requirements for accessibility in your region',
      'Locate WCAG quick reference and use it for audits',
    ],
  },
  {
    slug: 'a11y-semantic-html',
    title: 'Semantic HTML for Accessibility',
    description:
      'Use the right HTML elements to convey meaning to assistive technologies — headings, landmarks, lists, and more.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use heading levels (h1-h6) to create logical document structure',
      'Apply landmark elements: main, nav, header, footer, aside',
      'Use lists (ul, ol) and tables with proper headers',
      'Implement accessible forms with labels and fieldsets',
      'Choose between button and anchor elements appropriately',
    ],
  },
  {
    slug: 'a11y-keyboard-navigation',
    title: 'Keyboard Navigation',
    description:
      'Ensure every interactive element is reachable and operable with a keyboard only.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Test an application using only the keyboard',
      'Manage focus order to follow visual/logical order',
      'Avoid keyboard traps in modals and custom widgets',
      'Implement skip navigation links',
      'Style focus indicators visibly without hiding them',
    ],
  },
  {
    slug: 'a11y-color-contrast',
    title: 'Color & Contrast',
    description:
      'Design with color contrast ratios that meet WCAG requirements and work for color-blind users.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Calculate contrast ratios for text and background',
      'Meet WCAG AA (4.5:1 normal text, 3:1 large text) requirements',
      'Design so information is not conveyed by color alone',
      'Test with color blindness simulators',
      'Use accessible color palette tools (Accessible Colors, Contrast Checker)',
    ],
  },
  {
    slug: 'a11y-images-media',
    title: 'Accessible Images & Media',
    description:
      'Provide text alternatives for images, transcripts for audio, and captions for video.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write meaningful alt text for informative images',
      'Use empty alt="" for decorative images',
      'Provide captions and transcripts for video/audio',
      'Make complex images (charts, infographics) accessible with descriptions',
      'Use accessible SVGs with title and aria-label',
    ],
  },
  {
    slug: 'a11y-aria',
    title: 'ARIA: Accessible Rich Internet Applications',
    description:
      'Use ARIA roles, properties, and states to make custom interactive widgets accessible.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the first rule of ARIA: use native HTML when possible',
      'Use ARIA roles to define widget types (role="dialog", "menu", "tab")',
      'Set ARIA states and properties: aria-expanded, aria-selected, aria-label',
      'Implement aria-live regions for dynamic content announcements',
      'Avoid common ARIA misuses that break accessibility',
    ],
  },
  {
    slug: 'a11y-accessible-components',
    title: 'Building Accessible Components',
    description:
      'Build production-ready accessible modals, dropdowns, tabs, and data tables following ARIA patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build an accessible modal dialog with focus trap and ARIA',
      'Implement accessible tabs with keyboard navigation (arrow keys)',
      'Build an accessible dropdown/combobox',
      'Create an accessible data table with proper headers and row relationships',
      'Use Headless UI or Radix UI primitives as accessible foundations',
    ],
  },
  {
    slug: 'a11y-forms',
    title: 'Accessible Forms',
    description:
      'Design forms that work for everyone — proper labeling, error handling, and assistive technology support.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Associate every form field with a visible label',
      'Implement inline error messages linked to inputs via aria-describedby',
      'Provide clear error summary at the top of failed forms',
      'Use autocomplete attributes for personalization and ease of entry',
      'Test form accessibility with a screen reader',
    ],
  },
  {
    slug: 'a11y-screen-reader-testing',
    title: 'Screen Reader Testing',
    description:
      'Test your application with real screen readers — NVDA, JAWS, VoiceOver, and TalkBack.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Navigate with VoiceOver on macOS (basic commands)',
      'Test on Windows with NVDA and Chrome',
      'Test mobile apps with iOS VoiceOver and Android TalkBack',
      'Identify and fix common screen reader issues',
      'Combine manual screen reader tests with automated checks',
    ],
  },
  {
    slug: 'a11y-testing-automation',
    title: 'Automated Accessibility Testing',
    description:
      'Integrate axe-core, Lighthouse, and CI pipelines to catch accessibility issues automatically.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run axe-core in Jest/Vitest unit tests with jest-axe',
      'Add Lighthouse accessibility audits to CI',
      'Use Playwright accessibility snapshots for regression testing',
      'Understand the limits of automated testing (only ~40% of issues)',
      'Build an accessibility testing matrix combining manual and automated',
    ],
  },
  {
    slug: 'a11y-design-system',
    title: 'Accessibility in Design Systems',
    description:
      'Build accessibility into your design system so every team in your organization ships accessible products.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Document accessibility requirements in component specs',
      'Build accessible tokens (focus rings, color contrast ratios)',
      'Test all design system components against WCAG 2.1 AA',
      'Train product designers and engineers on accessibility basics',
      'Track accessibility compliance across products with a VPAT',
    ],
  },
  {
    slug: 'a11y-legal-compliance',
    title: 'Legal Compliance & Auditing',
    description:
      'Navigate WCAG conformance claims, VPAT documentation, ADA/EN 301 549 legal requirements, and audit processes.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Understand ADA, Section 508, and EN 301 549 requirements',
      'Complete a Voluntary Product Accessibility Template (VPAT)',
      'Conduct a WCAG 2.1 AA conformance audit and write a report',
      'Remediate high-priority accessibility issues systematically',
      'Create an accessibility roadmap and track progress',
    ],
  },
  {
    slug: 'a11y-spa-focus-management',
    title: 'Focus Management in Single-Page Apps',
    description:
      'Manage focus across client-side route transitions and dynamic content updates so assistive technology users stay oriented in SPAs built with React Router, Vue Router, or similar.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Programmatically move focus to a route heading or main landmark on client-side navigation, since SPA route changes do not reset focus like full page loads',
      'Announce route changes to screen readers using an aria-live="polite" region or a dedicated focusable route-status element',
      "Implement focus restoration that returns focus to the triggering control after dismissing modals, drawers, and toasts using stored element references",
      'Apply tabindex="-1" with .focus() to non-interactive containers correctly, avoiding the focus-loss failure mode when DOM nodes unmount mid-transition',
      'Diagnose lost or trapped focus during async data loads and Suspense boundaries using browser devtools document.activeElement inspection',
    ],
  },
];
