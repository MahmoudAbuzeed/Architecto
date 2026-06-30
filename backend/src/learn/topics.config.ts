export interface TopicConfig {
  slug: string;
  title: string;
  description: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  order: number;
  estimatedMinutes: number;
  learningObjectives: string[];
  // ─── Adventure narrative enrichment (all optional; absent → generic fallback) ───
  /** A curiosity-gap one-liner the lesson opens on, in Archie's voice. */
  hook?: string;
  /** A curated real-world analogy for the core concept. */
  analogy?: string;
  /** Where the curated analogy breaks down (pairs with `analogy`). */
  analogyBreaks?: string;
}

// ═══════════════════════════════════════════════════════════════════════
// BEGINNER — Foundations: from "how does the internet work" to basic
//            architecture patterns every engineer must know.
// ═══════════════════════════════════════════════════════════════════════

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'how-the-internet-works',
    title: 'How the Internet Works',
    description:
      'DNS resolution, TCP/IP, HTTP/HTTPS, TLS handshakes, and what happens when you type a URL in the browser. The absolute foundation.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Trace the full lifecycle of an HTTP request from browser to server',
      'Explain DNS resolution, including recursive and iterative lookups',
      'Describe the TCP three-way handshake and why it matters',
      'Differentiate HTTP/1.1, HTTP/2, and HTTP/3 at a high level',
      'Explain what TLS does and why HTTPS is necessary',
    ],
    hook: "It's 2:47am, you're on call, and the dashboard says 0% of users can reach the homepage — yet every server is green. Something turns a name into a place on the internet, and it just went dark.",
    analogy:
      "Typing a URL is like mailing a letter when you only know someone's name, not their address: you call a directory (DNS) for the address, then the postal network routes the envelope hop by hop.",
    analogyBreaks:
      "unlike the post, the internet confirms delivery and order with a handshake and acknowledgements — a lost packet is re-sent, not silently dropped",
  },
  {
    slug: 'client-server-architecture',
    title: 'Client-Server Architecture',
    description:
      'Understand the client-server model, request-response cycle, stateful vs stateless servers, and how modern web apps are structured.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the client-server model and its alternatives (P2P)',
      'Explain stateless vs stateful server design',
      'Identify the layers in a modern web application (frontend, backend, database)',
      'Understand how cookies, sessions, and tokens maintain state',
    ],
    hook: "Your app works perfectly on your laptop, ships to 10,000 users, and falls over — because 'it works on my machine' and 'it works for everyone, everywhere, at once' are two completely different problems.",
    analogy:
      "A client and server are like a diner and a kitchen: you (client) order from a menu, the kitchen (server) cooks and plates, and you never see the chaos behind the pass.",
    analogyBreaks:
      "a stateless server is a kitchen with amnesia — it forgets you the instant your plate leaves, so every request must re-introduce who you are (cookie/token)",
  },
  {
    slug: 'scalability-basics',
    title: 'Scalability Basics',
    description:
      'Understand horizontal vs vertical scaling, stateless services, and how systems grow from 1 to 1 million users.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the difference between horizontal and vertical scaling',
      'Identify when to scale up vs scale out',
      'Design a stateless service that can be replicated',
      'Describe the journey from single server to distributed system',
    ],
    hook: "A founder once 'scaled' by buying the biggest server money could rent. It bought them three weeks. Then traffic doubled again — and there was no bigger server to buy.",
    analogy:
      "Vertical scaling is hiring one superhuman chef; horizontal scaling is hiring ten normal chefs and a host (load balancer) to seat diners across them.",
    analogyBreaks:
      "ten chefs only help if any chef can cook any order — the moment one chef hoards a regular's 'usual' (server-side state), the others can't cover for them",
  },
  {
    slug: 'load-balancing',
    title: 'Load Balancing',
    description:
      'Learn how load balancers distribute traffic, common algorithms (round robin, least connections, IP hash), and health checks.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain how a load balancer works at L4 and L7',
      'Compare round-robin, least-connections, and IP-hash strategies',
      'Design health checks for backend services',
      'Decide when to use a load balancer vs DNS-based routing',
    ],
    hook: "Black Friday, 9:00am: traffic 50×'d in a minute. Two of your three servers are fine — the third is melting because every new user keeps landing on it. Who decided that, and why is it so dumb?",
    analogy:
      "A load balancer is the host at a busy restaurant deciding which open table (server) to seat each party at — round-robin just goes table 1, 2, 3, 1, 2, 3…",
    analogyBreaks:
      "a host can see a table is slammed and skip it (least-connections / health checks); naive round-robin is a blindfolded host who keeps seating parties at a table where the kitchen already caught fire",
  },
  {
    slug: 'proxies-reverse-proxies',
    title: 'Proxies & Reverse Proxies',
    description:
      'Forward proxies, reverse proxies (Nginx, HAProxy), SSL termination, compression, and their role in modern architectures.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Differentiate forward proxy from reverse proxy',
      'Explain SSL termination and why it is done at the proxy layer',
      'Describe how Nginx is used as a reverse proxy and web server',
      'Design a basic reverse proxy setup for a multi-service backend',
    ],
  },
  {
    slug: 'caching-fundamentals',
    title: 'Caching Fundamentals',
    description:
      'Explore cache-aside, write-through, and write-behind patterns. Understand TTL, cache invalidation, and when caching helps most.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Describe cache-aside, write-through, and write-behind patterns',
      'Choose appropriate TTLs for different data types',
      'Explain the cache invalidation problem and strategies to mitigate it',
      'Know when caching hurts more than it helps',
    ],
  },
  {
    slug: 'sql-vs-nosql',
    title: 'SQL vs NoSQL Databases',
    description:
      'Compare relational databases (PostgreSQL, MySQL) with NoSQL options (MongoDB, DynamoDB, Redis). Understand ACID vs BASE.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'List key differences between SQL and NoSQL databases',
      'Explain ACID properties and why they matter',
      'Identify use cases best suited for document, key-value, and column stores',
      'Choose the right database for a given requirement set',
    ],
  },
  {
    slug: 'database-indexing',
    title: 'Database Indexing & Query Optimization',
    description:
      'B-trees, hash indexes, composite indexes, covering indexes, query plans, and how to make your database fast.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how B-tree and hash indexes work internally',
      'Design composite indexes for multi-column queries',
      'Read and interpret a query execution plan (EXPLAIN)',
      'Identify N+1 query problems and how to fix them',
    ],
  },
  {
    slug: 'rest-api-design',
    title: 'REST API Design',
    description:
      'Learn RESTful conventions: resource naming, HTTP methods, status codes, pagination, versioning, and error handling.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design resource-oriented URIs',
      'Map CRUD operations to correct HTTP methods',
      'Implement pagination and filtering patterns',
      'Return meaningful error responses with proper status codes',
    ],
  },
  {
    slug: 'authentication-authorization',
    title: 'Authentication & Authorization',
    description:
      'OAuth 2.0, OpenID Connect, JWT tokens, session-based auth, RBAC, and securing APIs. The security layer every system needs.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Differentiate authentication from authorization',
      'Compare session-based auth vs JWT-based auth with trade-offs',
      'Explain the OAuth 2.0 authorization code flow',
      'Design a role-based access control (RBAC) system',
      'Identify common auth vulnerabilities (CSRF, XSS, token theft)',
    ],
  },
  {
    slug: 'cdn-content-delivery',
    title: 'CDN & Content Delivery',
    description:
      'How CDNs work, edge caching, cache invalidation at the edge, static vs dynamic content, and choosing a CDN strategy.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain how a CDN reduces latency with edge servers',
      'Differentiate between pull and push CDN models',
      'Design cache headers and invalidation strategies for a web app',
      'Decide what content should and should not be served via CDN',
    ],
  },
  {
    slug: 'monolith-vs-microservices',
    title: 'Monolith vs Microservices',
    description:
      'Understand the trade-offs between monolithic and microservice architectures. Learn when each approach makes sense.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare deployment, scaling, and development speed of both approaches',
      'Explain the distributed monolith anti-pattern',
      'Identify the right time to decompose a monolith',
      'Describe the modular monolith as a middle ground',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// INTERMEDIATE — Production patterns: everything you need to build
//                reliable, scalable production systems.
// ═══════════════════════════════════════════════════════════════════════

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'cap-theorem',
    title: 'CAP Theorem & Tradeoffs',
    description:
      'Understand Consistency, Availability, and Partition Tolerance. Learn how real databases choose between CP and AP.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'State the CAP theorem and what it really means in practice',
      'Classify popular databases as CP or AP',
      'Explain eventual consistency with real-world examples',
      'Design for partition tolerance in distributed systems',
    ],
  },
  {
    slug: 'database-sharding-replication',
    title: 'Database Sharding & Replication',
    description:
      'Master horizontal partitioning strategies, replication topologies (leader-follower, multi-leader), and consistency models.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a sharding strategy using hash-based and range-based partitioning',
      'Compare leader-follower vs multi-leader replication',
      'Handle cross-shard queries and joins',
      'Plan for resharding when data grows beyond initial partitions',
    ],
  },
  {
    slug: 'message-queues',
    title: 'Message Queues & Async Processing',
    description:
      'Learn when and how to use message brokers (RabbitMQ, SQS) for decoupling services, handling spikes, and ensuring reliability.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the producer-consumer pattern and its benefits',
      'Compare point-to-point vs publish-subscribe messaging',
      'Design a dead-letter queue for failed message handling',
      'Implement idempotent consumers for at-least-once delivery',
    ],
  },
  {
    slug: 'event-driven-architecture',
    title: 'Event-Driven Architecture',
    description:
      'Explore event sourcing, CQRS, and event-driven microservices. Understand domain events and eventual consistency.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 35,
    learningObjectives: [
      'Differentiate between event notification and event sourcing',
      'Design a CQRS system with separate read and write models',
      'Handle event ordering and deduplication',
      'Build an event store and replay mechanism',
    ],
  },
  {
    slug: 'distributed-transactions',
    title: 'Distributed Transactions (Saga & 2PC)',
    description:
      'Two-phase commit, the Saga pattern (choreography vs orchestration), compensating transactions, and when to use each.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the two-phase commit protocol and its limitations',
      'Design a Saga using choreography with domain events',
      'Design a Saga using an orchestrator service',
      'Implement compensating transactions for rollback scenarios',
    ],
  },
  {
    slug: 'api-gateway-patterns',
    title: 'API Gateway Patterns',
    description:
      'Learn about API gateways, BFF (Backend for Frontend), rate limiting, authentication, and request aggregation at the edge.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the role of an API gateway vs a reverse proxy',
      'Design a BFF pattern for mobile and web clients',
      'Implement cross-cutting concerns at the gateway layer',
      'Choose between single gateway and per-team gateway topologies',
    ],
  },
  {
    slug: 'graphql-grpc-protocols',
    title: 'GraphQL, gRPC & API Protocols',
    description:
      'Compare REST, GraphQL, gRPC, and WebSockets. Learn when each protocol shines and how to combine them in one system.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare REST, GraphQL, and gRPC across latency, tooling, and use cases',
      'Design a GraphQL schema with types, queries, and mutations',
      'Explain Protocol Buffers and how gRPC achieves high performance',
      'Decide which protocol to use for inter-service vs client-facing APIs',
    ],
  },
  {
    slug: 'rate-limiting-backpressure',
    title: 'Rate Limiting & Backpressure',
    description:
      'Protect your services from overload. Token bucket, sliding window, circuit breakers, and graceful degradation.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement token bucket and sliding window rate limiters',
      'Design a circuit breaker with half-open state',
      'Apply backpressure patterns in async pipelines',
      'Build graceful degradation for non-critical features',
    ],
  },
  {
    slug: 'real-time-systems',
    title: 'Real-Time Systems (WebSockets, SSE, Polling)',
    description:
      'Build real-time features: chat, notifications, live dashboards. Compare WebSockets, Server-Sent Events, and long polling.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare WebSockets, SSE, and long polling with trade-offs',
      'Design a scalable WebSocket infrastructure with pub/sub',
      'Handle connection state, reconnection, and heartbeats',
      'Choose the right real-time protocol for notifications, chat, and live data',
    ],
  },
  {
    slug: 'search-systems',
    title: 'Search Systems (Elasticsearch & Beyond)',
    description:
      'Full-text search, inverted indexes, relevance scoring, autocomplete, and building search at scale with Elasticsearch.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how an inverted index enables fast full-text search',
      'Design an Elasticsearch index with proper mappings and analyzers',
      'Implement autocomplete / type-ahead with prefix queries',
      'Handle search relevance, ranking, and filtering at scale',
    ],
  },
  {
    slug: 'containers-orchestration',
    title: 'Docker & Kubernetes',
    description:
      'Containers, images, Docker Compose, Kubernetes pods, deployments, services, and running microservices in production.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain containers vs VMs and why containers win for microservices',
      'Write a Dockerfile and Docker Compose for a multi-service app',
      'Describe Kubernetes core objects: Pods, Deployments, Services, Ingress',
      'Design a rolling deployment strategy with zero downtime',
    ],
  },
  {
    slug: 'cicd-deployment-strategies',
    title: 'CI/CD & Deployment Strategies',
    description:
      'Continuous integration, continuous delivery, blue-green deployments, canary releases, feature flags, and rollback strategies.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a CI/CD pipeline from commit to production',
      'Compare blue-green, canary, and rolling deployment strategies',
      'Implement feature flags for safe progressive rollouts',
      'Plan rollback procedures when deployments go wrong',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// ADVANCED — Architect-level: distributed systems internals, global
//            scale, and the hardest problems in system design.
// ═══════════════════════════════════════════════════════════════════════

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'distributed-consensus',
    title: 'Distributed Consensus (Raft/Paxos)',
    description:
      'Deep dive into consensus algorithms. Understand leader election, log replication, and how systems like etcd and ZooKeeper work.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain the Raft algorithm step by step',
      'Compare Raft and Paxos in terms of understandability and guarantees',
      'Describe how etcd uses Raft for distributed configuration',
      'Design a system that uses consensus for leader election',
    ],
  },
  {
    slug: 'consistent-hashing',
    title: 'Consistent Hashing',
    description:
      'Learn the consistent hashing ring, virtual nodes, and how systems like DynamoDB and Cassandra distribute data.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement a consistent hashing ring with virtual nodes',
      'Explain how adding/removing nodes minimizes data movement',
      'Design a distributed cache using consistent hashing',
      'Handle hotspot mitigation with virtual node tuning',
    ],
  },
  {
    slug: 'multi-region-architecture',
    title: 'Multi-Region Architecture',
    description:
      'Design globally distributed systems. Active-active, active-passive, data sovereignty, latency-based routing, and conflict resolution.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 40,
    learningObjectives: [
      'Compare active-active and active-passive multi-region setups',
      'Design conflict resolution strategies for concurrent writes',
      'Handle data sovereignty and compliance across regions',
      'Implement latency-based and geolocation-based routing',
    ],
  },
  {
    slug: 'stream-processing',
    title: 'Stream Processing (Kafka/Flink)',
    description:
      'Understand event streaming at scale. Kafka topics, partitions, consumer groups, and real-time processing with Flink.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design Kafka topics with proper partitioning strategies',
      'Implement consumer groups for parallel processing',
      'Build a real-time aggregation pipeline with windowing',
      'Handle exactly-once semantics in stream processing',
    ],
  },
  {
    slug: 'service-mesh-observability',
    title: 'Service Mesh & Observability',
    description:
      'Explore Istio, Envoy, distributed tracing, metrics, and logging. Build observable microservices at scale.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how a service mesh handles traffic management and security',
      'Implement distributed tracing with correlation IDs',
      'Design a metrics and alerting strategy using RED/USE methods',
      'Build structured logging for distributed systems',
    ],
  },
  {
    slug: 'serverless-faas',
    title: 'Serverless & FaaS Architecture',
    description:
      "AWS Lambda, cold starts, event triggers, step functions, and when serverless is (and isn't) the right choice.",
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the serverless execution model and its cost implications',
      'Design an event-driven serverless pipeline with Step Functions',
      'Mitigate cold start latency with provisioned concurrency and architecture choices',
      'Identify workloads where serverless is a bad fit (and why)',
    ],
  },
  {
    slug: 'data-pipelines-etl',
    title: 'Data Pipelines & ETL at Scale',
    description:
      'Batch vs streaming pipelines, data lakes, data warehouses, Airflow, dbt, and building a modern data platform.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 35,
    learningObjectives: [
      'Compare batch (ETL) vs streaming (ELT) data pipelines',
      'Design a data lake architecture with raw, processed, and curated zones',
      'Explain how Airflow orchestrates DAGs for data workflows',
      'Handle data quality, schema evolution, and pipeline failures at scale',
    ],
  },
  {
    slug: 'security-zero-trust',
    title: 'Security & Zero Trust Architecture',
    description:
      'Defense in depth, zero trust networking, encryption at rest and in transit, secrets management, and compliance (GDPR, SOC 2).',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a zero trust architecture where no network is implicitly trusted',
      'Implement encryption at rest (AES-256) and in transit (mTLS)',
      'Design a secrets management strategy with rotation (Vault, AWS Secrets Manager)',
      'Build compliance-aware systems (GDPR data deletion, SOC 2 audit trails)',
    ],
  },
  {
    slug: 'disaster-recovery-ha',
    title: 'Disaster Recovery & High Availability',
    description:
      'RTO, RPO, failover strategies, backup architectures, and designing for 99.99% uptime with battle-tested patterns.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define RTO and RPO and design systems to meet specific targets',
      'Design automated failover for databases, queues, and services',
      'Implement backup strategies: full, incremental, and point-in-time recovery',
      'Calculate availability targets and design for 99.99% uptime',
    ],
  },
  {
    slug: 'cost-optimization-finops',
    title: 'Cost Optimization & FinOps',
    description:
      'Right-sizing, reserved instances, spot fleets, storage tiering, and building cost-aware architectures from day one.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 25,
    learningObjectives: [
      'Estimate infrastructure costs for a system design using back-of-envelope math',
      'Optimize compute costs with right-sizing, spot instances, and auto-scaling',
      'Design storage tiering strategies (hot, warm, cold, archive)',
      'Implement cost alerts, budgets, and tagging for team cost accountability',
    ],
  },
  {
    slug: 'chaos-engineering',
    title: 'Chaos Engineering',
    description:
      'Practice breaking things on purpose. Fault injection, game days, blast radius limitation, and building resilient systems.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a chaos experiment with hypothesis, method, and blast radius',
      'Implement fault injection for network, disk, and CPU failures',
      'Plan and run a game day exercise',
      'Build automated chaos testing into CI/CD pipelines',
    ],
  },
  {
    slug: 'system-design-case-studies',
    title: 'System Design Case Studies',
    description:
      'Design real systems end-to-end: URL shortener, Twitter feed, Uber ride matching, WhatsApp messaging, and Netflix streaming.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design a URL shortener with 100M daily redirects (hashing, storage, analytics)',
      'Design a social media feed with ranking, fanout, and real-time updates',
      'Design a ride-matching system with geospatial indexing and real-time dispatch',
      'Synthesize all previous topics into cohesive end-to-end system designs',
    ],
  },
];

