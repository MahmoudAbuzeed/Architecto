import { type LearnCategorySlug, getCategoryForSlug } from './topics.config';

/**
 * The Learn → Design bridge.
 *
 * A curated catalogue of system-design practice challenges, each tied to the
 * Learn topics whose concepts it exercises. When a learner finishes a topic we
 * surface the matching challenge so they can immediately *build* what they just
 * learned (the product's "learn it, then build it" loop).
 *
 * This is intentionally a static config (mirroring `topics.config.ts`) rather
 * than a Prisma model: challenges are curated engineering content, ship without
 * a migration, and can reference the canonical `LearnCategorySlug` taxonomy.
 */
export interface DesignChallenge {
  /** Stable slug, e.g. 'microservices-ecommerce'. */
  id: string;
  /** Used as the Design session title. */
  title: string;
  /**
   * Seed text used as the Design session's first USER message. Constraints
   * (scale / budget / region) are front-loaded so the discovery questionnaire
   * becomes a quick confirmation instead of a blank interview.
   */
  prompt: string;
  /** Primary Learn category this challenge belongs to. */
  category: LearnCategorySlug;
  /** Reuses DesignSession.difficultyTier values. */
  difficultyTier: 'learn' | 'challenge' | 'expert';
  /** Topic slugs that recommend / "unlock" this challenge. */
  relatedTopicSlugs: string[];
  /**
   * The concrete requirements a strong answer must address. Turns the
   * open-ended challenge into deliberate practice: these are surfaced to the
   * learner ("you'll be evaluated on…") and appended to the seed prompt so the
   * AI architect explicitly covers each one.
   */
  rubric: string[];
  /**
   * A canonical "how the best do it" solution the learner can compare their
   * design against after building. Shown alongside the score.
   */
  referenceArchitecture: ReferenceArchitecture;
}

export interface ReferenceArchitecture {
  /** One or two sentences on the canonical approach. */
  summary: string;
  /** The key choices a strong solution makes. */
  keyDecisions: string[];
  /** Common mistakes that separate weak designs from strong ones. */
  pitfalls: string[];
}

