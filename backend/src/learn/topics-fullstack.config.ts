import type { TopicConfig } from './topics.config';

export const FULLSTACK_TOPICS: TopicConfig[] = [
  {
    slug: 'fs-monorepo',
    title: 'Monorepos with Turborepo & Nx',
    description:
      'Manage full-stack projects in a monorepo for shared types, unified CI, and faster builds.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the monorepo vs polyrepo trade-offs',
      'Set up a Turborepo monorepo with apps and packages',
      'Share TypeScript types between frontend and backend',
      'Configure incremental builds and remote caching in Turborepo',
      'Use Nx or pnpm workspaces as alternatives',
    ],
  },
  {
    slug: 'fs-nextjs-fundamentals',
    title: 'Next.js Fundamentals',
    description:
      'Build full-stack React applications with Next.js — routing, data fetching, and deployment.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use Next.js App Router with layouts and pages',
      'Implement getStaticProps, getServerSideProps, and ISR',
      'Build API routes in Next.js',
      'Configure next.config.js for environment variables',
      'Deploy to Vercel with zero configuration',
    ],
  },
  {
    slug: 'fs-ssr-ssg-isr',
    title: 'SSR, SSG, ISR & CSR Patterns',
    description:
      'Choose the right rendering strategy for every page in your application.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the trade-offs of CSR, SSR, SSG, and ISR',
      'Choose rendering strategy based on data freshness requirements',
      'Implement hybrid rendering (some pages SSG, others SSR)',
      'Apply ISR for pages that need regeneration on demand',
      'Measure TTFB and LCP for different rendering approaches',
    ],
  },
  {
    slug: 'fs-bff-pattern',
    title: 'Backend for Frontend (BFF) Pattern',
    description:
      'Design a BFF layer that aggregates and transforms APIs for each frontend client.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the BFF pattern and when to use it',
      'Build a BFF that aggregates multiple microservice calls',
      'Optimize BFF responses for mobile vs web clients',
      'Handle authentication and session management in the BFF',
      'Deploy BFFs as serverless functions or edge workers',
    ],
  },
  {
    slug: 'fs-auth-full-stack',
    title: 'Full-Stack Authentication',
    description:
      'Implement secure authentication end-to-end — JWTs, sessions, OAuth, and NextAuth.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement JWT access + refresh token rotation',
      'Set up NextAuth.js or Auth.js with OAuth providers',
      'Store sessions securely (httpOnly cookies vs localStorage)',
      'Implement role-based access control (RBAC) end-to-end',
      'Add MFA with TOTP (Google Authenticator)',
    ],
  },
  {
    slug: 'fs-type-sharing',
    title: 'End-to-End Type Safety',
    description:
      'Share types between frontend and backend with tRPC, OpenAPI codegen, or Zod schemas.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up tRPC for end-to-end type-safe API calls',
      'Use Zod for schema validation shared between client and server',
      'Generate TypeScript types from OpenAPI specs',
      'Use Prisma generated types in both API and frontend',
      'Apply branded types for domain entities',
    ],
  },
  {
    slug: 'fs-database-nextjs',
    title: 'Database Integration in Next.js',
    description:
      'Connect Next.js to PostgreSQL, SQLite, or other databases — connection pooling, edge compatibility.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use Prisma with Next.js in development and production',
      'Handle database connection pooling in serverless (PgBouncer, Neon)',
      'Apply database migrations in a Next.js deployment pipeline',
      'Use edge-compatible databases (Turso, PlanetScale, D1)',
      'Seed and test database in Next.js integration tests',
    ],
  },
  {
    slug: 'fs-state-management',
    title: 'Full-Stack State Management',
    description:
      'Synchronize client and server state elegantly with React Query, SWR, and server state patterns.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish server state from client UI state',
      'Use React Query (TanStack Query) for data fetching, caching, and sync',
      'Apply optimistic updates for instant UI feedback',
      'Implement infinite queries and pagination',
      'Combine React Query with Zustand for client state',
    ],
  },
  {
    slug: 'fs-testing',
    title: 'Full-Stack Testing Strategy',
    description:
      'Test your full-stack application across unit, integration, and E2E levels.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Unit test Next.js API routes and React Server Components',
      'Write integration tests with MSW for API mocking',
      'Build E2E test suites with Playwright for critical paths',
      'Test database interactions with a test database and teardown',
      'Run full-stack tests in CI with Docker Compose',
    ],
  },
  {
    slug: 'fs-deployment',
    title: 'Full-Stack Deployment & DevOps',
    description:
      'Deploy full-stack applications to Vercel, Fly.io, Railway, and AWS — with CI/CD pipelines.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Deploy a Next.js + Postgres app to Vercel + Neon',
      'Deploy a full-stack app to Fly.io with Dockerfile',
      'Configure environment variables for staging and production',
      'Set up GitHub Actions for test + build + deploy pipeline',
      'Implement feature flags for safe production deployments',
    ],
  },
  {
    slug: 'fs-performance-scalability',
    title: 'Full-Stack Performance & Scalability',
    description:
      'Optimize a full-stack application for performance — database queries, API latency, and frontend speed.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Profile slow API endpoints with distributed tracing',
      'Apply database query optimization with EXPLAIN',
      'Implement Redis caching for expensive computations',
      'Add background jobs for heavy processing (BullMQ)',
      'Scale horizontally with load balancing and stateless services',
    ],
  },
  {
    slug: 'fs-realtime-sync',
    title: 'Real-Time Data Sync',
    description:
      'Build live, bidirectional features with WebSockets, Server-Sent Events, and managed realtime backends, handling reconnection and consistency.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 32,
    learningObjectives: [
      'Compare WebSockets, SSE, and long-polling by latency, direction, and proxy/firewall behavior',
      'Implement reconnection with exponential backoff, heartbeats, and resumable event IDs',
      'Scale WebSocket fan-out across instances using a Redis pub/sub or NATS broker',
      'Reconcile optimistic client mutations with authoritative server state to avoid drift',
      "Apply CRDTs or OT for conflict-free collaborative editing and explain each model's trade-offs",
    ],
  },
  {
    slug: 'fs-observability',
    title: 'Full-Stack Observability',
    description:
      'Instrument the entire request path with structured logs, metrics, and distributed traces, then propagate context from browser to database.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 33,
    learningObjectives: [
      'Instrument frontend and backend with OpenTelemetry and propagate trace context via W3C traceparent headers',
      'Emit structured JSON logs with correlation IDs and ship them to Loki or an ELK pipeline',
      'Define RED and USE metrics and visualize them with Prometheus and Grafana dashboards',
      'Capture client-side errors, source-map symbolication, and session replay with Sentry',
      'Configure SLO-based alerting with burn-rate windows to reduce false-positive paging',
    ],
  },
];
