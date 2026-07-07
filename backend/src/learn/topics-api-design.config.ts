import type { TopicConfig } from './topics.config';

export const API_DESIGN_TOPICS: TopicConfig[] = [
  {
    slug: 'api-rest-fundamentals',
    title: 'REST API Fundamentals',
    description:
      'Design clean REST APIs that are intuitive, consistent, and developer-friendly.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply REST constraints: stateless, uniform interface, resource-based URLs',
      'Design URL structures: nouns for resources, verbs for HTTP methods',
      'Use HTTP methods correctly: GET, POST, PUT, PATCH, DELETE',
      'Return appropriate HTTP status codes',
      'Design consistent error response formats',
    ],
  },
  {
    slug: 'api-openapi',
    title: 'OpenAPI & API Documentation',
    description:
      'Document APIs with OpenAPI 3.x (Swagger) specs — generate client SDKs, mocks, and interactive docs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write an OpenAPI 3.x specification from scratch',
      'Document request/response schemas with JSON Schema',
      'Use Swagger UI and Redoc for interactive documentation',
      'Generate TypeScript client SDKs with openapi-typescript',
      'Validate API responses against OpenAPI specs in tests',
    ],
  },
  {
    slug: 'api-versioning',
    title: 'API Versioning Strategies',
    description:
      'Version your API for long-term evolution without breaking existing clients.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare versioning strategies: URL path, header, query param',
      'Apply semantic versioning for APIs',
      'Design backwards-compatible API changes',
      'Deprecate API versions gracefully with sunset headers',
      'Communicate API changes to consumers',
    ],
  },
  {
    slug: 'api-pagination',
    title: 'Pagination, Filtering & Sorting',
    description:
      'Design APIs for efficient data retrieval — cursor pagination, filtering, and sorting patterns.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare offset vs cursor-based pagination',
      'Implement cursor pagination for large, changing datasets',
      'Design consistent query parameter naming for filters and sorts',
      'Handle full-text search in APIs',
      'Return pagination metadata (next, prev, total)',
    ],
  },
  {
    slug: 'api-authentication',
    title: 'API Authentication & Authorization',
    description:
      'Secure APIs with JWT, OAuth 2.0, and API keys — implementing the right security model for your use case.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement API key authentication for M2M clients',
      'Use JWT (Bearer tokens) for user authentication',
      'Implement OAuth 2.0 authorization flows (PKCE, client credentials)',
      'Apply RBAC and ABAC for authorization',
      'Secure APIs against common attacks (replay, CSRF)',
    ],
  },
  {
    slug: 'api-rate-limiting',
    title: 'Rate Limiting & Throttling',
    description:
      'Protect APIs from abuse with rate limiting — token bucket, leaky bucket, and sliding window algorithms.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement token bucket rate limiting',
      'Apply sliding window rate limiting with Redis',
      'Return rate limit headers (X-RateLimit-*)',
      'Design per-client and per-plan rate limits',
      'Handle burst traffic with throttling vs queuing',
    ],
  },
  {
    slug: 'api-idempotency',
    title: 'Idempotency & Safe Operations',
    description:
      'Design APIs that are safe to retry — idempotency keys, idempotent PUT/DELETE, and duplicate detection.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain idempotency and why it matters for reliability',
      'Implement idempotency keys for POST requests',
      'Design PUT and DELETE to be naturally idempotent',
      'Store and check idempotency keys with TTL',
      'Handle idempotency across distributed nodes',
    ],
  },
  {
    slug: 'api-rest-maturity',
    title: 'REST Maturity & HATEOAS',
    description:
      "Understand Richardson's REST maturity model and when hypermedia (HATEOAS) adds value.",
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply Richardson Maturity Levels 0-3',
      'Implement hypermedia links in API responses (HAL, JSON:API)',
      "Explain when HATEOAS is and isn't worth the complexity",
      'Design self-describing APIs with hypermedia',
      'Compare REST Level 3 with GraphQL for discoverability',
    ],
  },
  {
    slug: 'api-design-review',
    title: 'API Design Review & Governance',
    description:
      'Run API design reviews and governance to ensure consistent, high-quality APIs across an organization.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create an API design guide for your organization',
      'Run API design reviews using a checklist',
      'Use tools like Spectral to lint OpenAPI specs automatically',
      'Apply design-first (spec-first) API development',
      'Manage API lifecycle from design to sunset',
    ],
  },
  {
    slug: 'api-performance-caching',
    title: 'API Performance & Caching',
    description:
      'Optimize API performance with response caching, ETags, and batch endpoints.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement conditional requests with ETag and If-None-Match',
      'Apply Cache-Control headers for API responses',
      'Design batch endpoints for high-frequency micro-requests',
      'Use GraphQL as an alternative for flexible field selection',
      'Profile and optimize slow API endpoints',
    ],
  },
  {
    slug: 'api-webhooks',
    title: 'Designing Outbound Webhooks',
    description:
      'Build reliable provider-side webhooks that survive consumer downtime — signed payloads, retries with backoff, and replay protection.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Sign webhook payloads with HMAC-SHA256 and a timestamp to prevent forgery and replay',
      'Implement at-least-once delivery with exponential backoff, jitter, and a dead-letter queue',
      'Design consumer endpoints to be idempotent since retries mean duplicate deliveries are inevitable',
      'Decouple event production from delivery using a transactional outbox to avoid lost events',
      'Expose delivery logs, manual replay, and endpoint health/auto-disable for failing subscribers',
    ],
  },
  {
    slug: 'api-grpc-protobuf',
    title: 'gRPC & Protocol Buffers',
    description:
      'Design high-performance, contract-first RPC services with gRPC and Protobuf — including streaming, deadlines, and schema evolution.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define services and messages in Protobuf 3 and generate typed stubs across languages',
      'Choose between unary, server-streaming, client-streaming, and bidirectional streaming RPCs',
      'Evolve schemas safely using reserved field numbers and avoiding tag reuse for wire compatibility',
      'Propagate deadlines, cancellation, and metadata, and map gRPC status codes to client behavior',
      'Compare gRPC against REST/JSON on latency, payload size, browser support, and tooling trade-offs',
    ],
  },
  {
    slug: 'api-graphql-schema-design',
    title: 'GraphQL Schema Design',
    description:
      'Model a GraphQL schema that scales — resolver patterns, the N+1 problem, pagination conventions, and security limits.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a schema-first type system with interfaces, unions, and input types over a domain model',
      'Eliminate the N+1 resolver problem using DataLoader batching and per-request caching',
      'Implement Relay-style cursor connections for consistent pagination across the graph',
      'Defend against malicious queries with depth limiting, cost analysis, and persisted queries',
      'Evolve a schema without versioning using nullable additions and @deprecated field directives',
    ],
  },
  {
    slug: 'api-realtime-streaming',
    title: 'Real-Time & Streaming APIs',
    description:
      'Push data to clients in real time — comparing long-polling, Server-Sent Events, and WebSockets and their operational trade-offs.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare long-polling, SSE, and WebSockets on direction, overhead, and proxy/CDN compatibility',
      'Implement SSE with auto-reconnect and the Last-Event-ID header for gap-free resumption',
      'Design WebSocket connection lifecycle: handshake, heartbeats/ping-pong, and graceful close codes',
      'Scale stateful connections horizontally with a Redis or NATS pub/sub fan-out backplane',
      'Handle backpressure and slow consumers to prevent unbounded server-side buffering',
    ],
  },
  {
    slug: 'api-error-handling-resilience',
    title: 'API Error Handling & Resilience',
    description:
      'Design error contracts and client-side resilience patterns so APIs fail predictably and recover gracefully under load.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Standardize machine-readable error bodies using RFC 9457 Problem Details (problem+json)',
      'Distinguish retryable from non-retryable failures and signal retry timing with Retry-After',
      'Apply circuit breakers and bulkheads to stop cascading failures across upstream dependencies',
      'Shed load gracefully with timeouts and 429/503 responses instead of unbounded queuing',
      'Use correlation/trace IDs in error responses to make distributed failures debuggable',
    ],
  },
];
