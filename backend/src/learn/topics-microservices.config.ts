import type { TopicConfig } from './topics.config';

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'ms-what-are-microservices',
    title: 'What Are Microservices?',
    description:
      'Understand the microservices architecture style, compare it to monoliths, and learn when it makes sense to adopt it.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define microservices and their key characteristics',
      'Compare monolith, SOA, and microservices architectures',
      'Identify the trade-offs: operational complexity vs team autonomy',
      'Recognize the "distributed monolith" anti-pattern',
    ],
  },
  {
    slug: 'ms-service-boundaries',
    title: 'Defining Service Boundaries',
    description:
      'Use Domain-Driven Design concepts to draw service boundaries. Bounded contexts, aggregates, and the strangler fig pattern.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Bounded Context thinking to find natural service boundaries',
      'Identify aggregates and their transactional boundaries',
      'Avoid chatty interfaces by keeping related data together',
      'Use the strangler fig pattern to migrate from a monolith',
    ],
  },
  {
    slug: 'ms-rest-api-design',
    title: 'REST API Design for Microservices',
    description:
      'Design clean, versioned REST APIs for inter-service and client communication. Richardson Maturity Model, HATEOAS, and best practices.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design resource-oriented URIs for microservice APIs',
      'Version APIs with URI versioning and accept headers',
      'Use proper HTTP methods and status codes',
      'Return consistent error response envelopes',
    ],
  },
  {
    slug: 'ms-synchronous-communication',
    title: 'Synchronous Communication (HTTP/REST)',
    description:
      'Direct HTTP calls between microservices, service discovery, health checks, and avoiding tight coupling.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement service-to-service HTTP calls',
      'Understand why direct coupling creates brittleness',
      'Register and discover services with a service registry',
      'Implement health check endpoints for orchestrators',
    ],
  },
  {
    slug: 'ms-docker-basics',
    title: 'Containerizing Microservices with Docker',
    description:
      'Package each service as a Docker container, write efficient Dockerfiles, and compose multi-service apps with Docker Compose.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write a multi-stage Dockerfile for a Node.js or Java service',
      'Minimize image size by using slim base images',
      'Connect multiple services with Docker Compose and networks',
      'Use environment variables for service configuration',
    ],
  },
  {
    slug: 'ms-api-gateway-intro',
    title: 'API Gateway Pattern',
    description:
      'The API Gateway as the single entry point. Route requests, aggregate responses, and offload cross-cutting concerns.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain what an API gateway does and why you need one',
      'Route requests to the correct downstream service',
      'Handle authentication at the gateway boundary',
      'Implement request/response transformation',
    ],
  },
  {
    slug: 'ms-async-messaging',
    title: 'Asynchronous Messaging Basics',
    description:
      'Decouple services with message queues. Producer-consumer, publish-subscribe, and choosing between RabbitMQ and Kafka.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why async messaging reduces coupling',
      'Implement a producer-consumer flow with RabbitMQ',
      'Compare point-to-point queues vs pub-sub topics',
      'Handle message acknowledgment and redelivery',
    ],
  },
  {
    slug: 'ms-service-registry-discovery',
    title: 'Service Registry & Discovery',
    description:
      'Register services dynamically, implement client-side and server-side discovery, and use Consul or Kubernetes DNS.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Register a service with Consul on startup',
      'Resolve service addresses via DNS in Kubernetes',
      'Implement client-side load balancing with a service registry',
      'Handle service deregistration on graceful shutdown',
    ],
  },
  {
    slug: 'ms-data-per-service',
    title: 'Database per Service Pattern',
    description:
      'Each microservice owns its data. Understand why shared databases hurt autonomy and how to isolate data ownership.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why a shared database creates tight coupling',
      'Choose the right database technology per service needs',
      'Join data across service boundaries in the API layer',
      'Handle eventual consistency when data is distributed',
    ],
  },
  {
    slug: 'ms-fault-tolerance-basics',
    title: 'Fault Tolerance Basics',
    description:
      'Build resilient services with timeouts, retries, circuit breakers, and bulkhead patterns to contain failure.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set connection and request timeouts on all outbound calls',
      'Implement retry with exponential backoff',
      'Add a circuit breaker to prevent cascading failure',
      'Use bulkhead isolation to contain resource exhaustion',
    ],
  },
  {
    slug: 'ms-logging-microservices',
    title: 'Structured Logging in Microservices',
    description:
      'Emit structured JSON logs, correlate logs across services with trace IDs, and centralize logs in ELK or a cloud log aggregator.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Log in structured JSON format with standard fields',
      'Propagate correlation IDs across service boundaries',
      'Ship logs to a centralized aggregator (e.g., Elasticsearch)',
      'Search and filter logs across multiple services',
    ],
  },
  {
    slug: 'ms-12factor-app',
    title: 'The 12-Factor App',
    description:
      'Apply the 12-factor methodology to microservices: config via env vars, stateless processes, disposability, and more.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Store configuration in environment variables, not code',
      'Design stateless services that can be replicated freely',
      'Treat backing services (DBs, caches) as attached resources',
      'Implement fast startup and graceful shutdown (disposability)',
    ],
  },
];

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'ms-grpc-protobuf',
    title: 'gRPC & Protocol Buffers',
    description:
      'High-performance inter-service communication with gRPC. Define services in Protobuf, implement streaming, and compare with REST.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define a service and messages in a .proto file',
      'Implement a gRPC server and client in any language',
      'Use server-side, client-side, and bidirectional streaming',
      'Compare gRPC vs REST for internal vs external APIs',
    ],
  },
  {
    slug: 'ms-event-driven-architecture',
    title: 'Event-Driven Microservices',
    description:
      'Domain events, event sourcing, CQRS, event schema versioning, and the event-driven choreography pattern.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define domain events and publish them from aggregates',
      'Implement the Saga pattern with event choreography',
      'Design an event schema that evolves safely',
      'Handle event deduplication and out-of-order delivery',
    ],
  },
  {
    slug: 'ms-saga-pattern',
    title: 'Saga Pattern (Orchestration vs Choreography)',
    description:
      'Manage distributed transactions without 2PC. Design sagas with orchestrators and choreography, and implement compensations.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain why 2PC fails in microservices and what sagas solve',
      'Implement an orchestration-based saga with a central coordinator',
      'Implement a choreography-based saga with domain events',
      'Design and execute compensating transactions',
    ],
  },
  {
    slug: 'ms-kubernetes-deployment',
    title: 'Deploying Microservices on Kubernetes',
    description:
      'Pods, Deployments, Services, ConfigMaps, Secrets, Ingress, and rolling deployments for microservice workloads.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write Kubernetes manifests for a microservice deployment',
      'Expose services with ClusterIP, NodePort, and Ingress',
      'Store config and secrets with ConfigMaps and Secrets',
      'Perform a zero-downtime rolling update',
    ],
  },
  {
    slug: 'ms-distributed-tracing',
    title: 'Distributed Tracing with OpenTelemetry',
    description:
      'Propagate trace context across services with OpenTelemetry. Visualize request flows in Jaeger or Zipkin.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Instrument a service with the OpenTelemetry SDK',
      'Propagate trace context via HTTP headers (W3C TraceContext)',
      'Visualize distributed traces in Jaeger',
      'Identify latency bottlenecks from a waterfall trace diagram',
    ],
  },
  {
    slug: 'ms-rate-limiting-throttling',
    title: 'Rate Limiting & Throttling',
    description:
      'Protect services from overload with rate limiting algorithms, quotas, and prioritized traffic shedding.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement token bucket and sliding window rate limiting',
      'Apply per-user and per-service quotas at the API gateway',
      'Return 429 responses with Retry-After headers',
      'Shed low-priority traffic gracefully under load',
    ],
  },
  {
    slug: 'ms-api-versioning-contracts',
    title: 'API Versioning & Consumer-Driven Contracts',
    description:
      'Version APIs safely and verify compatibility with contract testing (Pact). Avoid breaking consumer integrations.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose between URI, header, and parameter versioning',
      'Write a Pact consumer test to define API expectations',
      'Verify the provider satisfies contracts in CI',
      "Apply the Tolerant Reader and Postel's Law principles",
    ],
  },
  {
    slug: 'ms-caching-strategies',
    title: 'Caching in Microservices',
    description:
      'Local cache, distributed cache (Redis), cache-aside, write-through, and cache invalidation in distributed systems.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply cache-aside pattern with Redis in a microservice',
      'Choose between local and distributed cache',
      'Design cache invalidation without global cache flush',
      'Handle thundering herd with probabilistic early expiration',
    ],
  },
  {
    slug: 'ms-security-oauth2',
    title: 'Security: OAuth 2.0 & JWT in Microservices',
    description:
      'Secure service-to-service and client-to-service calls with OAuth 2.0 flows, JWT validation, and mTLS.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement client credentials flow for service-to-service auth',
      'Validate JWTs at the API gateway and individual services',
      'Propagate identity through the service mesh with claims',
      'Use mTLS for zero-trust service-to-service authentication',
    ],
  },
  {
    slug: 'ms-kafka-event-streaming',
    title: 'Kafka for Event Streaming',
    description:
      'Use Apache Kafka as the backbone for event-driven microservices. Topics, partitions, consumer groups, and exactly-once semantics.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design Kafka topics and choose partition count',
      'Implement consumer groups for parallel processing',
      'Ensure exactly-once delivery with idempotent producers and transactions',
      'Monitor consumer lag and handle partition rebalancing',
    ],
  },
  {
    slug: 'ms-graphql-federation',
    title: 'GraphQL & Federation',
    description:
      'Build a unified GraphQL API over multiple microservices using Apollo Federation. Subgraphs, supergraph, and resolvers.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define a GraphQL subgraph with @key entity directives',
      'Compose multiple subgraphs into a federated supergraph',
      'Resolve entities across service boundaries',
      'Handle N+1 problem with DataLoader in resolvers',
    ],
  },
  {
    slug: 'ms-health-checks-readiness',
    title: 'Health Checks, Readiness & Liveness Probes',
    description:
      'Implement Kubernetes liveness and readiness probes. Differentiate health, readiness, and startup checks.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement /health, /ready, and /startup HTTP endpoints',
      'Configure liveness, readiness, and startup probes in Kubernetes',
      'Check dependencies (DB, cache) in readiness probe',
      'Avoid cascading failures from overly aggressive liveness probes',
    ],
  },
];

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'ms-service-mesh',
    title: 'Service Mesh with Istio & Envoy',
    description:
      'Offload traffic management, observability, and security to a service mesh. Istio architecture, sidecar proxies, and traffic policies.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain the Istio control plane vs data plane architecture',
      'Apply traffic shifting for canary deployments with VirtualService',
      'Enforce mutual TLS between services with PeerAuthentication',
      'Collect golden signals with Istio telemetry',
    ],
  },
  {
    slug: 'ms-zero-downtime-deployments',
    title: 'Zero-Downtime Deployments',
    description:
      'Blue-green, canary, and shadow deployments for microservices. Feature flags, database migrations, and rollback strategies.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement blue-green deployments with load balancer switching',
      'Roll out canary releases with traffic splitting',
      'Run database migrations safely alongside deployments',
      'Automate rollback on error rate SLO breach',
    ],
  },
  {
    slug: 'ms-event-sourcing',
    title: 'Event Sourcing',
    description:
      'Persist state as an immutable sequence of events. Projections, snapshots, event store design, and rebuilding read models.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design an event store for an aggregate',
      'Rebuild aggregate state by replaying events',
      'Implement projections that update a read model',
      'Use snapshots to optimize long event stream replay',
    ],
  },
  {
    slug: 'ms-cqrs-advanced',
    title: 'CQRS at Scale',
    description:
      'Separate commands and queries across independent services. Eventual consistency, read model synchronization, and consistency guarantees.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a system with physically separate command and query services',
      'Synchronize the read model from the event log',
      'Expose multiple read models optimized for different queries',
      'Communicate consistency guarantees to API consumers',
    ],
  },
  {
    slug: 'ms-outbox-pattern',
    title: 'Transactional Outbox & Inbox Patterns',
    description:
      'Guarantee at-least-once message delivery using the transactional outbox pattern and idempotent consumers.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement the outbox pattern to atomically write events with business data',
      'Use Debezium CDC to relay outbox events to Kafka',
      'Implement idempotent consumers with a processed-event store',
      'Handle the inbox pattern for reliable command processing',
    ],
  },
  {
    slug: 'ms-chaos-engineering',
    title: 'Chaos Engineering for Microservices',
    description:
      'Inject faults into microservice systems to verify resilience. Chaos Monkey, network partitions, and game days.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a chaos experiment with hypothesis and blast radius',
      'Inject latency and errors at the network layer with Chaos Mesh',
      'Verify circuit breakers and retries hold under fault injection',
      'Run a structured game day and document findings',
    ],
  },
  {
    slug: 'ms-multi-region',
    title: 'Multi-Region Microservices',
    description:
      'Deploy microservices across regions. Active-active, geo-routing, data replication, and conflict resolution at global scale.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design an active-active multi-region topology',
      'Route traffic to the nearest region using latency-based DNS',
      'Replicate data across regions and resolve write conflicts',
      'Implement regional failover without data loss',
    ],
  },
  {
    slug: 'ms-slo-error-budgets',
    title: 'SLOs, Error Budgets & Reliability Engineering',
    description:
      'Define SLIs, SLOs, and error budgets for microservices. Alert on burn rate, automate SLO dashboards, and use error budgets for release decisions.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define SLIs and SLOs for latency, availability, and error rate',
      'Calculate and track error budgets over a rolling window',
      'Alert on error budget burn rate (multi-window, multi-burn-rate)',
      'Use error budget policy to gate releases',
    ],
  },
  {
    slug: 'ms-api-design-patterns',
    title: 'Advanced API Design Patterns',
    description:
      'BFF, request aggregation, partial responses, idempotency keys, long-polling, and webhooks in microservice APIs.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement a Backend for Frontend for mobile vs web clients',
      'Add idempotency keys to prevent duplicate mutations',
      'Design a webhook delivery system with retries and signatures',
      'Use sparse fieldsets and field masks for partial responses',
    ],
  },
  {
    slug: 'ms-platform-engineering',
    title: 'Platform Engineering & Internal Developer Platform',
    description:
      'Build a golden path for microservice teams: service templates, self-service infrastructure, and developer portals.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define the "golden path" for a new microservice at your org',
      'Create a service template with built-in observability and CI/CD',
      'Expose infrastructure as a self-service catalog with Backstage',
      'Measure developer experience KPIs (DORA metrics)',
    ],
  },
  {
    slug: 'ms-cost-optimization',
    title: 'Cost Optimization in Microservices',
    description:
      'Right-size services, use spot instances, optimize inter-service traffic, and reduce storage costs in a microservice fleet.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify and right-size over-provisioned microservices',
      'Use spot/preemptible instances for stateless services',
      'Reduce inter-AZ data transfer costs through colocation',
      'Apply storage tiering for event logs and audit trails',
    ],
  },
  {
    slug: 'ms-case-study',
    title: 'Microservices Architecture Case Study',
    description:
      'Design a complete microservices system end-to-end: e-commerce, ride-sharing, or streaming platform with all the hard problems.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 55,
    learningObjectives: [
      'Define service boundaries from a domain model',
      'Design the event-driven communication backbone',
      'Plan the data strategy: database per service + read models',
      'Address cross-cutting concerns: auth, observability, and deployment',
    ],
  },
];

export const MICROSERVICES_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