// ─── Exports ────────────────────────────────────────────────────────

import { PROBLEM_SOLVING_TOPICS } from './topics-problem-solving.config';
import { DATA_STRUCTURES_TOPICS } from './topics-data-structures.config';
import { DESIGN_PATTERNS_TOPICS } from './topics-design-patterns.config';
import { DEVOPS_TOPICS } from './topics-devops.config';
import { FRONTEND_TOPICS } from './topics-frontend.config';
import { BACKEND_TOPICS } from './topics-backend.config';
import { MOBILE_TOPICS } from './topics-mobile.config';
import { AI_ML_TOPICS } from './topics-ai-ml.config';
import { SECURITY_TOPICS } from './topics-security.config';
import { DATA_ENGINEERING_TOPICS } from './topics-data-engineering.config';
import { IOS_TOPICS } from './topics-ios.config';
import { ANDROID_TOPICS } from './topics-android.config';
import { MICROSERVICES_TOPICS } from './topics-microservices.config';
import { TESTING_TOPICS } from './topics-testing.config';
import { CROSS_PLATFORM_TOPICS } from './topics-cross-platform.config';
// Fundamentals branch
import { ALGORITHMS_TOPICS } from './topics-algorithms.config';
import { OOP_TOPICS } from './topics-oop.config';
import { FUNCTIONAL_PROGRAMMING_TOPICS } from './topics-functional-programming.config';
import { CONCURRENCY_TOPICS } from './topics-concurrency.config';
import { DATABASES_FUNDAMENTALS_TOPICS } from './topics-databases-fundamentals.config';
import { CLEAN_CODE_TOPICS } from './topics-clean-code.config';
import { SOFTWARE_ENGINEERING_TOPICS } from './topics-software-engineering.config';
import { COMPUTER_NETWORKS_TOPICS } from './topics-computer-networks.config';
// Web Development branch
import { WEB_PERFORMANCE_TOPICS } from './topics-web-performance.config';
import { ACCESSIBILITY_TOPICS } from './topics-accessibility.config';
import { GRAPHQL_TOPICS } from './topics-graphql.config';
import { FULLSTACK_TOPICS } from './topics-fullstack.config';
import { PWA_TOPICS } from './topics-pwa.config';
import { TYPESCRIPT_TOPICS } from './topics-typescript.config';
import { CSS_ARCHITECTURE_TOPICS } from './topics-css-architecture.config';
import { REACT_ECOSYSTEM_TOPICS } from './topics-react-ecosystem.config';
import { REALTIME_WEB_TOPICS } from './topics-realtime-web.config';
// Mobile Development branch
import { FLUTTER_TOPICS } from './topics-flutter.config';
import { MOBILE_PERFORMANCE_TOPICS } from './topics-mobile-performance.config';
import { AR_VR_TOPICS } from './topics-ar-vr.config';
import { REACT_NATIVE_TOPICS } from './topics-react-native.config';
import { KOTLIN_MULTIPLATFORM_TOPICS } from './topics-kotlin-multiplatform.config';
import { MOBILE_ARCHITECTURE_TOPICS } from './topics-mobile-architecture.config';
import { MOBILE_CI_CD_TOPICS } from './topics-mobile-ci-cd.config';
// Architecture branch
import { DISTRIBUTED_SYSTEMS_TOPICS } from './topics-distributed-systems.config';
import { EVENT_DRIVEN_TOPICS } from './topics-event-driven.config';
import { CLOUD_ARCHITECTURE_TOPICS } from './topics-cloud-architecture.config';
import { DDD_TOPICS } from './topics-ddd.config';
import { API_DESIGN_TOPICS } from './topics-api-design.config';
import { DATABASE_DESIGN_TOPICS } from './topics-database-design.config';
import { MESSAGING_SYSTEMS_TOPICS } from './topics-messaging-systems.config';
import { SERVERLESS_TOPICS } from './topics-serverless.config';
import { CACHING_STRATEGIES_TOPICS } from './topics-caching-strategies.config';
// Data & AI branch
import { NLP_TOPICS } from './topics-nlp.config';
import { COMPUTER_VISION_TOPICS } from './topics-computer-vision.config';
import { MLOPS_TOPICS } from './topics-mlops.config';
import { BIG_DATA_TOPICS } from './topics-big-data.config';
import { DEEP_LEARNING_TOPICS } from './topics-deep-learning.config';
import { GENERATIVE_AI_TOPICS } from './topics-generative-ai.config';
import { DATA_SCIENCE_TOPICS } from './topics-data-science.config';
import { DATA_VISUALIZATION_TOPICS } from './topics-data-visualization.config';
import { RECOMMENDER_SYSTEMS_TOPICS } from './topics-recommender-systems.config';
// Infrastructure branch
import { KUBERNETES_TOPICS } from './topics-kubernetes.config';
import { CLOUD_PLATFORMS_TOPICS } from './topics-cloud-platforms.config';
import { NETWORKING_TOPICS } from './topics-networking.config';
import { OBSERVABILITY_TOPICS } from './topics-observability.config';
import { SRE_TOPICS } from './topics-sre.config';
import { TERRAFORM_TOPICS } from './topics-terraform.config';
import { DOCKER_TOPICS } from './topics-docker.config';
import { LINUX_TOPICS } from './topics-linux.config';
import { SERVICE_MESH_TOPICS } from './topics-service-mesh.config';
// Quality & Testing branch
import { MANUAL_TESTING_TOPICS } from './topics-manual-testing.config';
import { AUTOMATION_TOPICS } from './topics-automation.config';
import { API_TESTING_TOPICS } from './topics-api-testing.config';
import { PERFORMANCE_TESTING_TOPICS } from './topics-performance-testing.config';
import { MOBILE_QA_TOPICS } from './topics-mobile-qa.config';
import { TDD_TOPICS } from './topics-tdd.config';
import { CI_CD_TOPICS } from './topics-ci-cd.config';
import { SECURITY_TESTING_TOPICS } from './topics-security-testing.config';
import { ACCESSIBILITY_TESTING_TOPICS } from './topics-accessibility-testing.config';
import { TEST_MANAGEMENT_TOPICS } from './topics-test-management.config';
import { DATABASE_TESTING_TOPICS } from './topics-database-testing.config';
import { SCRUM_MASTER_TOPICS } from './topics-scrum-master.config';
import { PRODUCT_OWNER_TOPICS } from './topics-product-owner.config';
import { AGILE_COACHING_TOPICS } from './topics-agile-coaching.config';
import { KANBAN_TOPICS } from './topics-kanban.config';
import { LEAN_TOPICS } from './topics-lean.config';
import { PROJECT_MANAGEMENT_TOPICS } from './topics-project-management.config';
// Product Management branch
import { UX_RESEARCH_TOPICS } from './topics-ux-research.config';
import { PRODUCT_ANALYTICS_TOPICS } from './topics-product-analytics.config';
import { GROWTH_TOPICS } from './topics-growth.config';
// UX & Design
import { UI_DESIGN_TOPICS } from './topics-ui-design.config';
import { INTERACTION_DESIGN_TOPICS } from './topics-interaction-design.config';
import { UX_DESIGN_TOPICS } from './topics-ux-design.config';
import { DESIGN_SYSTEMS_TOPICS } from './topics-design-systems.config';
// Agile & Process (expanded)
import { SAFE_TOPICS } from './topics-safe.config';
import { SPRINT_PLANNING_TOPICS } from './topics-sprint-planning.config';
import { RETROSPECTIVES_TOPICS } from './topics-retrospectives.config';
import { AGILE_METRICS_TOPICS } from './topics-agile-metrics.config';
import { RELEASE_MANAGEMENT_TOPICS } from './topics-release-management.config';
import { STAKEHOLDER_MANAGEMENT_TOPICS } from './topics-stakeholder-management.config';
// Product Management (expanded)
import { PRODUCT_STRATEGY_TOPICS } from './topics-product-strategy.config';
import { PRODUCT_DISCOVERY_TOPICS } from './topics-product-discovery.config';
import { ROADMAPPING_TOPICS } from './topics-roadmapping.config';
import { USER_STORY_MAPPING_TOPICS } from './topics-user-story-mapping.config';
import { PRIORITIZATION_TOPICS } from './topics-prioritization.config';
import { AB_TESTING_TOPICS } from './topics-ab-testing.config';
import { PRODUCT_LED_GROWTH_TOPICS } from './topics-product-led-growth.config';
import { MARKET_RESEARCH_TOPICS } from './topics-market-research.config';
// UX & Design (expanded)
import { USER_TESTING_TOPICS } from './topics-user-testing.config';
import { INFORMATION_ARCHITECTURE_TOPICS } from './topics-information-architecture.config';
import { ACCESSIBILITY_DESIGN_TOPICS } from './topics-accessibility-design.config';
import { MOTION_DESIGN_TOPICS } from './topics-motion-design.config';
import { DESIGN_THINKING_TOPICS } from './topics-design-thinking.config';
import { CONTENT_STRATEGY_TOPICS } from './topics-content-strategy.config';

