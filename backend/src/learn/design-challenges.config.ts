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
      'multi-region-architecture',
      'disaster-recovery-ha',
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
