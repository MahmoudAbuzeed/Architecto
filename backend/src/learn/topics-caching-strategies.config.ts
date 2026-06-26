import type { TopicConfig } from './topics.config';

export const CACHING_STRATEGIES_TOPICS: TopicConfig[] = [
  {
    slug: 'cache-fundamentals',
    title: 'Caching Fundamentals',
    description:
      'Understand why caching exists, what to cache, and the fundamental trade-offs of caching.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the cache hit/miss ratio and why it matters',
      'Identify what data is worth caching (read-heavy, expensive to compute)',
      'Understand the trade-offs: staleness, complexity, consistency',
      'Distinguish cache levels: browser, CDN, application, database',
      'Define cache TTL and expiration strategies',
    ],
  },
  {
    slug: 'cache-redis-basics',
    title: 'Redis Fundamentals',
    description:
      "Master Redis data structures and common caching patterns with the world's most popular cache.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Redis strings, hashes, sets, sorted sets, and lists',
      'Set TTL and expiration on cache entries',
      'Implement a basic cache-aside pattern with Redis',
      'Use Redis pipelines for batched operations',
      'Monitor Redis with INFO stats and Redis Insight',
    ],
  },
  {
    slug: 'cache-patterns',
    title: 'Cache-Aside, Write-Through & Write-Behind',
    description:
      'Implement the three core caching patterns: cache-aside, write-through, and write-behind.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement the cache-aside (lazy loading) pattern',
      'Apply write-through caching for read-heavy workloads',
      'Use write-behind for write-heavy with acceptable lag',
      'Apply read-through for transparent cache population',
      'Compare patterns: trade-offs in freshness, complexity, and consistency',
    ],
  },
  {
    slug: 'cache-invalidation',
    title: 'Cache Invalidation Strategies',
    description:
      'Solve the hardest problem in computer science — keeping the cache fresh.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply TTL-based expiration for time-sensitive data',
      'Implement event-driven cache invalidation',
      'Use cache versioning to avoid stale reads',
      'Apply the cache-stampede prevention pattern',
      'Invalidate caches atomically across multiple cache nodes',
    ],
  },
  {
    slug: 'cache-distributed',
    title: 'Distributed Caching',
    description:
      'Scale caches horizontally with Redis Cluster, consistent hashing, and distributed cache patterns.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Redis Cluster for horizontal scaling',
      'Apply consistent hashing for cache shard routing',
      'Handle node failures in Redis Cluster',
      'Use Redis Sentinel for high availability single-node setups',
      'Compare Redis Cluster vs ElastiCache vs Upstash',
    ],
  },
  {
    slug: 'cache-cdn',
    title: 'CDN Caching & Edge Caching',
    description: 'Cache content at the edge for global low-latency delivery.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure Cache-Control headers for CDN behavior',
      'Apply Surrogate-Key / Cache-Tag based purging',
      'Cache API responses at the edge with Cloudflare or Fastly',
      'Implement stale-while-revalidate at the CDN layer',
      'Apply geo-routing with CDN for latency optimization',
    ],
  },
  {
    slug: 'cache-database-query',
    title: 'Database Query Caching',
    description:
      'Cache expensive database query results at the application layer with Redis.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify slow queries that benefit from result caching',
      'Implement query result caching with Redis SETEX',
      'Design cache keys that encode query parameters',
      'Invalidate query caches on write operations',
      'Use Dragonfly or KeyDB as Redis-compatible alternatives',
    ],
  },
  {
    slug: 'cache-session',
    title: 'Session & Authentication Caching',
    description:
      'Store user sessions and authentication tokens in Redis for scalable, stateless services.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Store JWT blacklists in Redis for token revocation',
      'Implement session storage in Redis for server-side sessions',
      'Use Redis for rate limiting token buckets',
      'Apply Redis for CSRF token storage',
      'Handle Redis session cache expiration and renewal',
    ],
  },
  {
    slug: 'cache-warming',
    title: 'Cache Warming & Precomputation',
    description:
      'Pre-populate caches before traffic hits — warm-up strategies for cold starts and deployments.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement cache warming before deployment',
      'Use background jobs for proactive cache population',
      'Apply precomputed aggregates for dashboard queries',
      'Implement rolling cache warm-up for large datasets',
      'Measure cache effectiveness with hit rate dashboards',
    ],
  },
  {
    slug: 'cache-anti-patterns',
    title: 'Caching Anti-Patterns & Pitfalls',
    description:
      'Identify and fix common caching mistakes that cause bugs, staleness, and cascading failures.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Prevent cache stampede with mutex locks or probabilistic early expiration',
      'Avoid thundering herd on cache startup',
      'Fix over-caching (caching data that changes too frequently)',
      'Handle cache poisoning attacks',
      'Debug cache consistency bugs in production',
    ],
  },
  {
    slug: 'cache-multilevel',
    title: 'Multi-Level Caching Architecture',
    description:
      'Design and implement multi-level caches — L1 in-memory, L2 Redis, L3 CDN — for maximum performance.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a three-tier cache architecture',
      'Use in-process caches (LRU map, Caffeine) as L1',
      'Cascade cache misses through multiple levels',
      'Maintain consistency across cache levels on writes',
      'Measure latency improvements at each cache level',
    ],
  },
  {
    slug: 'cache-eviction-policies',
    title: 'Eviction Policies & Memory Management',
    description:
      'Tune how a memory-bounded cache decides what to evict, and how eviction interacts with TTLs and working-set size.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare LRU, LFU, FIFO, and random eviction and their access-pattern fit',
      'Configure Redis maxmemory with allkeys-lru, volatile-ttl, and allkeys-lfu policies',
      'Explain how Redis approximates LRU/LFU via sampling rather than exact ordering',
      'Diagnose eviction storms and key churn using INFO memory and evicted_keys metrics',
      'Size cache capacity against the working set to avoid thrashing under load',
    ],
  },
  {
    slug: 'cache-penetration-defense',
    title: 'Cache Penetration & Bloom Filter Defense',
    description:
      'Stop requests for non-existent keys from bypassing the cache and hammering the origin datastore.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how cache penetration lets missing-key lookups overwhelm the database',
      'Cache negative (null) results with short TTLs to absorb repeated misses',
      'Front the cache with a Bloom or Cuckoo filter to reject impossible keys',
      'Reason about Bloom filter false-positive rate versus memory and hash-count trade-offs',
      'Combine RedisBloom modules with request coalescing to harden the miss path',
    ],
  },
  {
    slug: 'cache-http-conditional',
    title: 'HTTP Conditional & Client-Side Caching',
    description:
      'Use HTTP caching semantics so browsers and intermediaries revalidate efficiently instead of refetching full payloads.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Differentiate ETag/If-None-Match from Last-Modified/If-Modified-Since revalidation',
      'Return 304 Not Modified responses to skip transferring unchanged bodies',
      'Choose between strong and weak ETags and compute them deterministically',
      'Control caching with Cache-Control directives like no-store, private, and immutable',
      'Avoid stale client caches during deploys using content-hashed asset URLs',
    ],
  },
  {
    slug: 'cache-persistence-durability',
    title: 'Redis Persistence & Cache Durability',
    description:
      'Decide whether and how a cache survives restarts using RDB snapshots, AOF logs, and replication trade-offs.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast RDB point-in-time snapshots with AOF append-only logging for recovery',
      'Tune AOF fsync policies (always, everysec, no) against durability versus throughput',
      'Estimate data-loss windows after a crash for each persistence configuration',
      'Use AOF rewrite and RDB-AOF hybrid mode to bound file size and restart time',
      'Plan replication and failover so a warm replica avoids a cold-cache thundering herd',
    ],
  },
];