export const DESIGN_CHALLENGES: DesignChallenge[] = [
  {
    id: 'scalable-url-shortener',
    title: 'Design a scalable URL shortener',
    prompt:
      "Design a URL shortener like Bitly. Constraints: 500M new links/month, " +
      '10:1 read-to-write ratio, redirects must resolve in under 50ms p99 ' +
      'globally, links never expire, budget is startup-tier (~$2k/mo). Cover ' +
      'the data model, how short codes are generated without collisions, ' +
      'caching and CDN strategy for redirects, and how you scale reads.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'learn',
    relatedTopicSlugs: [
      'scalability-basics',
      'load-balancing',
      'caching-fundamentals',
      'cdn-content-delivery',
      'database-indexing',
    ],
    rubric: [
      'A collision-free short-code generation strategy (counter/base62, hashing, or key-range allocation)',
      'A data model with the right index for sub-50ms lookups',
      'A caching + CDN layer for the read-heavy redirect path',
      'A read-scaling plan (replicas / cache hit ratio) that fits the 10:1 ratio',
      'A rough cost check against the ~$2k/mo budget',
    ],
    referenceArchitecture: {
      summary:
        'A stateless redirect service fronted by a CDN, short codes from a base62-encoded distributed counter, and an aggressively cached key-value lookup.',
      keyDecisions: [
        'Generate codes from a monotonic counter (e.g. range-allocated per node) encoded in base62 — no collision checks needed',
        'Store code → URL in a key-value store (or single indexed table) optimized for point lookups',
        'Serve hot redirects from CDN edge + an in-memory cache (Redis) so the DB handles a small fraction of reads',
        'Scale reads with replicas and a high cache hit ratio; writes are tiny by comparison',
      ],
      pitfalls: [
        'Hashing the URL and checking for collisions on every write (adds a read + retry loop)',
        'Putting the redirect lookup behind a relational join or unindexed scan',
        'Ignoring cache invalidation/TTL for the rare URL update or deletion',
      ],
    },
  },
  {
    id: 'news-feed-system',
    title: 'Design a social news feed',
    prompt:
      'Design the backend for a social news feed like Instagram/Twitter. ' +
      'Constraints: 50M daily active users, average user follows 500 accounts, ' +
      'feed must load in under 200ms, support both celebrities (millions of ' +
      'followers) and regular users. Cover fan-out on write vs read, the data ' +
      'model, caching, and how you handle the celebrity hot-key problem.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'cap-theorem',
      'database-sharding-replication',
      'caching-fundamentals',
      'consistent-hashing',
      'search-systems',
    ],
    rubric: [
      'A reasoned choice of fan-out-on-write vs fan-out-on-read (or a hybrid)',
      'An explicit strategy for the celebrity hot-key / fan-out problem',
      'A feed cache that meets the 200ms load target',
      'A sharding/partitioning scheme for the timeline and post stores',
      'The consistency tradeoffs accepted to hit the latency target',
    ],
    referenceArchitecture: {
      summary:
        'A hybrid fan-out: precompute (fan-out-on-write) feeds for regular users, but fan-out-on-read for celebrities, merged at request time from a feed cache.',
      keyDecisions: [
        'Fan-out-on-write into per-user timeline caches for the common case (cheap reads)',
        'Fan-out-on-read for high-follower accounts to avoid millions of writes per post',
        'Merge precomputed timeline + recent celebrity posts at read time, served from Redis',
        'Shard timelines by user id; store posts separately with their own partitioning',
      ],
      pitfalls: [
        'Pure fan-out-on-write — a celebrity post triggers millions of timeline writes',
        'Pure fan-out-on-read — every feed load fans out across hundreds of followees',
        'A single hot partition for a viral account with no special-casing',
      ],
    },
  },
  {
    id: 'rate-limited-public-api',
    title: 'Design a rate-limited public API platform',
    prompt:
      'Design a public API platform (think Stripe-style) that must enforce ' +
      'per-customer rate limits. Constraints: 100k requests/sec at peak, ' +
      'tiered limits per plan, limits enforced consistently across many API ' +
      'gateway instances, graceful backpressure rather than hard failures. ' +
      'Cover the rate-limiting algorithm, where state lives, and multi-region ' +
      'consistency of counters.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'rate-limiting-backpressure',
      'api-gateway-patterns',
      'load-balancing',
      'multi-region-architecture',
    ],
    rubric: [
      'A specific rate-limiting algorithm (token bucket / sliding window) with justification',
      'Where counter state lives so limits are consistent across gateway instances',
      'A graceful backpressure response (429 + Retry-After, queueing) rather than hard failure',
      'How per-plan tiered limits are configured and looked up cheaply',
      'The multi-region counter consistency tradeoff (local vs global counts)',
    ],
    referenceArchitecture: {
      summary:
        'Token-bucket limiting enforced at the gateway with counters in a shared low-latency store, plan limits cached locally, and per-region buckets reconciled asynchronously.',
      keyDecisions: [
        'Token bucket (or sliding-window-counter) for smooth limiting with burst allowance',
        'Counter state in a fast shared store (Redis) so all gateway instances agree',
        'Cache per-plan limit config at the edge; refresh on change rather than per request',
        'Per-region local buckets for latency, accepting slight global over-admission',
      ],
      pitfalls: [
        'Per-instance in-memory counters that let total throughput exceed the limit',
        'A synchronous global counter on the hot path adding cross-region latency',
        'Returning hard 500s instead of 429 + Retry-After backpressure',
      ],
    },
  },
  {
    id: 'microservices-ecommerce',
    title: 'Design a microservices e-commerce backend',
    prompt:
      'Design a microservices-based e-commerce backend (catalog, cart, orders, ' +
      'payments, inventory). Constraints: 5M users, flash-sale traffic spikes ' +
      'of 20x, orders must never be lost or double-charged, cloud-native on ' +
      'AWS, ~$8k/mo budget. Cover service boundaries, synchronous vs async ' +
      'communication, the API gateway, and how you keep inventory consistent ' +
      'under contention.',
    category: 'MICROSERVICES',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'ms-what-are-microservices',
      'ms-service-boundaries',
      'ms-api-gateway-intro',
      'ms-async-messaging',
      'monolith-vs-microservices',
    ],
    rubric: [
      'Sensible service boundaries (catalog, cart, orders, payments, inventory)',
      'A clear sync-vs-async decision per inter-service interaction',
      'Idempotency/exactly-once handling so orders are never lost or double-charged',
      'Inventory consistency under flash-sale contention (reservations / optimistic locking)',
      'A plan to absorb the 20x spike (autoscaling, queues, caching) within budget',
    ],
    referenceArchitecture: {
      summary:
        'Bounded-context services (catalog, cart, orders, payments, inventory) with sync reads, async order/payment workflow over a queue, and idempotent, reservation-based inventory.',
      keyDecisions: [
        'Service boundaries follow business capabilities, each owning its data',
        'Synchronous for user-facing reads; async (queue/events) for order → payment → fulfillment',
        'Idempotency keys + an outbox so orders are never lost or double-charged',
        'Inventory reservations with optimistic locking to stay consistent under flash-sale contention',
      ],
      pitfalls: [
        'A shared database across services (distributed monolith)',
        'Synchronous chained calls through payment that fail under spike load',
        'Decrementing stock without reservations, causing oversells',
      ],
    },
  },
  {
    id: 'event-driven-ride-hailing',
    title: 'Design an event-driven ride-hailing platform',
    prompt:
      'Design the backend for a ride-hailing app like Uber using an ' +
      'event-driven architecture. Constraints: 1M concurrent riders, ' +
      'real-time driver matching within 5km, surge pricing, trips must be ' +
      'auditable end-to-end. Cover the event flow, event sourcing vs CRUD for ' +
      'trip state, sagas for the booking-to-payment workflow, and eventual ' +
      'consistency tradeoffs.',
    category: 'EVENT_DRIVEN',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'eda-fundamentals',
      'eda-event-sourcing',
      'eda-sagas',
      'event-driven-architecture',
      'message-queues',
    ],
    rubric: [
      'A coherent event flow from ride request to completion',
      'A justified choice of event sourcing vs CRUD for trip state',
      'A saga (with compensations) for the booking-to-payment workflow',
      'A geo-matching approach that finds drivers within 5km in real time',
      'The eventual-consistency tradeoffs and how auditability is preserved',
    ],
    referenceArchitecture: {
      summary:
        'Trip state as an event-sourced aggregate, geospatially-indexed driver matching, and a saga coordinating booking → payment with compensations — all over a durable event bus.',
      keyDecisions: [
        'Event sourcing for trip lifecycle: the event log is the audit trail by construction',
        'Geo-indexed driver locations (geohash / quadtree) for sub-second 5km matching',
        'A saga with compensating actions for booking → authorize → charge → settle',
        'A durable log (Kafka) as the backbone so consumers can replay and scale independently',
      ],
      pitfalls: [
        'CRUD trip rows that lose history and make auditing impossible',
        'A distributed transaction across matching/payment instead of a saga',
        'Synchronous matching that scans all drivers rather than a geo index',
      ],
    },
  },
  {
    id: 'cqrs-order-management',
    title: 'Design a CQRS order-management system',
    prompt:
      'Design an order-management system using CQRS and event sourcing. ' +
      'Constraints: high write throughput from order intake, complex read ' +
      'queries for analytics and customer support dashboards, full audit ' +
      'history required, eventual consistency acceptable for reads. Cover the ' +
      'command/query split, the read-model projections, the event store, and ' +
      'how you rebuild projections.',
    category: 'EVENT_DRIVEN',
    difficultyTier: 'expert',
    relatedTopicSlugs: ['eda-cqrs', 'eda-event-sourcing', 'eda-outbox-pattern'],
    rubric: [
      'A clean command/query separation with distinct write and read models',
      'An event store design that provides the required full audit history',
      'Read-model projections that serve the analytics + support queries',
      'A projection rebuild/replay strategy from the event log',
      'How writes reach read models reliably (e.g. outbox) and the consistency window',
    ],
    referenceArchitecture: {
      summary:
        'Commands append to an event store (the write model); projectors consume the log to build denormalized read models for each query shape, rebuildable by replay.',
      keyDecisions: [
        'Separate write model (event-sourced aggregates) from read models (query-optimized projections)',
        'The event store is the source of truth and the full audit history',
        'One projection per query shape (support dashboard, analytics) updated from the event stream',
        'Outbox/transactional publish so events reliably reach projectors; reads are eventually consistent',
      ],
      pitfalls: [
        'Querying the event store directly for complex reads',
        'A single shared read model forced to serve every query',
        'No replay/rebuild path, so a projection bug becomes permanent',
      ],
    },
  },
  {
    id: 'distributed-cache-layer',
    title: 'Design a distributed caching layer',
    prompt:
      'Design a distributed caching layer for a read-heavy product catalog. ' +
      'Constraints: 200k reads/sec, 5GB hot dataset, must survive node ' +
      'failures without a thundering herd, cache must stay coherent with the ' +
      'source database. Cover the caching pattern (cache-aside vs ' +
      'write-through), invalidation strategy, sharding/replication of the ' +
      'cache, and how you avoid stampedes on cold keys.',
    category: 'CACHING_STRATEGIES',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'cache-fundamentals',
      'cache-patterns',
      'cache-invalidation',
      'cache-distributed',
      'cache-redis-basics',
    ],
    rubric: [
      'A justified caching pattern (cache-aside vs write-through/-behind)',
      'A concrete invalidation strategy that keeps the cache coherent with the DB',
      'Sharding + replication so the 5GB hot set survives node failure',
      'Stampede/thundering-herd protection (locking, request coalescing, jittered TTLs)',
      'A capacity check that the design sustains 200k reads/sec',
    ],
    referenceArchitecture: {
      summary:
        'Cache-aside over a sharded, replicated Redis cluster with consistent hashing, short jittered TTLs plus explicit invalidation, and request coalescing to prevent stampedes.',
      keyDecisions: [
        'Cache-aside as the default pattern; write-through only for hot, must-be-fresh keys',
        'Consistent hashing across shards with replicas so a node loss is survivable',
        'Invalidate on write and use jittered TTLs to avoid synchronized expiry',
        'Single-flight / request coalescing + locks so one miss does not stampede the DB',
      ],
      pitfalls: [
        'A single cache node holding the whole 5GB hot set (no replication)',
        'Uniform TTLs causing mass simultaneous expiry and a thundering herd',
        'No coalescing, so a cold popular key sends thousands of identical DB queries',
      ],
    },
  },
  {
    id: 'secure-auth-platform',
    title: 'Design a secure authentication platform',
    prompt:
      'Design an authentication and authorization platform for a B2B SaaS. ' +
      'Constraints: multi-tenant, SSO (OAuth2/OIDC + SAML), MFA, must defend ' +
      'against the OWASP Top 10, secrets rotated automatically, SOC2 in scope. ' +
      'Cover the token strategy (access/refresh, rotation), tenant isolation, ' +
      'TLS/transport security, and how you store and rotate secrets.',
    category: 'SECURITY',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'sec-owasp-top-10',
      'sec-authentication-best-practices',
      'sec-https-tls',
      'sec-secrets-management-basics',
      'authentication-authorization',
    ],
    rubric: [
      'A token strategy with short-lived access + rotating refresh tokens',
      'Multi-tenant isolation for identities and authorization data',
      'SSO via OAuth2/OIDC and SAML, plus an MFA flow',
      'Explicit defenses for the relevant OWASP Top 10 risks',
      'Automated secret storage + rotation (vault/KMS) and TLS everywhere',
    ],
    referenceArchitecture: {
      summary:
        'A central identity provider issuing short-lived JWT access + rotating refresh tokens, per-tenant isolation, OIDC/SAML federation, MFA, and secrets in a vault with auto-rotation.',
      keyDecisions: [
        'Short-lived access tokens + rotating, revocable refresh tokens',
        'Tenant isolation enforced in token claims and at the data layer',
        'Standards-based federation: OIDC/OAuth2 and SAML, with pluggable MFA',
        'Secrets in a vault/KMS with automatic rotation; TLS (ideally mTLS) everywhere',
      ],
      pitfalls: [
        'Long-lived, non-revocable tokens with no rotation',
        'Tenant data separation enforced only in application code paths',
        'Secrets in env vars or config files instead of a managed vault',
      ],
    },
  },
  {
    id: 'realtime-chat-system',
    title: 'Design a real-time chat system',
    prompt:
      'Design a real-time chat system like WhatsApp. Constraints: 10M ' +
      'concurrent connections, end-to-end encryption, delivery + read ' +
      'receipts, message history synced across devices, sub-second delivery. ' +
      'Cover the connection layer (WebSockets and how you scale them), the ' +
      'message storage model, presence, and ordering/consistency guarantees.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'real-time-systems',
      'message-queues',
      'database-sharding-replication',
      'load-balancing',
    ],
    rubric: [
      'A connection layer that scales to 10M concurrent WebSocket connections',
      'A message storage model with multi-device history sync',
      'Delivery + read receipts with clear ordering/consistency guarantees',
      'A presence mechanism that scales without overwhelming the system',
      'Where end-to-end encryption sits and what the server can/cannot see',
    ],
    referenceArchitecture: {
      summary:
        'A horizontally-scaled WebSocket gateway tier with a connection registry, messages persisted per-conversation and fanned out via a pub/sub bus, with E2E encryption client-side.',
      keyDecisions: [
        'Stateless WS gateways behind a load balancer; a registry maps user → connected node',
        'Persist messages per conversation (sharded) for multi-device history sync',
        'Route delivery via pub/sub so any gateway can reach any recipient',
        'Encrypt end-to-end on the client; the server stores only ciphertext and routes',
      ],
      pitfalls: [
        'Sticky single-node connection state that cannot scale or fail over',
        'Relying on client clocks for ordering instead of server sequence numbers',
        'Terminating "E2E" encryption at the server, which then sees plaintext',
      ],
    },
  },
  {
    id: 'api-platform-design',
    title: 'Design a public developer API platform',
    prompt:
      'Design a public developer API platform (REST plus gRPC for internal ' +
      'consumers and a GraphQL gateway for web clients). Constraints: 50k ' +
      'third-party developers, versioning must never break existing ' +
      'integrations, p99 latency under 150ms, self-serve API keys. Cover ' +
      'resource modeling, versioning strategy, the protocol choices per ' +
      'consumer type, and how the gateway composes them.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'learn',
    relatedTopicSlugs: [
      'rest-api-design',
      'graphql-grpc-protocols',
      'api-gateway-patterns',
      'authentication-authorization',
    ],
    rubric: [
      'Clean REST resource modeling with predictable, consistent conventions',
      'A versioning strategy that never breaks existing integrations',
      'A justified protocol split: REST vs gRPC vs GraphQL per consumer type',
      'A gateway design that composes the protocols without duplicating logic',
      'Self-serve API key issuance with sane auth and scoping',
    ],
    referenceArchitecture: {
      summary:
        'A resource-oriented REST core with additive-only versioning, gRPC for internal high-throughput calls, and a GraphQL gateway that composes REST resources for web clients.',
      keyDecisions: [
        'REST as the canonical public contract; additive changes only, version in the URL or header with long deprecation windows',
        'gRPC reserved for internal service-to-service calls where latency and typed contracts pay off',
        'GraphQL as a composition layer at the gateway, not a replacement for the REST core',
        'Scoped, self-serve API keys with per-key rate limits and audit trails',
      ],
      pitfalls: [
        'Exposing gRPC or GraphQL as the only public contract and breaking simple integrations',
        'Breaking-change versioning (v1 → v2 rewrites) that strands existing developers',
        'Gateway logic that duplicates business rules already enforced by the services',
      ],
    },
  },
  {
    id: 'edge-proxy-layer',
    title: 'Design the edge layer for a multi-product company',
    prompt:
      'Design the shared edge layer (reverse proxies, load balancing, TLS ' +
      'termination, routing) for a company running 12 products on shared ' +
      'infrastructure. Constraints: 80k requests/sec aggregate, per-product ' +
      'routing and rate limits, zero-downtime config changes, TLS everywhere. ' +
      'Cover the proxy topology, load-balancing strategy per tier, how ' +
      'routing config is managed safely, and DDoS basics.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'learn',
    relatedTopicSlugs: [
      'proxies-reverse-proxies',
      'load-balancing',
      'rate-limiting-backpressure',
      'cdn-content-delivery',
    ],
    rubric: [
      'A clear proxy topology (edge LB → reverse proxy → product backends)',
      'A justified load-balancing algorithm per tier (L4 vs L7, strategy choice)',
      'Per-product routing + rate limits isolated from each other',
      'Zero-downtime config rollout (validation, staged apply, instant rollback)',
      'TLS termination placement and a basic DDoS absorption story',
    ],
    referenceArchitecture: {
      summary:
        'Anycast L4 load balancers feeding a stateless L7 reverse-proxy fleet with declarative, versioned routing config rolled out in stages, TLS terminated at the edge, and CDN absorbing static + attack traffic.',
      keyDecisions: [
        'L4 (connection-level) balancing at the very edge; L7 (request-level) routing in the proxy fleet',
        'Declarative routing config in version control, validated and canaried before fleet-wide apply',
        'Per-product virtual hosts with isolated rate-limit buckets so one product cannot starve another',
        'TLS terminated at the edge with automated cert rotation; re-encrypted to backends where required',
      ],
      pitfalls: [
        'Hand-edited proxy config on live nodes — one typo takes down all 12 products',
        'A single shared rate-limit pool letting one product exhaust everyone’s capacity',
        'Terminating TLS deep in the stack, leaving the edge blind to attacks',
      ],
    },
  },
  {
    id: 'session-multilevel-cache',
    title: 'Design a session store and multi-level cache',
    prompt:
      'Design the session storage and caching architecture for a web platform ' +
      'with 2M daily active users. Constraints: sessions must survive a cache ' +
      'node restart, p99 session lookup under 5ms, cache layers must not serve ' +
      'stale auth state, warm-up after deploys must not stampede the database. ' +
      'Cover the session storage choice, the multi-level cache hierarchy ' +
      '(in-process + distributed), invalidation, and cache warming.',
    category: 'CACHING_STRATEGIES',
    difficultyTier: 'learn',
    relatedTopicSlugs: [
      'cache-session',
      'cache-multilevel',
      'cache-warming',
      'cache-anti-patterns',
    ],
    rubric: [
      'A session store that survives node restarts (durability vs pure in-memory)',
      'A coherent L1 (in-process) + L2 (distributed) hierarchy with clear TTLs',
      'Invalidation that never serves stale auth/session state',
      'A warm-up strategy after deploys that avoids a database stampede',
      'Named anti-patterns avoided (cache-as-database, unbounded keys, etc.)',
    ],
    referenceArchitecture: {
      summary:
        'Sessions in a replicated Redis cluster (AOF persistence) fronted by a small short-TTL in-process L1, with explicit invalidation on auth changes and gradual, jittered warm-up after deploys.',
      keyDecisions: [
        'Redis with persistence + replicas as the session source of truth — restartable without logging everyone out',
        'A tiny in-process L1 with very short TTL (seconds) for hot-session reads; L2 Redis holds the real state',
        'Auth-changing events (logout, password change) explicitly purge both layers, not TTL-waited',
        'Post-deploy warm-up reads trickle in with jitter/coalescing rather than bulk-loading',
      ],
      pitfalls: [
        'Pure in-memory sessions that log out every user on deploy or crash',
        'Long L1 TTLs serving stale auth state after a logout or permission change',
        'Synchronized cold caches after deploy stampeding the database at once',
      ],
    },
  },
  {
    id: 'cicd-deploy-platform',
    title: 'Design a CI/CD and deployment platform',
    prompt:
      'Design the CI/CD and deployment platform for an organization running ' +
      '200 containerized services. Constraints: every merge deploys to ' +
      'production the same day, canary + instant rollback required, builds ' +
      'must be reproducible, platform must survive 400 deploys/day. Cover the ' +
      'pipeline architecture, artifact management, progressive delivery ' +
      '(canary/blue-green), and rollback mechanics.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'containers-orchestration',
      'cicd-deployment-strategies',
    ],
    rubric: [
      'A pipeline architecture that scales to 400 deploys/day without queueing collapse',
      'Reproducible, immutable build artifacts with provenance',
      'A progressive delivery strategy (canary or blue-green) with automated health gates',
      'Rollback that is instant and state-safe (including config and migrations)',
      'A sane developer experience: one merge → one same-day production deploy',
    ],
    referenceArchitecture: {
      summary:
        'Immutable container images built once and promoted across environments, deployed by an orchestrator-driven canary with automated metric gates and instant rollback to the previous image.',
      keyDecisions: [
        'Build once, promote everywhere: the exact image tested in staging ships to production',
        'Canary rollout with automated gates on error rate/latency before fleet-wide promotion',
        'Rollback = repoint to the previous immutable image, never a rebuild',
        'Database migrations decoupled from deploys (expand-migrate-contract) so rollbacks stay safe',
      ],
      pitfalls: [
        'Rebuilding artifacts per environment — what you tested is not what you shipped',
        'All-at-once deploys with no health gates, turning every bad merge into an outage',
        'Coupling schema migrations to the deploy, making rollback destructive',
      ],
    },
  },
  {
    id: 'serverless-media-pipeline',
    title: 'Design a serverless media processing pipeline',
    prompt:
      'Design a serverless pipeline that processes user-uploaded images and ' +
      'short videos (thumbnails, transcodes, moderation). Constraints: bursty ' +
      'load from 0 to 5k uploads/min, p95 processing under 60s, cost must ' +
      'scale to zero when idle, poison files must not jam the pipeline. Cover ' +
      'the event flow, function decomposition, queue/buffer design, retries ' +
      'and dead-lettering, and the cost model.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'learn',
    relatedTopicSlugs: [
      'serverless-faas',
      'message-queues',
      'cost-optimization-finops',
      'cdn-content-delivery',
    ],
    rubric: [
      'An event-driven flow from upload to processed asset with clear stages',
      'Sensible function decomposition (per concern, not one mega-function)',
      'Queues/buffers that absorb the 0→5k/min burst without loss',
      'Retry + dead-letter handling so poison files never jam the pipeline',
      'A cost model showing scale-to-zero when idle',
    ],
    referenceArchitecture: {
      summary:
        'Object-storage upload events fan out through a queue to single-purpose functions (thumbnail, transcode, moderate), with per-stage retries, a dead-letter queue for poison files, and results served via CDN.',
      keyDecisions: [
        'Storage-event → queue → function per stage; each function does one thing and is independently retryable',
        'A buffer queue between upload and processing absorbs bursts and smooths concurrency limits',
        'Bounded retries with exponential backoff, then dead-letter + alert — poison files exit the main path',
        'Processed assets go straight to object storage + CDN; functions stay stateless',
      ],
      pitfalls: [
        'One monolithic function doing thumbnail + transcode + moderation — slowest stage blocks all',
        'Infinite retries on malformed files, silently burning money and blocking the queue',
        'Synchronous processing in the upload request path instead of event-driven handoff',
      ],
    },
  },
  {
    id: 'payments-ledger-system',
    title: 'Design a double-entry payments ledger',
    prompt:
      'Design the ledger at the core of a payments company. Constraints: ' +
      'every money movement is a double-entry transaction, balances must ' +
      'never go negative or be double-spent under concurrency, full audit ' +
      'history forever, 2k transactions/sec peak. Cover the data model, ' +
      'concurrency control, idempotency, and how you reconcile with external ' +
      'processors.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'distributed-transactions',
      'sql-vs-nosql',
      'database-indexing',
      'distributed-consensus',
    ],
    rubric: [
      'An append-only double-entry data model (debits = credits, always)',
      'Concurrency control that prevents negative balances and double-spends',
      'End-to-end idempotency so retried requests never double-post',
      'An immutable audit trail that supports point-in-time balance reconstruction',
      'A reconciliation process against external processors with mismatch handling',
    ],
    referenceArchitecture: {
      summary:
        'An append-only double-entry ledger in a strongly-consistent SQL store, balances enforced via serializable transactions or per-account version checks, idempotency keys on every posting, and daily reconciliation jobs.',
      keyDecisions: [
        'Entries are immutable and append-only; corrections are new reversing entries, never updates',
        'Strong consistency (serializable isolation or optimistic per-account versioning) on the posting path',
        'Idempotency keys stored with the posting so client retries return the original result',
        'Balances derivable from the entry log; cached balances are an optimization, never the truth',
      ],
      pitfalls: [
        'Mutable balance columns updated in place — race conditions and no audit trail',
        'Eventual consistency on the money path, allowing double-spends during partitions',
        'Trusting cached balances as truth instead of deriving from the ledger',
      ],
    },
  },
  {
    id: 'microservices-observability',
    title: 'Design the observability platform for 40 microservices',
    prompt:
      'Design the observability layer for an organization running 40 ' +
      'microservices. Constraints: a single request crosses up to 12 ' +
      'services, on-call must find root cause in under 10 minutes, SLOs with ' +
      'error budgets per service, telemetry cost must stay under 5% of infra ' +
      'spend. Cover distributed tracing, log aggregation and correlation, ' +
      'health checks, and the SLO/error-budget model.',
    category: 'MICROSERVICES',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'ms-distributed-tracing',
      'ms-logging-microservices',
      'ms-health-checks-readiness',
      'ms-slo-error-budgets',
      'ms-service-mesh',
    ],
    rubric: [
      'End-to-end distributed tracing with context propagated across all 12 hops',
      'Structured, correlated logs (trace ID joins logs ↔ traces ↔ metrics)',
      'Liveness vs readiness health checks used correctly by the orchestrator',
      'Per-service SLOs with error budgets that gate releases',
      'A telemetry sampling/retention strategy that holds the 5% cost ceiling',
    ],
    referenceArchitecture: {
      summary:
        'OpenTelemetry instrumentation propagating trace context through every service, structured logs keyed by trace ID, tail-based sampling to control cost, and per-service SLO dashboards with error-budget release gates.',
      keyDecisions: [
        'One instrumentation standard (OpenTelemetry) and one trace-context header everywhere — no partial adoption',
        'Logs structured and keyed by trace ID so a single ID walks logs, traces, and metrics',
        'Tail-based sampling: keep all error/slow traces, sample the boring ones — quality over volume',
        'Error budgets enforced in CI/CD: a service over budget freezes its own releases, not everyone’s',
      ],
      pitfalls: [
        'Half the services propagating trace context — every investigation dead-ends at the gap',
        'Liveness checks that hit dependencies, turning one slow database into a restart storm',
        'Retaining 100% of telemetry, then deleting all of it when the bill arrives',
      ],
    },
  },
  {
    id: 'zero-downtime-platform',
    title: 'Design a zero-downtime deployment platform on Kubernetes',
    prompt:
      'Design the Kubernetes-based runtime platform for a company that ' +
      'cannot tolerate deploy-related downtime. Constraints: 60 services, ' +
      'rolling + blue-green strategies per service tier, schema changes ' +
      'without downtime, the platform itself upgrades without dropping ' +
      'traffic. Cover deployment strategies, readiness/drain behavior, ' +
      '12-factor conventions, and stateful concerns.',
    category: 'MICROSERVICES',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'ms-kubernetes-deployment',
      'ms-zero-downtime-deployments',
      'ms-12factor-app',
      'ms-docker-basics',
    ],
    rubric: [
      'A per-tier deployment strategy (rolling for stateless, blue-green where cutover matters)',
      'Correct readiness gates + connection draining so no request dies mid-deploy',
      '12-factor discipline: config from env, stateless processes, disposable containers',
      'Zero-downtime schema changes (expand-migrate-contract)',
      'A plan for upgrading the platform/cluster itself without dropping traffic',
    ],
    referenceArchitecture: {
      summary:
        'Stateless 12-factor services on Kubernetes with rolling updates gated by real readiness probes, preStop drain hooks, blue-green for cutover-sensitive tiers, and expand-contract schema migrations.',
      keyDecisions: [
        'Readiness probes reflect true serve-ability; pods drain (preStop + grace period) before termination',
        'Rolling updates with maxUnavailable=0 for stateless tiers; blue-green with instant switchback for payment-critical ones',
        'Schema changes ship in expand → migrate → contract phases, each independently deployable',
        'Cluster upgrades via node-pool rotation with pod disruption budgets protecting every service',
      ],
      pitfalls: [
        'Readiness = liveness: pods receive traffic before caches/connections are warm',
        'Killing pods without drain, dropping in-flight requests on every deploy',
        'Big-bang schema migrations that lock tables while old and new code disagree',
      ],
    },
  },
  {
    id: 'api-security-gateway',
    title: 'Design the security layer for a public API',
    prompt:
      'Design the security architecture for a public API serving mobile, web, ' +
      'and third-party clients. Constraints: OAuth2/OIDC for users, scoped ' +
      'machine tokens for partners, defense against OWASP API Top 10, all ' +
      'traffic TLS, abuse detected within minutes. Cover the auth flows per ' +
      'client type, token validation at the gateway, transport security, and ' +
      'abuse monitoring.',
    category: 'SECURITY',
    difficultyTier: 'challenge',
    relatedTopicSlugs: [
      'sec-api-security',
      'sec-oauth-oidc',
      'sec-https-tls',
      'sec-network-security-basics',
    ],
    rubric: [
      'Correct OAuth2/OIDC flows per client type (auth code + PKCE for apps, client credentials for partners)',
      'Token validation at the gateway (signature, expiry, scope) before any backend work',
      'Specific defenses mapped to the OWASP API Top 10 (BOLA, mass assignment, etc.)',
      'TLS everywhere with sane cipher policy and automated cert rotation',
      'Abuse/anomaly monitoring that detects misuse within minutes, not days',
    ],
    referenceArchitecture: {
      summary:
        'A gateway that terminates TLS, validates short-lived JWTs (auth-code + PKCE for users, client-credentials for partners), enforces scopes and object-level authorization hints, and streams access logs into near-real-time abuse detection.',
      keyDecisions: [
        'Authorization-code + PKCE for user-facing clients; client-credentials with narrow scopes for partners',
        'Short-lived access tokens validated at the gateway; revocation via short expiry + refresh rotation',
        'Object-level authorization (BOLA defense) enforced in services — the gateway checks scopes, services check ownership',
        'Access logs streamed to rules + anomaly detection with automated key throttling on abuse',
      ],
      pitfalls: [
        'Long-lived bearer tokens that cannot be revoked when leaked',
        'Scope checks at the gateway mistaken for object-level authorization in the services',
        'Abuse detection as a weekly batch job — keys leak and drain quota in minutes',
      ],
    },
  },
  {
    id: 'zero-trust-internal-platform',
    title: 'Design a zero-trust internal access platform',
    prompt:
      'Design a zero-trust (BeyondCorp-style) access platform replacing the ' +
      'corporate VPN for a 2,000-person company. Constraints: no network ' +
      'location grants trust, every request authenticated + device-checked, ' +
      'engineers reach internal apps and production safely from anywhere, ' +
      'full audit of who accessed what. Cover identity + device posture, the ' +
      'access proxy, policy model, and production (SSH/kubectl) access.',
    category: 'SECURITY',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'sec-zero-trust',
      'security-zero-trust',
      'authentication-authorization',
      'sec-network-security-basics',
    ],
    rubric: [
      'Trust derived from identity + device posture, never network location',
      'An identity-aware access proxy fronting every internal app',
      'A central, auditable policy model (who + what device + which resource)',
      'Short-lived, certificate-based production access (SSH/kubectl) — no static keys',
      'Complete audit trail of access decisions and sessions',
    ],
    referenceArchitecture: {
      summary:
        'An identity-aware proxy in front of every internal app, issuing access only on verified identity + device posture per request, with short-lived certificates for production access and centralized policy + audit.',
      keyDecisions: [
        'Every internal app sits behind the access proxy — no app is reachable by network position alone',
        'Device posture (managed, patched, disk-encrypted) evaluated alongside identity on each access decision',
        'Production access via short-lived certificates minted per session after policy checks — nothing static to leak',
        'One central policy engine and one audit stream — every decision explainable after the fact',
      ],
      pitfalls: [
        'A "zero-trust" proxy bolted next to a still-flat internal network that bypasses it',
        'Checking identity but not device, so a phished login from any laptop walks in',
        'Static SSH keys and kubeconfigs surviving the migration as a parallel back door',
      ],
    },
  },
  {
    id: 'metrics-analytics-pipeline',
    title: 'Design a product metrics and analytics pipeline',
    prompt:
      'Design the analytics pipeline for a product emitting 150k events/sec ' +
      'at peak. Constraints: dashboards fresh within one minute, exactly-once ' +
      'ingestion into the warehouse, raw events replayable for 90 days, ' +
      'schema changes must not break downstream consumers. Cover the ' +
      'streaming topology, processing semantics, storage tiers (hot vs ' +
      'warehouse), and schema evolution.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      'stream-processing',
      'message-queues',
      'database-sharding-replication',
    ],
    rubric: [
      'A streaming topology that sustains 150k events/sec with one-minute freshness',
      'Clear processing semantics (exactly-once or effectively-once with dedup) into the warehouse',
      'A durable, replayable raw event log with 90-day retention',
      'Hot serving store vs warehouse separation with a clear boundary',
      'Schema evolution (registry, compatibility rules) that never breaks consumers',
    ],
    referenceArchitecture: {
      summary:
        'Events land in a partitioned durable log (Kafka), stream processors aggregate into a hot store for live dashboards while an exactly-once sink loads the warehouse, with a schema registry enforcing compatible evolution.',
      keyDecisions: [
        'The durable log is the source of truth — 90-day retention makes every consumer replayable',
        'Stream aggregation (windowed) feeds a low-latency store for dashboards; the warehouse gets the full-fidelity copy',
        'Exactly-once (transactional sink) or idempotent upserts keyed by event ID into the warehouse',
        'A schema registry with backward-compatibility rules; producers cannot publish breaking changes',
      ],
      pitfalls: [
        'Dual-writing to dashboard store and warehouse from the app — they drift immediately',
        'At-least-once ingestion with no dedup, silently double-counting revenue metrics',
        'Unversioned event schemas where one renamed field breaks every downstream job',
      ],
    },
  },
  {
    id: 'multi-region-failover',
    title: 'Design a multi-region, highly-available service',
    prompt:
      'Design a multi-region deployment for a payments service that must ' +
      'survive a full region outage. Constraints: 99.99% availability, RPO ' +
      'under 1 minute, RTO under 5 minutes, data residency rules per region, ' +
      'active-active where possible. Cover the replication strategy, traffic ' +
      'routing/failover, how you handle split-brain, and the consistency ' +
      'tradeoffs of active-active vs active-passive.',
    category: 'SYSTEM_DESIGN',
    difficultyTier: 'expert',
    relatedTopicSlugs: [
      // 'disaster-recovery-ha' first: the leading slug is the session
      // provenance and must round-trip to THIS challenge (validator-enforced);
      // 'multi-region-architecture' is claimed by rate-limited-public-api.
      'disaster-recovery-ha',
      'multi-region-architecture',
      'cap-theorem',
      'distributed-consensus',
    ],
    rubric: [
      'A replication strategy that meets RPO < 1 min and RTO < 5 min',
      'Traffic routing + automated failover across regions',
      'A split-brain prevention/resolution mechanism',
      'A justified active-active vs active-passive choice with its consistency tradeoff',
      'How per-region data residency rules are honored',
    ],
    referenceArchitecture: {
      summary:
        'Active-active regions with a consensus-backed datastore for critical state, health-based global traffic routing with automated failover, and region-pinned data for residency.',
      keyDecisions: [
        'Synchronous replication (consensus quorum) for money-critical state to hit RPO < 1 min',
        'Health-checked global routing (DNS/anycast) that fails traffic over within the RTO budget',
        'A quorum/leader mechanism to prevent split-brain during partitions',
        'Region-pinned data partitions so residency rules are honored by design',
      ],
      pitfalls: [
        'Async-only replication that loses in-flight transactions on failover',
        'Manual failover that blows the 5-minute RTO',
        'Active-active on the same mutable rows without conflict resolution (split-brain)',
      ],
    },
  },
];