export const SYSTEM_DESIGN_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];

export const ALL_TOPICS: TopicConfig[] = [
  ...SYSTEM_DESIGN_TOPICS,
  ...PROBLEM_SOLVING_TOPICS,
  ...DATA_STRUCTURES_TOPICS,
  ...DESIGN_PATTERNS_TOPICS,
  ...DEVOPS_TOPICS,
  ...FRONTEND_TOPICS,
  ...BACKEND_TOPICS,
  ...MOBILE_TOPICS,
  ...AI_ML_TOPICS,
  ...SECURITY_TOPICS,
  ...DATA_ENGINEERING_TOPICS,
  ...IOS_TOPICS,
  ...ANDROID_TOPICS,
  ...MICROSERVICES_TOPICS,
  ...TESTING_TOPICS,
  ...CROSS_PLATFORM_TOPICS,
  // Fundamentals
  ...ALGORITHMS_TOPICS,
  ...OOP_TOPICS,
  ...FUNCTIONAL_PROGRAMMING_TOPICS,
  ...CONCURRENCY_TOPICS,
  ...DATABASES_FUNDAMENTALS_TOPICS,
  ...CLEAN_CODE_TOPICS,
  ...SOFTWARE_ENGINEERING_TOPICS,
  ...COMPUTER_NETWORKS_TOPICS,
  // Web Development
  ...WEB_PERFORMANCE_TOPICS,
  ...ACCESSIBILITY_TOPICS,
  ...GRAPHQL_TOPICS,
  ...FULLSTACK_TOPICS,
  ...PWA_TOPICS,
  ...TYPESCRIPT_TOPICS,
  ...CSS_ARCHITECTURE_TOPICS,
  ...REACT_ECOSYSTEM_TOPICS,
  ...REALTIME_WEB_TOPICS,
  // Mobile Development
  ...FLUTTER_TOPICS,
  ...MOBILE_PERFORMANCE_TOPICS,
  ...AR_VR_TOPICS,
  ...REACT_NATIVE_TOPICS,
  ...KOTLIN_MULTIPLATFORM_TOPICS,
  ...MOBILE_ARCHITECTURE_TOPICS,
  ...MOBILE_CI_CD_TOPICS,
  // Architecture
  ...DISTRIBUTED_SYSTEMS_TOPICS,
  ...EVENT_DRIVEN_TOPICS,
  ...CLOUD_ARCHITECTURE_TOPICS,
  ...DDD_TOPICS,
  ...API_DESIGN_TOPICS,
  ...DATABASE_DESIGN_TOPICS,
  ...MESSAGING_SYSTEMS_TOPICS,
  ...SERVERLESS_TOPICS,
  ...CACHING_STRATEGIES_TOPICS,
  // Data & AI
  ...NLP_TOPICS,
  ...COMPUTER_VISION_TOPICS,
  ...MLOPS_TOPICS,
  ...BIG_DATA_TOPICS,
  ...DEEP_LEARNING_TOPICS,
  ...GENERATIVE_AI_TOPICS,
  ...DATA_SCIENCE_TOPICS,
  ...DATA_VISUALIZATION_TOPICS,
  ...RECOMMENDER_SYSTEMS_TOPICS,
  // Infrastructure
  ...KUBERNETES_TOPICS,
  ...CLOUD_PLATFORMS_TOPICS,
  ...NETWORKING_TOPICS,
  ...OBSERVABILITY_TOPICS,
  ...SRE_TOPICS,
  ...TERRAFORM_TOPICS,
  ...DOCKER_TOPICS,
  ...LINUX_TOPICS,
  ...SERVICE_MESH_TOPICS,
  // Quality & Testing
  ...MANUAL_TESTING_TOPICS,
  ...AUTOMATION_TOPICS,
  ...API_TESTING_TOPICS,
  ...PERFORMANCE_TESTING_TOPICS,
  ...MOBILE_QA_TOPICS,
  ...TDD_TOPICS,
  ...CI_CD_TOPICS,
  ...SECURITY_TESTING_TOPICS,
  ...ACCESSIBILITY_TESTING_TOPICS,
  ...TEST_MANAGEMENT_TOPICS,
  ...DATABASE_TESTING_TOPICS,
  ...SCRUM_MASTER_TOPICS,
  ...PRODUCT_OWNER_TOPICS,
  ...AGILE_COACHING_TOPICS,
  ...KANBAN_TOPICS,
  ...LEAN_TOPICS,
  ...PROJECT_MANAGEMENT_TOPICS,
  // Product Management branch
  ...UX_RESEARCH_TOPICS,
  ...PRODUCT_ANALYTICS_TOPICS,
  ...GROWTH_TOPICS,
  // Agile & Process (expanded)
  ...SAFE_TOPICS,
  ...SPRINT_PLANNING_TOPICS,
  ...RETROSPECTIVES_TOPICS,
  ...AGILE_METRICS_TOPICS,
  ...RELEASE_MANAGEMENT_TOPICS,
  ...STAKEHOLDER_MANAGEMENT_TOPICS,
  // Product Management (expanded)
  ...PRODUCT_STRATEGY_TOPICS,
  ...PRODUCT_DISCOVERY_TOPICS,
  ...ROADMAPPING_TOPICS,
  ...USER_STORY_MAPPING_TOPICS,
  ...PRIORITIZATION_TOPICS,
  ...AB_TESTING_TOPICS,
  ...PRODUCT_LED_GROWTH_TOPICS,
  ...MARKET_RESEARCH_TOPICS,
  // UX & Design (expanded)
  ...USER_TESTING_TOPICS,
  ...INFORMATION_ARCHITECTURE_TOPICS,
  ...ACCESSIBILITY_DESIGN_TOPICS,
  ...MOTION_DESIGN_TOPICS,
  ...DESIGN_THINKING_TOPICS,
  ...CONTENT_STRATEGY_TOPICS,
];

