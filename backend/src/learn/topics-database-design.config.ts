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
];
