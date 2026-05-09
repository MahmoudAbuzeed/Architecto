import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// FRONTEND — BEGINNER: Core web fundamentals every frontend engineer needs.
// ═══════════════════════════════════════════════════════════════════════

const FRONTEND_BEGINNER: TopicConfig[] = [
  {
    slug: 'fe-html-semantics',
    title: 'HTML Semantics & Structure',
    description:
      'HTML is the skeleton of the web. Learn semantic HTML5 elements, document structure, accessibility roles, and why choosing the right elements matters for SEO and assistive technologies.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Choose semantic HTML5 elements (header, nav, main, article, section) over div soup',
      'Structure a document with proper heading hierarchy for accessibility and SEO',
      'Use ARIA roles and attributes to enhance accessibility for screen readers',
      'Write valid, well-formed HTML and validate it with W3C tools',
      'Embed media, forms, and interactive elements correctly',
    ],
  },
  {
    slug: 'fe-css-fundamentals',
    title: 'CSS Fundamentals',
    description:
      'CSS makes the web beautiful. Master the box model, specificity, selectors, cascade, and layout fundamentals that every frontend engineer needs to know cold.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the CSS box model: content, padding, border, margin',
      'Master the cascade, specificity, and inheritance rules',
      'Select elements precisely with combinators, pseudo-classes, and pseudo-elements',
      'Use CSS custom properties (variables) for maintainable theming',
      'Debug layout issues with browser DevTools',
    ],
  },
  {
    slug: 'fe-flexbox-grid',
    title: 'Flexbox & CSS Grid',
    description:
      'Modern CSS layouts with Flexbox and Grid. Learn when to use each, their core properties, and how to build complex, responsive layouts without hacks.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build one-dimensional layouts with Flexbox: alignment, wrapping, order',
      'Create two-dimensional grid layouts with CSS Grid: tracks, areas, and placement',
      'Combine Flexbox and Grid for complex real-world layouts',
      'Center elements horizontally and vertically using both techniques',
      'Decide when to use Flexbox vs Grid for a given layout problem',
    ],
  },
  {
    slug: 'fe-responsive-design',
    title: 'Responsive Design',
    description:
      'Build UIs that look great on any device. Learn media queries, mobile-first design, fluid typography, responsive images, and viewport best practices.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply a mobile-first design strategy with progressive enhancement',
      'Write media queries targeting common breakpoints and specific conditions',
      'Use relative units (rem, em, %, vw, vh) for fluid layouts',
      'Implement responsive images with srcset and sizes attributes',
      'Test responsive behavior across device sizes with browser DevTools',
    ],
  },
  {
    slug: 'fe-javascript-essentials',
    title: 'JavaScript Essentials',
    description:
      'JavaScript powers interactive web experiences. Master the core language: data types, functions, scope, closures, the event loop, and DOM manipulation.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 40,
    learningObjectives: [
      'Understand JavaScript data types, coercion, and equality (== vs ===)',
      'Explain closures and lexical scope with practical examples',
      'Manipulate the DOM: query, create, modify, and remove elements',
      'Handle user events with addEventListener and event delegation',
      'Explain the event loop, call stack, and why JavaScript is single-threaded',
    ],
  },
  {
    slug: 'fe-es6-modern-javascript',
    title: 'Modern JavaScript (ES6+)',
    description:
      'ES6+ transformed JavaScript into a modern language. Learn arrow functions, destructuring, spread, modules, template literals, optional chaining, and nullish coalescing.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use destructuring for objects and arrays to write cleaner code',
      'Apply spread and rest operators for immutable data transformations',
      'Write modular code with ES6 import/export',
      'Use optional chaining (?.) and nullish coalescing (??) safely',
      'Understand Promises and async/await for asynchronous programming',
    ],
  },
  {
    slug: 'fe-typescript-basics',
    title: 'TypeScript Basics',
    description:
      'TypeScript adds static typing to JavaScript. Learn type annotations, interfaces, generics, union types, and how TypeScript prevents entire classes of runtime errors.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Add type annotations to variables, functions, and return values',
      'Define interfaces and type aliases for object shapes',
      'Use union types, intersection types, and type guards',
      'Write generic functions and components',
      'Configure tsconfig.json with strict mode for maximum safety',
    ],
  },
  {
    slug: 'fe-react-fundamentals',
    title: 'React Fundamentals',
    description:
      'React is the most widely used frontend library. Learn components, props, state, JSX, and the mental model of declarative UI development.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the React component model and the virtual DOM',
      'Write functional components with props and controlled state',
      'Understand one-way data flow and why it simplifies reasoning',
      'Handle events and form inputs in React',
      'Apply the React key prop correctly and explain why it matters',
    ],
  },
  {
    slug: 'fe-react-hooks',
    title: 'React Hooks',
    description:
      'Hooks are the foundation of modern React. Master useState, useEffect, useRef, useMemo, useCallback, and useContext to build powerful, efficient components.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use useState for local component state with immutable updates',
      'Manage side effects with useEffect and its dependency array',
      'Prevent unnecessary re-renders with useMemo and useCallback',
      'Access DOM elements and persist mutable values with useRef',
      'Share state across a component tree with useContext',
    ],
  },
  {
    slug: 'fe-api-integration',
    title: 'API Integration & Data Fetching',
    description:
      'Frontend apps live or die by their API integration. Learn fetch, Axios, error handling, loading states, and modern data fetching patterns with React Query or SWR.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Fetch data with the Fetch API and handle errors, loading, and success states',
      'Use Axios for request interceptors, base URLs, and error transformation',
      'Implement React Query or SWR for caching, background refetching, and optimistic updates',
      'Handle pagination, infinite scroll, and search with debouncing',
      'Secure API calls with authentication headers and CSRF protection',
    ],
  },
  {
    slug: 'fe-css-components-tailwind',
    title: 'CSS-in-JS & Tailwind',
    description:
      'Modern CSS architecture: Tailwind utility-first, CSS Modules, styled-components, and when to use each. Learn to build scalable component styling systems.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build UIs rapidly with Tailwind CSS utility classes',
      'Use Tailwind plugins and design tokens for consistent theming',
      'Scope styles with CSS Modules to avoid global conflicts',
      'Apply styled-components or Emotion for dynamic styles based on props',
      'Choose the right CSS architecture for a given project scale',
    ],
  },
  {
    slug: 'fe-routing-navigation',
    title: 'Client-Side Routing',
    description:
      'Single-page applications need client-side routing. Learn React Router, URL params, nested routes, route guards, code splitting, and lazy loading.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up React Router with nested and layout routes',
      'Use URL params, query strings, and navigate programmatically',
      'Protect routes with authentication guards',
      'Split bundles by route with React.lazy and Suspense',
      'Handle 404s, redirects, and deep linking correctly',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// FRONTEND — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const FRONTEND_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'fe-state-management',
    title: 'State Management Patterns',
    description:
      'As applications grow, state management becomes critical. Compare Redux, Zustand, Jotai, and Recoil. Understand when local state is enough vs when you need global state.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Identify when component state, context, or global state is appropriate',
      'Implement global state with Redux Toolkit or Zustand',
      'Apply the selector pattern for derived state and performance',
      'Debug state changes with Redux DevTools or Zustand middleware',
      'Normalize relational data in the store to avoid duplication',
    ],
  },
  {
    slug: 'fe-performance-optimization',
    title: 'Frontend Performance Optimization',
    description:
      'Performance is a feature. Learn Core Web Vitals, bundle optimization, image optimization, code splitting, memoization, and runtime performance with the Chrome DevTools profiler.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 40,
    learningObjectives: [
      'Measure Core Web Vitals (LCP, FID, CLS) and interpret Lighthouse reports',
      'Reduce bundle size with tree shaking, code splitting, and dynamic imports',
      'Optimize images with modern formats (WebP, AVIF), lazy loading, and srcset',
      'Profile React component re-renders with DevTools and fix with memo, useMemo',
      'Apply virtualization for long lists with react-virtual or react-window',
    ],
  },
  {
    slug: 'fe-testing',
    title: 'Frontend Testing',
    description:
      'Test-driven frontend development. Learn unit testing with Vitest, component testing with Testing Library, and end-to-end testing with Playwright or Cypress.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write unit tests for utility functions with Vitest or Jest',
      'Test React components with Testing Library using user-centric queries',
      'Mock API calls with MSW (Mock Service Worker) for integration tests',
      'Write end-to-end tests with Playwright for critical user journeys',
      'Apply the testing trophy: balance unit, integration, and E2E tests',
    ],
  },
  {
    slug: 'fe-accessibility',
    title: 'Web Accessibility (a11y)',
    description:
      'Build web apps that everyone can use. Learn WCAG guidelines, keyboard navigation, screen reader compatibility, ARIA patterns, and automated accessibility auditing.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply WCAG 2.1 Level AA guidelines to web interfaces',
      'Ensure full keyboard navigability and visible focus indicators',
      'Use ARIA live regions for dynamic content updates',
      'Test with screen readers (NVDA, VoiceOver) and automated tools (axe-core)',
      'Build accessible custom components: modals, dropdowns, and date pickers',
    ],
  },
  {
    slug: 'fe-design-systems',
    title: 'Design Systems & Component Libraries',
    description:
      'Design systems create consistency at scale. Learn how to build, document, and maintain a component library with Storybook, design tokens, and accessibility built in.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define design tokens (colors, spacing, typography) as the foundation of a design system',
      'Document components with Storybook stories and controls',
      'Build accessible, polymorphic component APIs with TypeScript',
      'Version and publish a component library as an npm package',
      'Align design and engineering with Figma tokens and code synchronization',
    ],
  },
  {
    slug: 'fe-ssr-ssg',
    title: 'SSR & SSG with Next.js',
    description:
      'Server-Side Rendering and Static Site Generation unlock performance and SEO. Learn Next.js rendering strategies: SSR, SSG, ISR, and the App Router.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 40,
    learningObjectives: [
      'Compare CSR, SSR, SSG, and ISR: when each rendering strategy wins',
      'Use Next.js App Router with Server and Client Components',
      'Fetch data server-side for SEO-critical pages',
      'Generate static pages at build time with dynamic segments',
      'Optimize images and fonts with next/image and next/font',
    ],
  },
  {
    slug: 'fe-web-security',
    title: 'Frontend Security',
    description:
      'Frontend applications are attack surfaces. Learn XSS, CSRF, clickjacking, secure cookies, CSP headers, and how to build secure authentication flows.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 35,
    learningObjectives: [
      'Prevent XSS by escaping output, avoiding innerHTML, and using DOMPurify',
      'Implement CSRF protection with SameSite cookies and tokens',
      'Configure a strict Content Security Policy (CSP) to block injections',
      'Store tokens securely: cookies vs localStorage trade-offs',
      'Implement OAuth 2.0 PKCE flow for secure frontend authentication',
    ],
  },
  {
    slug: 'fe-animations',
    title: 'Web Animations & Motion Design',
    description:
      'Animations make UIs feel alive. Learn CSS transitions, Web Animations API, Framer Motion, and how to use animation to guide user attention and communicate state.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create smooth transitions with CSS transition and animation properties',
      'Build orchestrated animations with Framer Motion variants and gestures',
      'Apply animation principles: easing, timing, staggering, and spring physics',
      'Animate layout changes with Framer Motion layout animations',
      'Respect prefers-reduced-motion for accessible animations',
    ],
  },
  {
    slug: 'fe-forms-validation',
    title: 'Forms & Validation',
    description:
      'Forms are the primary way users interact with apps. Learn React Hook Form, Zod schema validation, error UX, accessibility, and handling complex multi-step forms.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build forms with React Hook Form for performance and simplicity',
      'Validate schemas with Zod for type-safe validation',
      'Display errors with proper ARIA attributes for accessibility',
      'Build multi-step wizards with form state persistence',
      'Handle file uploads, rich text editors, and complex field arrays',
    ],
  },
  {
    slug: 'fe-micro-frontends',
    title: 'Micro-Frontend Architecture',
    description:
      'Scale frontend development across multiple teams. Learn micro-frontend patterns: Module Federation, iframe isolation, Web Components, and when to use micro-frontends.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the micro-frontend trade-offs: team independence vs consistency',
      'Implement Module Federation with Webpack 5 or Vite',
      'Share state and design systems across micro-frontends',
      'Handle routing in a micro-frontend shell application',
      'Decide when micro-frontends solve real problems vs add complexity',
    ],
  },
  {
    slug: 'fe-real-time-uis',
    title: 'Real-Time UIs',
    description:
      'Modern apps need live data. Learn WebSockets, Server-Sent Events, and WebRTC. Build chat interfaces, live dashboards, and collaborative editing features.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 35,
    learningObjectives: [
      'Compare WebSockets, SSE, and polling for real-time communication',
      'Build a WebSocket client with reconnection and heartbeat logic',
      'Display live server data with Server-Sent Events',
      'Handle optimistic updates for responsive real-time UIs',
      'Implement basic collaborative editing with Operational Transforms or CRDTs',
    ],
  },
  {
    slug: 'fe-build-tooling',
    title: 'Build Tools & Bundlers',
    description:
      'Understand the tools that build modern frontend apps. Learn Vite, Webpack, esbuild, and how to configure them for development efficiency and production optimization.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the role of bundlers: module resolution, tree shaking, code splitting',
      'Configure Vite for a modern development experience with HMR',
      'Analyze bundle size with rollup-plugin-visualizer or webpack-bundle-analyzer',
      'Set up path aliases, environment variables, and plugins',
      'Configure separate build outputs for development and production',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// FRONTEND — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const FRONTEND_ADVANCED: TopicConfig[] = [
  {
    slug: 'fe-react-architecture',
    title: 'React Application Architecture',
    description:
      'Architect large-scale React applications. Learn feature-based folder structure, clean architecture, dependency inversion, and patterns that scale to millions of users.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design a scalable folder structure with feature-based or domain-driven organization',
      'Apply dependency inversion to decouple UI from business logic',
      'Implement custom hooks as the service layer for business logic',
      'Use the Facade pattern to abstract complex API interactions',
      'Document architectural decisions with ADRs for team alignment',
    ],
  },
  {
    slug: 'fe-rendering-optimization',
    title: 'Advanced Rendering Optimization',
    description:
      'Push React rendering performance to its limits. Learn concurrent rendering, Suspense, Transitions, and how to use React DevTools Profiler to eliminate jank.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Use React.startTransition to defer non-urgent state updates',
      'Implement Suspense boundaries for async data with streaming SSR',
      'Profile component render timing with React DevTools Profiler',
      'Reduce reconciliation cost with proper component decomposition',
      'Use web workers for CPU-intensive computations off the main thread',
    ],
  },
  {
    slug: 'fe-webgl-canvas',
    title: 'WebGL & Canvas',
    description:
      'Harness GPU power in the browser. Learn Canvas 2D, WebGL fundamentals, Three.js for 3D graphics, and when to use GPU acceleration for data visualizations.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 50,
    learningObjectives: [
      'Draw and animate 2D graphics with the Canvas API',
      'Understand the WebGL pipeline: vertex shaders, fragment shaders, and buffers',
      'Build 3D scenes with Three.js: meshes, lights, cameras, and materials',
      'Render large datasets with WebGL-based chart libraries (deck.gl)',
      'Optimize WebGL performance with instancing and draw call batching',
    ],
  },
  {
    slug: 'fe-pwa',
    title: 'Progressive Web Apps',
    description:
      'Build installable, offline-capable web applications. Learn Service Workers, Cache API, Web Push, Background Sync, and the principles of Progressive Enhancement.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 40,
    learningObjectives: [
      'Register and lifecycle-manage a Service Worker',
      'Implement caching strategies: cache-first, network-first, stale-while-revalidate',
      'Enable offline functionality with IndexedDB and Background Sync',
      'Send Web Push notifications with VAPID authentication',
      'Pass PWA criteria and make the app installable on desktop and mobile',
    ],
  },
  {
    slug: 'fe-monorepo',
    title: 'Frontend Monorepos',
    description:
      'Manage large frontend codebases with monorepos. Learn Turborepo or Nx for build caching, task orchestration, shared packages, and CI/CD optimization.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 40,
    learningObjectives: [
      'Set up a monorepo with Turborepo and workspace packages',
      'Use build caching to speed up CI/CD by 10x',
      'Share UI components, utilities, and types across applications',
      'Configure consistent tooling: ESLint, Prettier, TypeScript across packages',
      'Implement change detection to only build/test affected packages',
    ],
  },
  {
    slug: 'fe-custom-hooks-libraries',
    title: 'Custom Hooks & Library Design',
    description:
      'Design reusable hooks and frontend libraries. Learn API design, composability, testing strategies, and how to publish hooks as open source or internal packages.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design composable hook APIs that follow the "one hook, one concern" principle',
      'Implement advanced hook patterns: useSyncExternalStore, useReducer state machines',
      'Test custom hooks in isolation with renderHook from Testing Library',
      'Document hooks with TypeDoc and usage examples',
      'Publish a hooks library with proper TypeScript types and tree-shaking support',
    ],
  },
  {
    slug: 'fe-i18n-l10n',
    title: 'Internationalization & Localization',
    description:
      'Build global apps that speak every language. Learn i18next, React-intl, RTL support, date/number formatting, and managing translation workflows.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up i18next with namespace-based translations and lazy loading',
      'Handle pluralization, interpolation, and rich text formatting',
      'Support RTL (right-to-left) layouts with CSS logical properties',
      'Format dates, numbers, and currencies with the Intl API',
      'Manage translation workflows with automated extraction and CI/CD integration',
    ],
  },
  {
    slug: 'fe-observability',
    title: 'Frontend Observability',
    description:
      "Understand what's happening in your users' browsers. Learn error tracking (Sentry), performance monitoring (Real User Monitoring), analytics, and session replay.",
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up Sentry for error tracking with source maps and user context',
      'Capture Core Web Vitals with the web-vitals library',
      'Implement Real User Monitoring (RUM) for production performance data',
      'Add session replay to understand user behavior and reproduce bugs',
      'Build a frontend error budget and alert on SLO violations',
    ],
  },
  {
    slug: 'fe-security-advanced',
    title: 'Advanced Frontend Security',
    description:
      'Harden your frontend against sophisticated attacks. Learn supply chain attacks, Subresource Integrity, Trusted Types, and advanced CSP configurations.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 40,
    learningObjectives: [
      'Defend against supply chain attacks with Subresource Integrity (SRI)',
      'Implement Trusted Types to prevent DOM XSS in modern browsers',
      'Write a strict Content Security Policy that blocks all injection vectors',
      'Audit and prune npm dependencies for security and bundle size',
      'Perform a frontend security audit using OWASP frontend security guidelines',
    ],
  },
  {
    slug: 'fe-data-visualization',
    title: 'Advanced Data Visualization',
    description:
      'Transform data into insight. Learn D3.js, Recharts, Victory, and how to build interactive, accessible, and performant charts and dashboards.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 45,
    learningObjectives: [
      'Build custom SVG charts with D3.js scales, axes, and data joins',
      'Animate chart transitions with D3 transitions and React integration',
      'Optimize charts for large datasets with canvas rendering and virtualization',
      'Make charts accessible with ARIA labels and keyboard navigation',
      'Design dashboards that communicate insights clearly with chart selection principles',
    ],
  },
  {
    slug: 'fe-ai-integration',
    title: 'AI-Powered Frontend Features',
    description:
      'Integrate AI capabilities into web apps. Learn streaming LLM responses, AI-assisted search, image generation, and the UX patterns for AI features.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 40,
    learningObjectives: [
      'Stream AI responses with Server-Sent Events and the ReadableStream API',
      'Build a chat interface with optimistic UI and streaming text rendering',
      'Integrate semantic search with vector embeddings and similarity ranking',
      'Implement AI-assisted form completion and content generation',
      'Design UX patterns for AI features: loading states, error recovery, and trust',
    ],
  },
  {
    slug: 'fe-architecture-case-study',
    title: 'Frontend Architecture Case Study',
    description:
      'Design a production-grade frontend architecture from scratch. Synthesize performance, security, scalability, testing, and DX into a coherent system.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design the full frontend architecture for a SaaS application with millions of users',
      'Choose rendering strategies, state management, and data fetching approaches with rationale',
      'Define testing strategy, performance budgets, and observability plan',
      'Create an Architecture Decision Record (ADR) for all major choices',
      'Present the architecture with trade-offs and alternatives considered',
    ],
  },
];

export const FRONTEND_TOPICS: TopicConfig[] = [
  ...FRONTEND_BEGINNER,
  ...FRONTEND_INTERMEDIATE,
  ...FRONTEND_ADVANCED,
];