export type LearnCategorySlug =
  | 'SYSTEM_DESIGN'
  | 'PROBLEM_SOLVING'
  | 'DATA_STRUCTURES'
  | 'DESIGN_PATTERNS'
  | 'DEVOPS'
  | 'FRONTEND'
  | 'BACKEND'
  | 'MOBILE'
  | 'AI_ML'
  | 'SECURITY'
  | 'DATA_ENGINEERING'
  | 'IOS'
  | 'ANDROID'
  | 'MICROSERVICES'
  | 'TESTING'
  | 'CROSS_PLATFORM'
  // Fundamentals branch
  | 'ALGORITHMS'
  | 'OOP'
  | 'FUNCTIONAL_PROGRAMMING'
  | 'CONCURRENCY'
  | 'DATABASES_FUNDAMENTALS'
  | 'CLEAN_CODE'
  | 'SOFTWARE_ENGINEERING'
  | 'COMPUTER_NETWORKS'
  // Web Development branch
  | 'WEB_PERFORMANCE'
  | 'ACCESSIBILITY'
  | 'GRAPHQL'
  | 'FULLSTACK'
  | 'PWA'
  | 'TYPESCRIPT'
  | 'CSS_ARCHITECTURE'
  | 'REACT_ECOSYSTEM'
  | 'REALTIME_WEB'
  // Mobile Development branch
  | 'FLUTTER'
  | 'MOBILE_PERFORMANCE'
  | 'AR_VR'
  | 'REACT_NATIVE'
  | 'KOTLIN_MULTIPLATFORM'
  | 'MOBILE_ARCHITECTURE'
  | 'MOBILE_CI_CD'
  // Architecture branch
  | 'DISTRIBUTED_SYSTEMS'
  | 'EVENT_DRIVEN'
  | 'CLOUD_ARCHITECTURE'
  | 'DDD'
  | 'API_DESIGN'
  | 'DATABASE_DESIGN'
  | 'MESSAGING_SYSTEMS'
  | 'SERVERLESS'
  | 'CACHING_STRATEGIES'
  // Data & AI branch
  | 'NLP'
  | 'COMPUTER_VISION'
  | 'MLOPS'
  | 'BIG_DATA'
  | 'DEEP_LEARNING'
  | 'GENERATIVE_AI'
  | 'DATA_SCIENCE'
  | 'DATA_VISUALIZATION'
  | 'RECOMMENDER_SYSTEMS'
  // Infrastructure branch
  | 'KUBERNETES'
  | 'CLOUD_PLATFORMS'
  | 'NETWORKING'
  | 'OBSERVABILITY'
  | 'SRE'
  | 'TERRAFORM'
  | 'DOCKER'
  | 'LINUX'
  | 'SERVICE_MESH'
  // Quality & Testing branch
  | 'MANUAL_TESTING'
  | 'AUTOMATION'
  | 'API_TESTING'
  | 'PERFORMANCE_TESTING'
  | 'MOBILE_QA'
  | 'TDD'
  | 'CI_CD'
  | 'SECURITY_TESTING'
  | 'ACCESSIBILITY_TESTING'
  | 'TEST_MANAGEMENT'
  | 'DATABASE_TESTING'
  // Agile & Process branch
  | 'SCRUM_MASTER'
  | 'PRODUCT_OWNER'
  | 'AGILE_COACHING'
  | 'KANBAN'
  | 'LEAN'
  | 'PROJECT_MANAGEMENT'
  // Product Management branch
  | 'UX_RESEARCH'
  | 'PRODUCT_ANALYTICS'
  | 'GROWTH'
  // UX & Design branch
  | 'UI_DESIGN'
  | 'INTERACTION_DESIGN'
  | 'UX_DESIGN'
  | 'DESIGN_SYSTEMS'
  // Agile & Process (expanded)
  | 'SAFE'
  | 'SPRINT_PLANNING'
  | 'RETROSPECTIVES'
  | 'AGILE_METRICS'
  | 'RELEASE_MANAGEMENT'
  | 'STAKEHOLDER_MANAGEMENT'
  // Product Management (expanded)
  | 'PRODUCT_STRATEGY'
  | 'PRODUCT_DISCOVERY'
  | 'ROADMAPPING'
  | 'USER_STORY_MAPPING'
  | 'PRIORITIZATION'
  | 'AB_TESTING'
  | 'PRODUCT_LED_GROWTH'
  | 'MARKET_RESEARCH'
  // UX & Design (expanded)
  | 'USER_TESTING'
  | 'INFORMATION_ARCHITECTURE'
  | 'ACCESSIBILITY_DESIGN'
  | 'MOTION_DESIGN'
  | 'DESIGN_THINKING'
  | 'CONTENT_STRATEGY';

