import type { TopicConfig } from './topics.config';

export const CSS_ARCHITECTURE_TOPICS: TopicConfig[] = [
  {
    slug: 'css-flexbox-grid',
    title: 'CSS Flexbox & Grid',
    description:
      'Master the two modern CSS layout systems for building any UI layout with confidence.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build responsive layouts with Flexbox (axis, alignment, wrap)',
      'Create 2D layouts with CSS Grid (template areas, fr units, minmax)',
      'Choose Flexbox vs Grid for different layout problems',
      'Implement a responsive card grid without media queries',
      'Debug layout issues with browser DevTools grid inspector',
    ],
  },
  {
    slug: 'css-custom-properties',
    title: 'CSS Custom Properties & Design Tokens',
    description:
      'Use CSS variables and design tokens to create themeable, maintainable design systems.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define and use CSS custom properties (variables)',
      'Scope CSS variables to components or the root',
      'Implement dark mode with CSS custom properties',
      'Define design tokens for colors, spacing, typography',
      'Use CSS custom properties with JavaScript for dynamic theming',
    ],
  },
  {
    slug: 'css-tailwind',
    title: 'Tailwind CSS',
    description:
      'Build UIs rapidly with utility-first CSS using Tailwind — configuration, customization, and best practices.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply Tailwind utility classes for layout, typography, and color',
      'Use responsive prefixes (sm:, md:, lg:) for responsive design',
      'Customize the Tailwind config for your design system',
      'Extract components with @apply or component abstraction',
      'Optimize Tailwind for production with content purging',
    ],
  },
  {
    slug: 'css-animations',
    title: 'CSS Animations & Transitions',
    description:
      'Create smooth, performant animations with CSS transitions, keyframes, and the Web Animations API.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply CSS transitions to interactive state changes',
      'Write @keyframes animations for complex motion',
      'Understand which properties can be animated cheaply (transform, opacity)',
      'Apply animation-timing-function for natural motion',
      'Use the Web Animations API for JavaScript-controlled animations',
    ],
  },
  {
    slug: 'css-bem',
    title: 'BEM & CSS Naming Conventions',
    description:
      'Organize CSS with BEM, SMACSS, and OOCSS — naming conventions that scale across large teams.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply BEM (Block__Element--Modifier) naming correctly',
      'Understand when BEM helps vs when it creates bloat',
      'Compare BEM with SMACSS and OOCSS',
      'Organize CSS files by feature/component',
      'Enforce naming conventions with Stylelint',
    ],
  },
  {
    slug: 'css-in-js',
    title: 'CSS-in-JS Patterns',
    description:
      'Use styled-components, Emotion, or vanilla-extract for component-scoped styles with type safety.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create styled components with styled-components or Emotion',
      'Apply dynamic styles based on props',
      'Compare CSS-in-JS runtime vs zero-runtime (vanilla-extract, Linaria)',
      'Use CSS Modules for scoped styles without a runtime',
      'Understand the performance implications of CSS-in-JS',
    ],
  },
  {
    slug: 'css-design-system-tokens',
    title: 'Design System Tokens & Theming',
    description:
      'Build a multi-brand, multi-theme design system with a robust token architecture.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define a three-tier token system: global → semantic → component',
      'Implement multi-brand theming with CSS custom properties',
      'Sync design tokens between Figma and code (Style Dictionary)',
      'Handle dark mode with semantic tokens',
      'Version and distribute design tokens as an npm package',
    ],
  },
  {
    slug: 'css-component-library',
    title: 'Building a Component Library',
    description:
      'Create a reusable React component library with Storybook, accessible defaults, and a production build.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up a component library with Vite or Rollup',
      'Document components with Storybook stories',
      'Ensure accessibility in every component by default',
      'Bundle CSS and JS for npm distribution',
      'Write and run visual regression tests with Chromatic',
    ],
  },
  {
    slug: 'css-responsive-design',
    title: 'Responsive Design Principles',
    description:
      'Design interfaces that work on any screen size — mobile-first, fluid typography, and container queries.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply mobile-first responsive design with breakpoints',
      'Use fluid typography with clamp() for seamless scaling',
      'Implement responsive images with srcset and art direction',
      'Use CSS Container Queries for component-level responsiveness',
      'Test responsive designs across devices efficiently',
    ],
  },
  {
    slug: 'css-modern-features',
    title: 'Modern CSS Features',
    description:
      'Leverage cutting-edge CSS features: :has(), @layer, @scope, logical properties, and subgrid.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use :has() selector for parent-based styling',
      'Organize styles with @layer cascade layers',
      'Apply CSS subgrid for aligned nested components',
      'Use logical properties (inline/block) for i18n-friendly layouts',
      'Implement native CSS nesting',
    ],
  },
  {
    slug: 'css-performance',
    title: 'CSS Performance',
    description:
      'Optimize CSS for fast paint times — critical CSS extraction, selector performance, and render blocking.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Extract and inline critical CSS for above-the-fold content',
      'Defer non-critical CSS loading',
      'Understand selector performance and avoid expensive selectors',
      'Reduce CSS bundle size with PurgeCSS',
      'Measure CSS impact on CLS and LCP',
    ],
  },
  {
    slug: 'css-scalable-architecture',
    title: 'Scalable CSS Architecture at Scale',
    description:
      'Tame specificity and cascade in large codebases using ITCSS layering, the inverted-triangle import order, and cascade layers to keep selector weight predictable.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Structure styles with ITCSS layers (settings, tools, generic, elements, objects, components, utilities)',
      'Diagnose and resolve specificity wars without resorting to !important',
      'Enforce a deterministic cascade with @layer ordering across vendor and app styles',
      'Quantify selector weight using the specificity algorithm to predict override behavior',
      "Choose between utility-first, BEM, and layered approaches based on a team's scale and churn",
    ],
  },
  {
    slug: 'css-rendering-internals',
    title: 'Browser Rendering Internals & CSS Performance',
    description:
      'Understand how the browser turns CSS into pixels through style, layout, paint, and composite, and exploit containment and compositing to avoid layout thrash and forced synchronous reflows.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Trace a frame through the rendering pipeline: style recalculation, layout, paint, and composite',
      'Identify forced synchronous layout (layout thrashing) caused by interleaved reads and writes',
      'Apply CSS containment (contain, content-visibility) to scope layout and paint work',
      'Promote elements to the compositor with will-change and transform without exhausting GPU memory',
      'Profile rendering bottlenecks using Chrome DevTools Performance and Layers panels',
    ],
  },
];
