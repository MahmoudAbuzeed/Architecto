import type { TopicConfig } from './topics.config';

export const REACT_ECOSYSTEM_TOPICS: TopicConfig[] = [
  {
    slug: 're-hooks-fundamentals',
    title: 'React Hooks Deep Dive',
    description:
      'Master all React hooks — useState, useEffect, useRef, useContext, and the rules that govern them.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use useState, useEffect, and useRef correctly',
      'Understand the Rules of Hooks',
      'Implement useEffect cleanup functions',
      'Use useContext to avoid prop drilling',
      'Compose custom hooks for reusable stateful logic',
    ],
  },
  {
    slug: 're-performance-hooks',
    title: 'React Performance: useMemo & useCallback',
    description:
      'Optimize React renders with memoization — know when and how to use React.memo, useMemo, and useCallback.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Understand why components re-render unnecessarily',
      'Apply React.memo to prevent re-renders of pure components',
      'Use useMemo for expensive computations',
      'Use useCallback to stabilize function references',
      'Profile React renders with React DevTools Profiler',
    ],
  },
  {
    slug: 're-state-management',
    title: 'State Management: Zustand, Redux & Context',
    description:
      'Choose the right state management approach — from React Context to Zustand to Redux Toolkit.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use React Context for simple global state',
      'Implement Zustand store with actions',
      'Use Redux Toolkit (RTK) for complex state with reducers',
      'Apply RTK Query for server state caching',
      'Choose between solutions based on app complexity',
    ],
  },
  {
    slug: 're-suspense-concurrent',
    title: 'Suspense & Concurrent Features',
    description:
      'Use React 18 Concurrent Mode features — Suspense, startTransition, useDeferredValue, and streaming.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Wrap lazy-loaded components in Suspense boundaries',
      'Use Suspense for data fetching with React Query',
      'Apply startTransition for non-urgent state updates',
      'Use useDeferredValue for filtered lists',
      'Understand how Concurrent Mode improves perceived performance',
    ],
  },
  {
    slug: 're-server-components',
    title: 'React Server Components (RSC)',
    description:
      'Understand the RSC model — when to use Server vs Client components and how they interact.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the React Server Components mental model',
      'Determine when a component should be Server vs Client',
      'Use Server Components to reduce client bundle size',
      'Implement Server Actions for mutations without APIs',
      'Handle the component boundary between server and client trees',
    ],
  },
  {
    slug: 're-nextjs-app-router',
    title: 'Next.js App Router Patterns',
    description:
      'Master Next.js 13+ App Router — layouts, loading states, error boundaries, and parallel routes.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use nested layouts for shared UI structure',
      'Implement loading.tsx and error.tsx boundaries',
      'Use parallel routes for modal patterns',
      'Apply intercepting routes for photo feeds',
      'Implement route handlers for API endpoints',
    ],
  },
  {
    slug: 're-testing',
    title: 'Testing React Applications',
    description:
      'Write reliable React tests — unit tests with Testing Library, mock APIs with MSW, and E2E with Playwright.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write component tests with @testing-library/react',
      'Test user interactions with userEvent',
      'Mock API calls with MSW (Mock Service Worker)',
      'Test custom hooks with renderHook',
      'Set up Playwright for E2E testing of critical flows',
    ],
  },
  {
    slug: 're-forms',
    title: 'Advanced Form Handling',
    description:
      'Build complex forms with React Hook Form, Formik, and Zod validation.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use React Hook Form for performant form management',
      'Integrate Zod with React Hook Form for type-safe validation',
      'Implement multi-step forms with state persistence',
      'Handle file uploads and complex field arrays',
      'Apply server-side form validation with Server Actions',
    ],
  },
  {
    slug: 're-patterns',
    title: 'React Design Patterns',
    description:
      'Master advanced React patterns: compound components, render props, controlled components, and composition.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement compound components with Context',
      'Use render props for flexible component APIs',
      'Apply the controlled vs uncontrolled component pattern',
      'Build a headless component with behavior hooks',
      'Use the Provider pattern for plugin architectures',
    ],
  },
  {
    slug: 're-animation',
    title: 'React Animations with Framer Motion',
    description:
      'Add beautiful, physics-based animations to React apps with Framer Motion.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Animate elements with motion components and variants',
      'Implement enter/exit animations with AnimatePresence',
      'Create gesture-driven animations with drag and tap',
      'Apply layout animations for list reordering',
      'Optimize animation performance with will-change',
    ],
  },
  {
    slug: 're-micro-frontends',
    title: 'Micro-Frontends with React',
    description:
      'Split large React applications into independently deployed micro-frontends with Module Federation.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the micro-frontend architecture pattern',
      'Set up Webpack Module Federation for runtime composition',
      'Share state between micro-frontends',
      'Handle routing across micro-frontend shells',
      'Deploy and version micro-frontends independently',
    ],
  },
  {
    slug: 're-data-fetching-tanstack-query',
    title: 'Server-State Data Fetching with TanStack Query',
    description:
      'Manage asynchronous server state with TanStack Query — caching, deduplication, background refetching, and cache invalidation.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish server state from client state and explain why they need different tools',
      'Configure queryKey, staleTime, and gcTime to control caching and garbage collection',
      'Deduplicate concurrent requests and trigger background refetching on focus and reconnect',
      'Implement optimistic updates with useMutation and roll back on error via onError context',
      'Invalidate and prefetch queries with the QueryClient to keep cache consistency across mutations',
    ],
  },
  {
    slug: 're-error-boundaries-resilience',
    title: 'Error Boundaries and Render-Time Resilience',
    description:
      'Contain render-time failures with error boundaries, coordinate them with Suspense, and design graceful recovery and reporting.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 28,
    learningObjectives: [
      'Implement an error boundary with getDerivedStateFromError and componentDidCatch and explain why hooks cannot catch render errors',
      'Identify failures error boundaries cannot catch — event handlers, async callbacks, and SSR — and handle them explicitly',
      'Compose error boundaries with Suspense fallbacks to isolate failing subtrees without crashing the app',
      'Provide reset and retry recovery using react-error-boundary resetKeys and onReset',
      'Report captured errors to a monitoring backend like Sentry with component stack and request context',
    ],
  },
];