const CATEGORY_TOPICS: Record<LearnCategorySlug, TopicConfig[]> = {
  SYSTEM_DESIGN: SYSTEM_DESIGN_TOPICS,
  PROBLEM_SOLVING: PROBLEM_SOLVING_TOPICS,
  DATA_STRUCTURES: DATA_STRUCTURES_TOPICS,
  DESIGN_PATTERNS: DESIGN_PATTERNS_TOPICS,
  DEVOPS: DEVOPS_TOPICS,
  FRONTEND: FRONTEND_TOPICS,
  BACKEND: BACKEND_TOPICS,
  MOBILE: MOBILE_TOPICS,
  AI_ML: AI_ML_TOPICS,
  SECURITY: SECURITY_TOPICS,
  DATA_ENGINEERING: DATA_ENGINEERING_TOPICS,
  IOS: IOS_TOPICS,
  ANDROID: ANDROID_TOPICS,
  MICROSERVICES: MICROSERVICES_TOPICS,
  TESTING: TESTING_TOPICS,
  CROSS_PLATFORM: CROSS_PLATFORM_TOPICS,
  // Fundamentals
  ALGORITHMS: ALGORITHMS_TOPICS,
  OOP: OOP_TOPICS,
  FUNCTIONAL_PROGRAMMING: FUNCTIONAL_PROGRAMMING_TOPICS,
  CONCURRENCY: CONCURRENCY_TOPICS,
  DATABASES_FUNDAMENTALS: DATABASES_FUNDAMENTALS_TOPICS,
  CLEAN_CODE: CLEAN_CODE_TOPICS,
  SOFTWARE_ENGINEERING: SOFTWARE_ENGINEERING_TOPICS,
  COMPUTER_NETWORKS: COMPUTER_NETWORKS_TOPICS,
  // Web Development
  WEB_PERFORMANCE: WEB_PERFORMANCE_TOPICS,
  ACCESSIBILITY: ACCESSIBILITY_TOPICS,
  GRAPHQL: GRAPHQL_TOPICS,
  FULLSTACK: FULLSTACK_TOPICS,
  PWA: PWA_TOPICS,
  TYPESCRIPT: TYPESCRIPT_TOPICS,
  CSS_ARCHITECTURE: CSS_ARCHITECTURE_TOPICS,
  REACT_ECOSYSTEM: REACT_ECOSYSTEM_TOPICS,
  REALTIME_WEB: REALTIME_WEB_TOPICS,
  // Mobile Development
  FLUTTER: FLUTTER_TOPICS,
  MOBILE_PERFORMANCE: MOBILE_PERFORMANCE_TOPICS,
  AR_VR: AR_VR_TOPICS,
  REACT_NATIVE: REACT_NATIVE_TOPICS,
  KOTLIN_MULTIPLATFORM: KOTLIN_MULTIPLATFORM_TOPICS,
  MOBILE_ARCHITECTURE: MOBILE_ARCHITECTURE_TOPICS,
  MOBILE_CI_CD: MOBILE_CI_CD_TOPICS,
  // Architecture
  DISTRIBUTED_SYSTEMS: DISTRIBUTED_SYSTEMS_TOPICS,
  EVENT_DRIVEN: EVENT_DRIVEN_TOPICS,
  CLOUD_ARCHITECTURE: CLOUD_ARCHITECTURE_TOPICS,
  DDD: DDD_TOPICS,
  API_DESIGN: API_DESIGN_TOPICS,
  DATABASE_DESIGN: DATABASE_DESIGN_TOPICS,
  MESSAGING_SYSTEMS: MESSAGING_SYSTEMS_TOPICS,
  SERVERLESS: SERVERLESS_TOPICS,
  CACHING_STRATEGIES: CACHING_STRATEGIES_TOPICS,
  // Data & AI
  NLP: NLP_TOPICS,
  COMPUTER_VISION: COMPUTER_VISION_TOPICS,
  MLOPS: MLOPS_TOPICS,
  BIG_DATA: BIG_DATA_TOPICS,
  DEEP_LEARNING: DEEP_LEARNING_TOPICS,
  GENERATIVE_AI: GENERATIVE_AI_TOPICS,
  DATA_SCIENCE: DATA_SCIENCE_TOPICS,
  DATA_VISUALIZATION: DATA_VISUALIZATION_TOPICS,
  RECOMMENDER_SYSTEMS: RECOMMENDER_SYSTEMS_TOPICS,
  // Infrastructure
  KUBERNETES: KUBERNETES_TOPICS,
  CLOUD_PLATFORMS: CLOUD_PLATFORMS_TOPICS,
  NETWORKING: NETWORKING_TOPICS,
  OBSERVABILITY: OBSERVABILITY_TOPICS,
  SRE: SRE_TOPICS,
  TERRAFORM: TERRAFORM_TOPICS,
  DOCKER: DOCKER_TOPICS,
  LINUX: LINUX_TOPICS,
  SERVICE_MESH: SERVICE_MESH_TOPICS,
  // Quality & Testing
  MANUAL_TESTING: MANUAL_TESTING_TOPICS,
  AUTOMATION: AUTOMATION_TOPICS,
  API_TESTING: API_TESTING_TOPICS,
  PERFORMANCE_TESTING: PERFORMANCE_TESTING_TOPICS,
  MOBILE_QA: MOBILE_QA_TOPICS,
  TDD: TDD_TOPICS,
  CI_CD: CI_CD_TOPICS,
  SECURITY_TESTING: SECURITY_TESTING_TOPICS,
  ACCESSIBILITY_TESTING: ACCESSIBILITY_TESTING_TOPICS,
  TEST_MANAGEMENT: TEST_MANAGEMENT_TOPICS,
  DATABASE_TESTING: DATABASE_TESTING_TOPICS,
  // Agile & Process
  SCRUM_MASTER: SCRUM_MASTER_TOPICS,
  PRODUCT_OWNER: PRODUCT_OWNER_TOPICS,
  AGILE_COACHING: AGILE_COACHING_TOPICS,
  KANBAN: KANBAN_TOPICS,
  LEAN: LEAN_TOPICS,
  PROJECT_MANAGEMENT: PROJECT_MANAGEMENT_TOPICS,
  // Product Management
  UX_RESEARCH: UX_RESEARCH_TOPICS,
  PRODUCT_ANALYTICS: PRODUCT_ANALYTICS_TOPICS,
  GROWTH: GROWTH_TOPICS,
  // UX & Design
  UI_DESIGN: UI_DESIGN_TOPICS,
  INTERACTION_DESIGN: INTERACTION_DESIGN_TOPICS,
  UX_DESIGN: UX_DESIGN_TOPICS,
  DESIGN_SYSTEMS: DESIGN_SYSTEMS_TOPICS,
  // Agile & Process (expanded)
  SAFE: SAFE_TOPICS,
  SPRINT_PLANNING: SPRINT_PLANNING_TOPICS,
  RETROSPECTIVES: RETROSPECTIVES_TOPICS,
  AGILE_METRICS: AGILE_METRICS_TOPICS,
  RELEASE_MANAGEMENT: RELEASE_MANAGEMENT_TOPICS,
  STAKEHOLDER_MANAGEMENT: STAKEHOLDER_MANAGEMENT_TOPICS,
  // Product Management (expanded)
  PRODUCT_STRATEGY: PRODUCT_STRATEGY_TOPICS,
  PRODUCT_DISCOVERY: PRODUCT_DISCOVERY_TOPICS,
  ROADMAPPING: ROADMAPPING_TOPICS,
  USER_STORY_MAPPING: USER_STORY_MAPPING_TOPICS,
  PRIORITIZATION: PRIORITIZATION_TOPICS,
  AB_TESTING: AB_TESTING_TOPICS,
  PRODUCT_LED_GROWTH: PRODUCT_LED_GROWTH_TOPICS,
  MARKET_RESEARCH: MARKET_RESEARCH_TOPICS,
  // UX & Design (expanded)
  USER_TESTING: USER_TESTING_TOPICS,
  INFORMATION_ARCHITECTURE: INFORMATION_ARCHITECTURE_TOPICS,
  ACCESSIBILITY_DESIGN: ACCESSIBILITY_DESIGN_TOPICS,
  MOTION_DESIGN: MOTION_DESIGN_TOPICS,
  DESIGN_THINKING: DESIGN_THINKING_TOPICS,
  CONTENT_STRATEGY: CONTENT_STRATEGY_TOPICS,
};

/** All learn category slugs — used for analytics, leaderboard, etc. */
export const LEARN_CATEGORY_SLUGS: LearnCategorySlug[] = Object.keys(
  CATEGORY_TOPICS,
) as LearnCategorySlug[];

export function getTopicsByCategory(
  category: LearnCategorySlug,
): TopicConfig[] {
  return CATEGORY_TOPICS[category] ?? SYSTEM_DESIGN_TOPICS;
}

export function getTopicBySlug(slug: string): TopicConfig | undefined {
  return ALL_TOPICS.find((t) => t.slug === slug);
}

export function getTopicsByLevel(
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED',
): TopicConfig[] {
  return ALL_TOPICS.filter((t) => t.level === level);
}

export function getCategoryForSlug(
  slug: string,
): LearnCategorySlug | undefined {
  for (const [cat, topics] of Object.entries(CATEGORY_TOPICS)) {
    if (topics.some((t) => t.slug === slug)) return cat as LearnCategorySlug;
  }
  return undefined;
}
