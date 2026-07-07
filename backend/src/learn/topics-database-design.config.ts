import type { TopicConfig } from './topics.config';

export const DATABASE_DESIGN_TOPICS: TopicConfig[] = [
  {
    slug: 'dbdesign-schema-design',
    title: 'Advanced Schema Design',
    description:
      'Design database schemas that balance normalization with performance for real-world applications.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply ERD modeling for complex domain relationships',
      'Design many-to-many relationships with junction tables',
      'Use soft deletes vs hard deletes with appropriate patterns',
      'Implement multi-tenancy: row-level, schema-level, database-level',
      'Design for flexible attributes with JSONB columns',
    ],
  },
  {
    slug: 'dbdesign-indexing-strategies',
    title: 'Advanced Indexing Strategies',
    description:
      'Design indexes that dramatically speed up queries without slowing down writes.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design composite indexes with column order optimization',
      'Use partial indexes for selective queries',
      'Apply covering indexes for index-only scans',
      'Use GIN indexes for JSONB and array queries',
      'Apply expression indexes for computed column queries',
    ],
  },
  {
    slug: 'dbdesign-query-optimization',
    title: 'Query Optimization',
    description:
      'Write and optimize complex SQL queries — EXPLAIN plans, join strategies, and query rewrites.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Read and understand EXPLAIN ANALYZE output',
      'Identify sequential scans vs index scans in query plans',
      'Optimize JOIN order and join strategy selection',
      'Rewrite correlated subqueries as JOINs',
      'Use materialized views for expensive recurring queries',
    ],
  },
  {
    slug: 'dbdesign-sharding',
    title: 'Horizontal Sharding Design',
    description:
      'Design sharded database architectures that scale writes beyond a single node.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Choose a shard key based on access patterns',
      'Apply hash sharding vs range sharding',
      'Handle cross-shard queries and aggregations',
      'Use Citus, Vitess, or PlanetScale for PostgreSQL/MySQL sharding',
      'Plan shard rebalancing without downtime',
    ],
  },
  {
    slug: 'dbdesign-replication-ha',
    title: 'Replication & High Availability',
    description:
      'Design highly available database clusters with replication, failover, and connection routing.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure PostgreSQL streaming replication',
      'Route reads to replicas with PgBouncer or HAProxy',
      'Implement automatic failover with Patroni or Pacemaker',
      'Monitor replication lag and set alerting thresholds',
      'Test failover scenarios with chaos engineering',
    ],
  },
  {
    slug: 'dbdesign-multi-model',
    title: 'Multi-Model Database Patterns',
    description:
      'Use the right database type for each problem — relational, document, wide-column, graph, and time-series.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose between relational, document, and wide-column stores',
      'Design a graph schema for social networks or recommendation engines',
      'Use time-series databases for sensor and metrics data',
      'Apply JSONB in PostgreSQL for document-style flexibility',
      'Design a polyglot persistence architecture',
    ],
  },
  {
    slug: 'dbdesign-connection-pooling',
    title: 'Connection Pooling & Proxy Patterns',
    description:
      'Scale database connections with connection poolers — PgBouncer, pgcat, and AWS RDS Proxy.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure PgBouncer in transaction pooling mode',
      'Tune pool size for your workload (connections * worker count)',
      'Apply server-side vs client-side connection pooling',
      'Handle prepared statements with session pooling',
      'Monitor pool health and saturation',
    ],
  },
  {
    slug: 'dbdesign-migration-strategies',
    title: 'Zero-Downtime Migrations',
    description:
      "Apply schema migration strategies that don't require downtime — expand/contract and backward-compatible migrations.",
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the expand/contract migration pattern',
      'Make backward-compatible schema changes (additive migrations)',
      'Rename columns without downtime using a two-step migration',
      'Handle large table migrations with backfill strategies',
      'Test migrations against production data before deployment',
    ],
  },
  {
    slug: 'dbdesign-newsql',
    title: 'NewSQL: CockroachDB & PlanetScale',
    description:
      'Use NewSQL databases that combine SQL semantics with distributed scalability.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how CockroachDB achieves serializable distributed transactions',
      'Design schemas for CockroachDB multi-region deployments',
      "Use PlanetScale's branching workflow for database changes",
      'Compare NewSQL with traditional PostgreSQL and NoSQL',
      'Migrate a PostgreSQL application to CockroachDB',
    ],
  },
  {
    slug: 'dbdesign-vector-databases',
    title: 'Vector Databases for AI Applications',
    description:
      'Store, index, and query high-dimensional embeddings for similarity search and RAG applications.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain vector embeddings and cosine similarity',
      'Use pgvector in PostgreSQL for vector storage',
      'Design a vector search application with Pinecone or Weaviate',
      'Apply HNSW and IVF indexing for approximate nearest neighbor search',
      'Build a Retrieval-Augmented Generation (RAG) pipeline',
    ],
  },
  {
    slug: 'dbdesign-transaction-isolation',
    title: 'Transaction Isolation & Concurrency Control',
    description:
      'Reason about isolation levels, the anomalies they permit, and how MVCC and locking resolve concurrent access conflicts.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish dirty reads, non-repeatable reads, phantom reads, and write skew across SQL isolation levels',
      'Explain how PostgreSQL MVCC implements snapshot isolation with transaction ID visibility',
      'Choose between optimistic and pessimistic locking based on contention and retry cost',
      'Diagnose and resolve serialization failures and deadlocks using SELECT ... FOR UPDATE and SAVEPOINT retries',
      'Compare PostgreSQL Serializable Snapshot Isolation with MySQL InnoDB next-key locking',
    ],
  },
  {
    slug: 'dbdesign-caching-layers',
    title: 'Database Caching & Cache Invalidation',
    description:
      'Design read-through and write-through caching tiers in front of the database and handle the consistency and invalidation failure modes they introduce.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 28,
    learningObjectives: [
      'Compare cache-aside, read-through, write-through, and write-behind strategies and their consistency guarantees',
      'Apply TTL, versioned keys, and event-driven invalidation to keep Redis or Memcached coherent with the source of truth',
      'Mitigate cache stampede with request coalescing, jittered TTLs, and probabilistic early expiration',
      'Diagnose cache penetration and cache avalanche failure modes and apply bloom filters or negative caching',
      'Decide what to cache by measuring hit ratio, key cardinality, and read/write skew',
    ],
  },
  {
    slug: 'dbdesign-table-partitioning',
    title: 'Table Partitioning at Scale',
    description:
      'Partition large tables to bound index size, enable partition pruning, and make bulk retention operations cheap.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose range, list, or hash partitioning based on query predicates and data distribution',
      'Configure PostgreSQL declarative partitioning and verify partition pruning in EXPLAIN output',
      'Automate rolling time-based partitions with pg_partman and detach-and-drop retention',
      'Contrast native partitioning with application-level sharding in trade-offs and operational cost',
      'Avoid partition-key pitfalls such as cross-partition unique constraints and global index gaps',
    ],
  },
  {
    slug: 'dbdesign-encryption-security',
    title: 'Data Encryption & Access Control',
    description:
      'Protect data at rest and in transit and enforce least-privilege access using row-level security and column-level encryption.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 28,
    learningObjectives: [
      'Configure TLS for client connections and transparent data-at-rest encryption with managed KMS-backed keys',
      'Implement PostgreSQL row-level security policies for multi-tenant isolation',
      'Apply column-level encryption and envelope encryption for PII while preserving queryability trade-offs',
      'Design least-privilege role hierarchies and audit access with pgAudit',
      'Mitigate SQL injection and credential leakage with parameterized queries and short-lived rotated secrets',
    ],
  },
  {
    slug: 'dbdesign-observability',
    title: 'Database Observability & Performance Tuning',
    description:
      'Instrument a database with metrics, slow-query analysis, and statistics to find and fix performance regressions before they page you.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 27,
    learningObjectives: [
      'Identify top offenders by total time and call count using pg_stat_statements',
      'Interpret buffer cache hit ratio, table bloat, and dead-tuple counts to tune autovacuum',
      'Detect lock contention and long-running transactions via pg_stat_activity and pg_locks',
      'Set SLO-driven alerts on replication lag, connection saturation, and p99 query latency',
      'Track index usage with pg_stat_user_indexes to drop unused indexes and add missing ones',
    ],
  },
];
