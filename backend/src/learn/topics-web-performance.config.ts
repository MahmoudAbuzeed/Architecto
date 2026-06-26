import type { TopicConfig } from './topics.config';

export const WEB_PERFORMANCE_TOPICS: TopicConfig[] = [
  {
    slug: 'wp-core-web-vitals',
    title: 'Core Web Vitals',
    description:
      'Master LCP, FID/INP, and CLS — the metrics Google uses to rank pages and that users actually feel.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain LCP, FID, INP, and CLS and their thresholds',
      'Measure Core Web Vitals in the field and lab',
      'Use PageSpeed Insights and Chrome DevTools to audit CWVs',
      'Identify the top causes of poor LCP and CLS',
      'Connect CWV improvements to real business impact',
    ],
  },
  {
    slug: 'wp-critical-rendering-path',
    title: 'Critical Rendering Path',
    description:
      'Understand how browsers turn HTML, CSS, and JS into pixels — and how to optimize each step.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      "Trace the browser's critical rendering path",
      'Eliminate render-blocking resources',
      'Inline critical CSS and defer non-critical CSS',
      'Use font-display for web font loading',
      'Measure and reduce Time to First Byte (TTFB)',
    ],
  },
  {
    slug: 'wp-resource-hints',
    title: 'Resource Hints & Preloading',
    description:
      'Use preload, prefetch, preconnect, and dns-prefetch to load resources at exactly the right time.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use <link rel="preload"> for critical assets',
      'Apply prefetch for next-page resources',
      'Use preconnect to warm up third-party connections',
      'Implement modulepreload for ES modules',
      'Avoid over-using resource hints (hint budget)',
    ],
  },
  {
    slug: 'wp-image-optimization',
    title: 'Image Optimization',
    description:
      'Serve the right image at the right size in the right format — AVIF, WebP, responsive images, and lazy loading.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use modern formats: AVIF, WebP with JPEG/PNG fallbacks',
      'Implement responsive images with srcset and sizes',
      'Apply native lazy loading with loading="lazy"',
      'Use a CDN image transform service (Cloudinary, imgix)',
      'Measure image optimization impact on LCP',
    ],
  },
  {
    slug: 'wp-code-splitting',
    title: 'Code Splitting & Lazy Loading',
    description:
      'Split JavaScript bundles and lazy-load components to reduce initial load time.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use dynamic import() for route-based code splitting',
      'Lazy load React components with React.lazy and Suspense',
      'Analyze bundle size with webpack-bundle-analyzer',
      'Apply tree shaking to eliminate dead code',
      'Balance code split granularity with request overhead',
    ],
  },
  {
    slug: 'wp-caching-strategies',
    title: 'HTTP Caching & Cache Headers',
    description:
      'Configure cache-control headers, ETags, and service worker caches for fast repeat visits.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain Cache-Control, ETag, and Last-Modified headers',
      'Apply immutable caching for versioned assets',
      'Use stale-while-revalidate for API responses',
      'Implement service worker caching strategies with Workbox',
      'Diagnose cache-related bugs with DevTools',
    ],
  },
  {
    slug: 'wp-javascript-performance',
    title: 'JavaScript Performance',
    description:
      'Profile and optimize JavaScript execution — long tasks, main thread blocking, and efficient patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use Chrome DevTools Performance panel to find long tasks',
      'Apply requestAnimationFrame for smooth animations',
      'Use web workers to move computation off the main thread',
      'Apply virtualization for long lists (react-virtual)',
      'Avoid layout thrashing with batched DOM reads/writes',
    ],
  },
  {
    slug: 'wp-network-optimization',
    title: 'Network Optimization',
    description:
      'Minimize round trips, use HTTP/2 multiplexing, and optimize API calls for performance.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use HTTP/2 and HTTP/3 for multiplexed connections',
      'Minimize redirects and DNS lookups',
      'Batch API calls and use GraphQL to reduce over-fetching',
      'Apply Brotli and gzip compression',
      'Use edge caching and CDN for dynamic content',
    ],
  },
  {
    slug: 'wp-performance-budgets',
    title: 'Performance Budgets & CI Integration',
    description:
      'Set performance budgets and enforce them in CI to prevent regressions.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define performance budgets by metric (LCP < 2.5s, JS < 300KB)',
      'Use Lighthouse CI to enforce budgets in GitHub Actions',
      'Set up RUM (Real User Monitoring) with the Web Vitals API',
      'Track performance trends over time with dashboards',
      'Communicate performance budgets to product and design teams',
    ],
  },
  {
    slug: 'wp-rendering-patterns',
    title: 'Rendering Patterns & Tradeoffs',
    description:
      'Choose between SSR, SSG, ISR, CSR, and streaming for optimal performance in different scenarios.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Compare CSR, SSR, SSG, ISR, and streaming rendering',
      'Choose the right rendering pattern for your use case',
      'Implement streaming SSR with React 18 and Next.js',
      'Apply partial hydration for minimal client-side JS',
      'Measure TTFB and INP improvements from rendering strategy changes',
    ],
  },
  {
    slug: 'wp-rum-observability',
    title: 'Real User Monitoring & Performance Observability',
    description:
      'Measure performance in the real world with RUM, synthetic monitoring, and performance observability.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement Web Vitals collection with the web-vitals library',
      'Send RUM data to DataDog, New Relic, or custom analytics',
      'Set up synthetic monitoring with Playwright and Grafana k6',
      'Correlate performance metrics with business metrics (conversion, bounce)',
      'Build performance dashboards for engineering teams',
    ],
  },
  {
    slug: 'wp-edge-computing',
    title: 'Edge Computing & Performance at the Edge',
    description:
      'Run code closer to users with Cloudflare Workers, Vercel Edge Functions, and edge caching.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain edge computing and why it reduces latency',
      'Deploy API routes to Cloudflare Workers or Vercel Edge',
      'Implement edge-side personalization and A/B testing',
      'Use edge config for feature flags without round trips',
      'Measure cold start and execution latency at the edge',
    ],
  },
  {
    slug: 'wp-third-party-scripts',
    title: 'Taming Third-Party Scripts',
    description:
      'Quantify and contain the performance cost of analytics, tag managers, ads, and widgets that you do not control.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Attribute main-thread blocking and bytes to specific third-party origins using DevTools and WebPageTest request maps',
      'Apply async, defer, and on-interaction lazy injection to remove third-party scripts from the critical path',
      'Offload analytics and tag managers to a web worker with Partytown and reason about its proxied DOM trade-offs',
      'Isolate untrusted embeds with sandboxed iframes and a facade/click-to-load pattern to defer their cost',
      "Enforce a third-party budget in CI and detect supply-chain and CWV regressions when a vendor ships new code",
    ],
  },
];