/**
 * Maps each design-scoring dimension to the Learn categories that strengthen
 * it. Used for the Design → Learn direction of the bridge: when a generated
 * design scores low on a dimension we point the user back to the right lessons.
 */
export const DIMENSION_TO_CATEGORIES: Record<string, LearnCategorySlug[]> = {
  reliability: ['DISTRIBUTED_SYSTEMS', 'SRE', 'OBSERVABILITY'],
  scalability: ['SYSTEM_DESIGN', 'CACHING_STRATEGIES', 'DISTRIBUTED_SYSTEMS'],
  security: ['SECURITY', 'SECURITY_TESTING'],
  costEfficiency: ['CLOUD_ARCHITECTURE', 'SERVERLESS'],
  maintainability: ['CLEAN_CODE', 'DDD', 'DESIGN_PATTERNS'],
  performance: ['WEB_PERFORMANCE', 'CACHING_STRATEGIES', 'DATABASE_DESIGN'],
};

/** Find a challenge by its stable id. */
export function getChallengeById(id: string): DesignChallenge | undefined {
  return DESIGN_CHALLENGES.find((c) => c.id === id);
}

/** Find a challenge whose category matches the given category. */
export function getChallengeForCategory(
  category: LearnCategorySlug,
): DesignChallenge | undefined {
  return DESIGN_CHALLENGES.find((c) => c.category === category);
}

/**
 * Find the design challenge that best matches a completed topic: prefer a
 * direct `relatedTopicSlugs` match, then fall back to the topic's category.
 */
export function getChallengeForTopic(
  slug: string,
): DesignChallenge | undefined {
  const direct = DESIGN_CHALLENGES.find((c) =>
    c.relatedTopicSlugs.includes(slug),
  );
  if (direct) return direct;

  const category = getCategoryForSlug(slug);
  return category ? getChallengeForCategory(category) : undefined;
}

/**
 * Compose the seed message for a Design session launched from a challenge:
 * the scenario prompt plus the rubric, so the AI architect explicitly covers
 * every requirement the learner will be evaluated on.
 */
export function buildChallengeSeedPrompt(challenge: DesignChallenge): string {
  if (!challenge.rubric?.length) return challenge.prompt;
  const requirements = challenge.rubric.map((r) => `- ${r}`).join('\n');
  return (
    `${challenge.prompt}\n\n` +
    `Your design will be evaluated on:\n${requirements}`
  );
}
