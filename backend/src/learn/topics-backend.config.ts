import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// BACKEND — BEGINNER: Core concepts for aspiring backend engineers.
// ═══════════════════════════════════════════════════════════════════════

const BACKEND_BEGINNER: TopicConfig[] = [
  {
    slug: 'be-what-is-backend',
    title: 'What is Backend Development?',
    description:
      'Understand what the backend is, what backend engineers build, and how the backend fits into the full-stack picture. Explore servers, APIs, databases, and the request lifecycle.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the role of the backend in a full-stack application',
      'Trace the lifecycle of an HTTP request from client to server and back',
      'Identify the core responsibilities: routing, business logic, data storage',
      'Compare backend languages and frameworks at a high level',
      'Understand the client-server model and API contracts',
    ],
  },
  {
    slug: 'be-rest-api-design',
    title: 'REST API Design',
    description:
      'REST is the lingua franca of the web. Learn HTTP methods, status codes, URL design, versioning, pagination, and the principles behind a well-designed RESTful API.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply HTTP methods correctly: GET, POST, PUT, PATCH, DELETE',
      'Design clean, consistent URL structures following REST conventions',
      'Use HTTP status codes semantically: 200, 201, 400, 401, 404, 500',
      'Design request and response bodies with consistent naming conventions',
      'Implement pagination, filtering, and sorting in API responses',
    ],
  },
  {
    slug: 'be-database-fundamentals',
    title: 'Database Fundamentals',
    description:
      'Databases are the memory of your application. Learn relational vs document databases, SQL basics, CRUD operations, and how to choose the right database for your use case.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish between relational (SQL) and non-relational (NoSQL) databases',
      'Write fundamental SQL: SELECT, INSERT, UPDATE, DELETE, JOIN',
      'Understand primary keys, foreign keys, and referential integrity',
      'Design a simple data schema for a real-world application',
      'Choose between PostgreSQL, MySQL, MongoDB, and Redis for common use cases',
    ],
  },
  {
    slug: 'be-authentication-basics',
    title: 'Authentication & Authorization Basics',
    description:
      'Control who can access your application and what they can do. Learn password hashing, sessions, JWT tokens, OAuth basics, and role-based access control.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the difference between authentication and authorization',
      'Hash passwords securely with bcrypt and understand salt and work factor',
      'Implement session-based authentication with HTTP-only cookies',
      'Issue and validate JWT tokens for stateless API authentication',
      'Apply role-based access control (RBAC) to protect resources',
    ],
  },
  {
    slug: 'be-http-deep-dive',
    title: 'HTTP Deep Dive',
    description:
      'HTTP is the protocol that powers the web. Learn HTTP/1.1, HTTP/2, headers, cookies, caching directives, and how to use HTTP features to build faster, more secure APIs.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain HTTP/1.1 vs HTTP/2 differences: multiplexing, header compression',
      'Use request and response headers: Content-Type, Authorization, Cache-Control',
      'Implement cookie management: Set-Cookie, SameSite, HttpOnly, Secure',
      'Configure HTTP caching: ETag, Last-Modified, Cache-Control directives',
      'Handle CORS correctly to allow cross-origin browser requests',
    ],
  },
  {
    slug: 'be-node-express-basics',
    title: 'Node.js & Express Basics',
    description:
      'Node.js brings JavaScript to the server. Learn the Node.js event loop, Express routing, middleware, error handling, and how to build your first REST API.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the Node.js event loop and why it handles I/O efficiently',
      'Build a REST API with Express: routes, controllers, and middleware',
      'Handle errors with Express error-handling middleware',
      'Parse request bodies and validate input with express-validator',
      'Organize code with the MVC pattern for maintainability',
    ],
  },
  {
    slug: 'be-data-validation',
    title: 'Input Validation & Sanitization',
    description:
      'Never trust user input. Learn validation libraries, schema-based validation, sanitization, and how proper input handling prevents injection attacks and data corruption.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Validate request bodies with Zod, Joi, or class-validator',
      'Sanitize input to prevent XSS and SQL injection',
      'Return structured validation error responses to clients',
      'Apply whitelist validation (allow known-good) vs blacklist',
      'Handle file uploads safely with type and size validation',
    ],
  },
  {
    slug: 'be-environment-config',
    title: 'Environment Configuration',
    description:
      'Applications need different settings in dev, staging, and production. Learn environment variables, config management, secrets handling, and the 12-factor app methodology.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use environment variables to externalize configuration',
      'Load config with dotenv and validate required variables at startup',
      'Never commit secrets to version control — use secret managers',
      'Apply 12-factor app principles for config, backing services, and ports',
      'Manage multiple environments: development, staging, production',
    ],
  },
  {
    slug: 'be-error-handling',
    title: 'Error Handling & Logging',
    description:
      'Robust error handling separates production apps from hobby projects. Learn error types, global error handlers, structured logging, and how to build observable backends.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish between operational errors (expected) and programmer errors (bugs)',
      'Implement centralized error handling with custom error classes',
      'Return consistent, informative error responses to API clients',
      'Log errors with structured JSON logging using Pino or Winston',
      'Never expose stack traces or internal details to API clients',
    ],
  },
  {
    slug: 'be-testing-basics',
    title: 'Backend Testing Basics',
    description:
      'Tested backends are reliable backends. Learn unit testing, integration testing, API testing with Supertest, and how to mock databases and external services.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write unit tests for service functions with Jest or Vitest',
      'Test API endpoints with Supertest and assert status codes and bodies',
      'Mock database calls to isolate tests from infrastructure',
      'Use test doubles: mocks, stubs, spies, and fakes appropriately',
      'Measure and improve code coverage without teaching to the metric',
    ],
  },
  {
    slug: 'be-orm-prisma',
    title: 'ORMs & Database Access (Prisma)',
    description:
      'ORMs let you work with databases in a type-safe way. Learn Prisma: schema definition, migrations, queries, relations, and how to avoid common ORM performance pitfalls.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define a Prisma schema with models, relations, and constraints',
      'Run Prisma migrations to evolve the database schema safely',
      'Query data with Prisma: findMany, findUnique, create, update, delete',
      'Handle relations: one-to-many, many-to-many, and nested queries',
      'Avoid the N+1 query problem with Prisma includes and selects',
    ],
  },
  {
    slug: 'be-deployment-basics',
    title: 'Backend Deployment Basics',
    description:
      'Get your backend running in production. Learn containerization with Docker, hosting options (VPS, PaaS, serverless), reverse proxies with Nginx, and health checks.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Containerize a Node.js backend with a production Dockerfile',
      'Deploy to a PaaS (Railway, Render, or Fly.io) with environment variables',
      'Configure Nginx as a reverse proxy with SSL termination',
      'Implement health check endpoints for load balancers and Kubernetes',
      'Understand zero-downtime deployments: rolling and blue/green',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// BACKEND — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const BACKEND_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'be-database-indexing-performance',
    title: 'Database Indexing & Query Optimization',
    description:
      'Slow queries kill user experience. Learn indexes, query execution plans, composite indexes, partial indexes, and how to use EXPLAIN to find and fix slow queries.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain how B-tree indexes work and when they speed up queries',
      'Use EXPLAIN ANALYZE to read query execution plans',
      'Design composite indexes with column order considerations',
      'Apply partial indexes, GIN indexes (for JSON/arrays), and covering indexes',
      'Identify and fix common query performance issues: full table scans, N+1',
    ],
  },
  {
    slug: 'be-caching-strategies',
    title: 'Caching Strategies',
    description:
      'Caching is the art of not doing work twice. Learn Redis, in-memory caching, cache-aside, write-through, and cache invalidation — the hardest problem in computer science.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Choose between cache-aside, write-through, and write-behind strategies',
      'Use Redis for caching, rate limiting, pub/sub, and session storage',
      'Design cache keys and TTL strategies to balance freshness and performance',
      'Implement cache invalidation correctly to avoid stale data',
      'Measure cache hit rate and determine cache effectiveness',
    ],
  },
  {
    slug: 'be-message-queues',
    title: 'Message Queues & Async Processing',
    description:
      'Decouple your services with message queues. Learn RabbitMQ, Kafka, SQS, and BullMQ. Understand producers, consumers, DLQs, retries, and idempotency.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain why message queues improve decoupling and resilience',
      'Publish and consume messages with BullMQ or RabbitMQ',
      'Handle message failures with Dead Letter Queues and retry logic',
      'Ensure idempotency in message consumers to handle duplicate delivery',
      'Compare queuing (RabbitMQ/SQS) vs streaming (Kafka) use cases',
    ],
  },
  {
    slug: 'be-graphql',
    title: 'GraphQL APIs',
    description:
      'GraphQL gives clients exactly the data they need. Learn schema definition, resolvers, queries, mutations, subscriptions, DataLoader, and when GraphQL beats REST.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a GraphQL schema with types, queries, mutations, and subscriptions',
      'Write resolvers and understand the execution model',
      'Solve the N+1 problem with DataLoader batching',
      'Implement authentication and authorization in GraphQL resolvers',
      'Compare GraphQL vs REST: when to choose each',
    ],
  },
  {
    slug: 'be-rate-limiting',
    title: 'Rate Limiting & Throttling',
    description:
      'Protect your API from abuse and overload. Learn rate limiting algorithms (token bucket, leaky bucket, sliding window), Redis-based rate limiting, and API quotas.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare rate limiting algorithms: fixed window, sliding window, token bucket',
      'Implement rate limiting with Redis using atomic operations',
      'Apply per-user, per-IP, and per-endpoint rate limits',
      'Return proper 429 responses with Retry-After headers',
      'Design API quotas and usage billing for SaaS products',
    ],
  },
  {
    slug: 'be-microservices',
    title: 'Microservices Architecture',
    description:
      'When to break your monolith. Learn microservice decomposition patterns, service discovery, API gateways, inter-service communication, and the costs of distributed systems.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 45,
    learningObjectives: [
      'Identify when microservices make sense vs when to stay monolithic',
      'Apply domain-driven design to identify service boundaries',
      'Implement synchronous (REST/gRPC) and async (events) inter-service comms',
      'Use an API gateway for authentication, routing, and rate limiting',
      'Handle distributed system failures: timeouts, retries, and circuit breakers',
    ],
  },
  {
    slug: 'be-database-transactions',
    title: 'Database Transactions & ACID',
    description:
      'Data integrity depends on transactions. Learn ACID properties, isolation levels, deadlocks, optimistic vs pessimistic locking, and distributed transactions.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain ACID properties and why each matters for data integrity',
      'Choose the right isolation level: Read Uncommitted to Serializable',
      'Prevent deadlocks with lock ordering and timeout strategies',
      'Implement optimistic locking with version fields for high-concurrency',
      'Understand the two-phase commit protocol and its limitations',
    ],
  },
  {
    slug: 'be-file-storage',
    title: 'File Storage & Media Handling',
    description:
      'Files need special handling. Learn how to upload, store, serve, and process files with S3-compatible storage, presigned URLs, image processing, and CDN delivery.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 30,
    learningObjectives: [
      'Upload files directly to S3 with presigned POST URLs from the browser',
      'Stream large file uploads without buffering in memory',
      'Process images server-side with Sharp: resize, convert, and optimize',
      'Serve media efficiently via CloudFront CDN with proper Cache-Control',
      'Implement virus scanning for user-uploaded files',
    ],
  },
  {
    slug: 'be-background-jobs',
    title: 'Background Jobs & Scheduling',
    description:
      'Not everything should happen in a request. Learn background job queues, scheduled tasks (cron), retry strategies, and how to process long-running work without timing out.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Move long-running operations to background jobs with BullMQ or Celery',
      'Schedule recurring tasks with cron expressions',
      'Implement job retry with exponential backoff and max attempts',
      'Monitor job queues with dashboards (Bull Board)',
      'Design idempotent jobs that can be safely retried',
    ],
  },
  {
    slug: 'be-event-driven',
    title: 'Event-Driven Architecture',
    description:
      'Events make systems more decoupled and scalable. Learn event sourcing, CQRS, the outbox pattern, and how to build systems where services communicate through events.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design an event-driven system with producers and consumers',
      'Implement the Outbox Pattern to guarantee event delivery',
      'Apply CQRS to separate read and write models',
      'Handle event ordering and exactly-once processing challenges',
      'Compare event-driven vs request-response for different scenarios',
    ],
  },
  {
    slug: 'be-grpc',
    title: 'gRPC & Protocol Buffers',
    description:
      'gRPC is the high-performance RPC framework used by Netflix, Google, and Uber. Learn Protocol Buffers, service definitions, streaming, and when gRPC beats REST.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define gRPC services and messages with Protocol Buffers',
      'Implement unary, server-streaming, client-streaming, and bidirectional RPCs',
      'Compare gRPC vs REST: latency, type safety, browser compatibility',
      'Use gRPC interceptors for logging, authentication, and tracing',
      'Handle gRPC errors with proper status codes and metadata',
    ],
  },
  {
    slug: 'be-api-security',
    title: 'API Security',
    description:
      'Secure your APIs against the OWASP API Security Top 10. Learn injection prevention, broken object-level authorization, mass assignment, and security testing.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 35,
    learningObjectives: [
      'Protect against OWASP API Security Top 10 vulnerabilities',
      'Implement object-level authorization checks (not just authentication)',
      'Prevent mass assignment with DTOs and whitelist-only input processing',
      'Validate and escape all data to prevent SQL, NoSQL, and command injection',
      'Test API security with OWASP ZAP or Burp Suite',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// BACKEND — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const BACKEND_ADVANCED: TopicConfig[] = [
  {
    slug: 'be-distributed-tracing',
    title: 'Distributed Tracing & Observability',
    description:
      'Debug distributed systems with traces. Learn OpenTelemetry, Jaeger, Tempo, and how to correlate traces across multiple services to find performance bottlenecks.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      'Instrument services with OpenTelemetry SDK for automatic trace propagation',
      'Analyze traces in Jaeger or Tempo to find latency hotspots',
      'Correlate traces, metrics, and logs using trace IDs',
      'Set up sampling strategies to control observability costs',
      'Use trace-based alerting to detect regressions automatically',
    ],
  },
  {
    slug: 'be-database-sharding',
    title: 'Database Sharding & Replication',
    description:
      'Scale databases beyond a single machine. Learn read replicas, horizontal sharding, shard key selection, and the trade-offs of distributed database architectures.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Set up PostgreSQL streaming replication for read scaling',
      'Design a sharding strategy with consistent hash-based shard routing',
      'Choose shard keys that distribute load evenly and avoid hot spots',
      'Handle cross-shard queries and distributed joins',
      'Migrate a single-database application to a sharded architecture',
    ],
  },
  {
    slug: 'be-api-gateway-patterns',
    title: 'API Gateway Patterns',
    description:
      'API gateways are the front door to your services. Learn authentication, routing, transformation, aggregation, and how to design gateways that scale to millions of requests.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design an API gateway with authentication, routing, and rate limiting',
      'Implement request/response transformation and aggregation (Backend for Frontend)',
      'Apply circuit breakers and bulkheads at the gateway layer',
      'Handle protocol translation: REST to gRPC or WebSockets',
      'Optimize gateway performance with connection pooling and response caching',
    ],
  },
  {
    slug: 'be-consensus-algorithms',
    title: 'Consensus & Distributed Coordination',
    description:
      'The hardest problems in distributed systems. Learn Raft, Paxos, leader election, distributed locks, and how Zookeeper, etcd, and Consul solve coordination.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain the Raft consensus algorithm: leader election and log replication',
      'Implement a distributed lock with Redis SETNX or etcd',
      'Understand the two generals problem and why perfect reliability is impossible',
      'Use Zookeeper or etcd for service discovery and configuration',
      'Design a system that handles split-brain scenarios gracefully',
    ],
  },
  {
    slug: 'be-event-sourcing',
    title: 'Event Sourcing & CQRS',
    description:
      'Build systems where state is derived from an immutable event log. Learn event sourcing, projections, CQRS at depth, and EventStoreDB.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design an event-sourced domain model with aggregates and events',
      'Build event projections to derive read models from event streams',
      'Handle snapshot patterns to avoid replaying thousands of events',
      'Implement CQRS with separate command and query services',
      'Migrate a CRUD application to event sourcing incrementally',
    ],
  },
  {
    slug: 'be-saga-pattern',
    title: 'Sagas & Distributed Transactions',
    description:
      'Maintain data consistency across microservices without two-phase commit. Learn the Saga pattern, choreography vs orchestration, and compensating transactions.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain why two-phase commit is impractical in microservices',
      'Implement a choreography-based saga with event-driven coordination',
      'Build an orchestration-based saga with a central coordinator',
      'Design compensating transactions for each step in a saga',
      'Handle partial failures and ensure eventual consistency',
    ],
  },
  {
    slug: 'be-performance-tuning',
    title: 'Backend Performance Tuning',
    description:
      'Squeeze every millisecond from your backend. Learn profiling, connection pooling, query optimization, JIT compilation, and algorithmic improvements for high-throughput APIs.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Profile a Node.js application with the V8 profiler and clinic.js',
      'Optimize database connection pools for high concurrency',
      'Reduce allocations and GC pressure with object pooling techniques',
      'Apply algorithmic optimization to hot code paths',
      'Benchmark API throughput with k6 and achieve target RPS targets',
    ],
  },
  {
    slug: 'be-multi-tenancy',
    title: 'Multi-Tenancy Architecture',
    description:
      'SaaS products serve multiple customers. Learn multi-tenancy models: database per tenant, schema per tenant, row-level security, and tenant isolation strategies.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 40,
    learningObjectives: [
      'Compare multi-tenancy models: shared DB, schema-per-tenant, DB-per-tenant',
      'Implement row-level security in PostgreSQL for tenant isolation',
      'Handle tenant-specific configuration and feature flags',
      'Prevent cross-tenant data leaks with middleware and access controls',
      'Design tenant onboarding and data export workflows',
    ],
  },
  {
    slug: 'be-serverless',
    title: 'Serverless Backend Architecture',
    description:
      'Run backend code without managing servers. Learn AWS Lambda, function design, cold starts, serverless databases, and when serverless beats traditional servers.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 40,
    learningObjectives: [
      'Deploy an AWS Lambda function with API Gateway trigger',
      'Optimize for cold start performance with provisioned concurrency and layer optimization',
      'Connect Lambda to databases safely with connection pooling proxies (RDS Proxy)',
      'Design serverless event pipelines with SQS, SNS, and EventBridge',
      'Compare serverless vs containers for cost, scalability, and operational complexity',
    ],
  },
  {
    slug: 'be-zero-downtime-migration',
    title: 'Zero-Downtime Database Migrations',
    description:
      'Migrate production databases without taking your app offline. Learn expand/contract patterns, backward-compatible migrations, and safe column/table changes at scale.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 40,
    learningObjectives: [
      'Apply the expand/contract pattern for zero-downtime column changes',
      'Write backward-compatible migrations that work with old and new code simultaneously',
      'Safely rename columns and tables in production with multiple deploys',
      'Test migrations against production-scale data before applying',
      'Create a database migration runbook for large-scale schema changes',
    ],
  },
  {
    slug: 'be-backend-for-ai',
    title: 'Backend Patterns for AI Applications',
    description:
      'AI features need special backend patterns. Learn streaming LLM responses, vector databases, RAG architectures, prompt management, and scaling AI inference.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 45,
    learningObjectives: [
      'Stream LLM responses with SSE or WebSockets for low-latency UX',
      'Store and query vector embeddings with pgvector or Pinecone',
      'Implement RAG (Retrieval-Augmented Generation) pipelines',
      'Manage prompts as versioned assets with A/B testing',
      'Rate limit and cost-control AI inference at the backend layer',
    ],
  },
  {
    slug: 'be-architecture-case-study',
    title: 'Backend Architecture Case Study',
    description:
      'Design a production-grade backend for a high-scale application. Synthesize all backend concepts into a coherent, justified architecture.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design the complete backend architecture for a financial transaction system',
      'Justify database choices, caching strategy, and messaging patterns',
      'Plan for 100x traffic growth with specific scaling decisions',
      'Define SLOs, data retention policies, and disaster recovery targets',
      'Document the architecture with ADRs and present trade-offs',
    ],
  },
];

export const BACKEND_TOPICS: TopicConfig[] = [
  ...BACKEND_BEGINNER,
  ...BACKEND_INTERMEDIATE,
  ...BACKEND_ADVANCED,
];
