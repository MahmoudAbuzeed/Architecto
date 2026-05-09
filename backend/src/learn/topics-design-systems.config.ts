import type { TopicConfig } from './topics.config';

export const DESIGN_SYSTEMS_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────
  {
    slug: 'ds-what-is-design-system',
    title: 'What Is a Design System',
    description:
      'Understand what design systems are, why organizations need them, and how they differ from style guides and pattern libraries.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define design systems and their key components',
      'Differentiate between style guides, pattern libraries, and design systems',
      'Identify the benefits of design systems for teams and products',
      'Explore real-world design systems (Material, Carbon, Polaris)',
    ],
  },
  {
    slug: 'ds-atomic-design',
    title: 'Atomic Design Methodology',
    description:
      "Learn Brad Frost's atomic design methodology to structure components from atoms to pages in a scalable hierarchy.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Understand atoms, molecules, organisms, templates, and pages',
      'Classify existing UI elements into atomic categories',
      'Design composable components that combine predictably',
      'Apply atomic design thinking to component architecture',
    ],
  },
  {
    slug: 'ds-design-tokens',
    title: 'Design Tokens Fundamentals',
    description:
      'Learn to define and use design tokens for colors, spacing, typography, and shadows as the foundation of a design system.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define design tokens and their role in the design system',
      'Create token taxonomies for color, spacing, and typography',
      'Understand token formats (JSON, YAML) and naming conventions',
      'Map tokens between design tools and code',
    ],
  },
  {
    slug: 'ds-component-documentation',
    title: 'Component Documentation',
    description:
      'Write clear, useful component documentation including usage guidelines, props/API reference, and accessibility notes.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Document component anatomy and variants',
      "Write do/don't usage guidelines with examples",
      'Document accessibility requirements per component',
      'Create interactive component playgrounds and code examples',
    ],
  },
  {
    slug: 'ds-style-guides-vs-systems',
    title: 'Style Guides vs Design Systems',
    description:
      'Understand the spectrum from static style guides to living design systems and choose the right approach for your team.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare static documentation vs living component libraries',
      'Assess team readiness for a full design system',
      'Plan a phased approach to building a design system',
      'Understand the maintenance cost of design systems',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────
  {
    slug: 'ds-token-architecture',
    title: 'Token Architecture & Theming',
    description:
      'Design multi-layer token architectures that support theming, dark mode, and brand customization across products.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design global, alias, and component-level token layers',
      'Build theme-able token structures for light/dark modes',
      'Handle semantic vs primitive token naming',
      'Implement token transforms for multiple platforms (web, iOS, Android)',
    ],
  },
  {
    slug: 'ds-component-api-design',
    title: 'Component API Design',
    description:
      'Design component APIs (props, slots, events) that are intuitive, flexible, and consistent across the system.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design consistent prop naming conventions',
      'Balance flexibility with opinionated defaults',
      'Handle composition patterns (slots, render props, children)',
      'Design backward-compatible component API evolution',
    ],
  },
  {
    slug: 'ds-accessibility-in-systems',
    title: 'Accessibility in Design Systems',
    description:
      'Bake accessibility into design system components so that every consumer inherits accessible patterns by default.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build accessible components with proper ARIA attributes',
      'Implement keyboard navigation patterns in reusable components',
      'Design focus management for complex components (modals, menus)',
      'Create accessibility testing checklists for component review',
    ],
  },
  {
    slug: 'ds-versioning-changelog',
    title: 'Versioning & Change Management',
    description:
      'Manage design system releases with semantic versioning, changelogs, and migration guides for consumers.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply semantic versioning to component releases',
      'Write clear changelogs and migration guides',
      'Handle breaking changes with deprecation strategies',
      'Coordinate design and code releases across teams',
    ],
  },
  {
    slug: 'ds-design-dev-handoff',
    title: 'Design-Dev Handoff Workflows',
    description:
      'Establish efficient workflows between designers and developers for implementing, reviewing, and iterating on components.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create design specs that map to code implementation',
      'Use design tool plugins for token and component sync',
      'Establish review processes for visual fidelity',
      'Build feedback loops between design and engineering',
    ],
  },
  {
    slug: 'ds-multi-platform-systems',
    title: 'Multi-Platform Design Systems',
    description:
      'Build design systems that serve web, iOS, Android, and other platforms from a single source of truth.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design platform-agnostic component specifications',
      'Transform tokens for multiple platform outputs',
      'Handle platform-specific component variations',
      'Maintain parity across web and native implementations',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────
  {
    slug: 'ds-governance',
    title: 'Design System Governance',
    description:
      'Establish governance models, contribution workflows, and decision-making processes for sustainable design system growth.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 40,
    learningObjectives: [
      'Choose between centralized, federated, and hybrid governance',
      'Design contribution workflows for external teams',
      'Establish component acceptance criteria and review processes',
      'Handle competing requirements from multiple product teams',
    ],
  },
  {
    slug: 'ds-measuring-adoption',
    title: 'Measuring Adoption & ROI',
    description:
      'Track design system adoption, measure its impact on development velocity and consistency, and demonstrate ROI.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define adoption metrics (coverage, usage, satisfaction)',
      'Build dashboards tracking component usage across products',
      'Calculate development time savings from design system adoption',
      'Present ROI data to leadership for continued investment',
    ],
  },
  {
    slug: 'ds-open-source-systems',
    title: 'Open-Source Design Systems',
    description:
      'Learn from and contribute to open-source design systems, understanding their architecture and community practices.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Analyze architecture patterns from top open-source systems',
      'Evaluate when to adopt, fork, or build from scratch',
      'Contribute components back to open-source communities',
      'Handle the unique challenges of public design system maintenance',
    ],
  },
  {
    slug: 'ds-tooling-automation',
    title: 'Design System Tooling & Automation',
    description:
      'Automate design system workflows including token generation, visual regression testing, documentation, and publishing.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Set up automated visual regression testing with Chromatic or Percy',
      'Automate token transforms with Style Dictionary',
      'Generate documentation from component source code',
      'Build CI/CD pipelines for design system publishing',
    ],
  },
];
