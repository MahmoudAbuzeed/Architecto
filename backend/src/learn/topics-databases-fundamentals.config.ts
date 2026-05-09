import type { TopicConfig } from './topics.config';

export const DATABASES_FUNDAMENTALS_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'db-fund-relational-model',
    title: 'The Relational Model',
    description:
      'Understand tables, rows, columns, primary keys, foreign keys, and the relational model that underpins SQL databases.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain what a relational database is and how data is organized',
      'Define primary keys, foreign keys, and constraints',
      'Understand one-to-many and many-to-many relationships',
      'Design a simple schema for a real-world problem',
      'Explain referential integrity and why it matters',
    ],
  },
  {
    slug: 'db-fund-sql-basics',
    title: 'SQL Fundamentals',
    description:
      'Write SQL queries to create, read, update, and delete data — the universal language of relational databases.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write SELECT queries with WHERE, ORDER BY, and LIMIT',
      'Use INSERT, UPDATE, and DELETE statements correctly',
      'Create tables with appropriate column types and constraints',
      'Filter data with comparison operators and logical conditions',
      'Use DISTINCT and aggregate functions: COUNT, SUM, AVG, MIN, MAX',
    ],
  },
  {
    slug: 'db-fund-joins',
    title: 'SQL JOINs',
    description:
      'Combine data from multiple tables using INNER, LEFT, RIGHT, and FULL OUTER JOINs.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write INNER JOIN queries to fetch related data from multiple tables',
      'Use LEFT JOIN to include rows with no matching records',
      'Explain the difference between all JOIN types with visual examples',
      'Join more than two tables in a single query',
      'Avoid common JOIN mistakes like Cartesian products',
    ],
  },
  {
    slug: 'db-fund-normalization',
    title: 'Database Normalization',
    description:
      'Design databases that minimize redundancy with 1NF, 2NF, and 3NF normalization.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the problems caused by data redundancy (anomalies)',
      'Apply First Normal Form (1NF) to eliminate repeating groups',
      'Apply Second Normal Form (2NF) to eliminate partial dependencies',
      'Apply Third Normal Form (3NF) to eliminate transitive dependencies',
      'Know when to intentionally denormalize for performance',
    ],
  },
  {
    slug: 'db-fund-indexes',
    title: 'Indexes & Query Performance',
    description:
      'Speed up queries dramatically with the right indexes — understand B-trees, composite indexes, and when NOT to index.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how a B-tree index works and why it speeds up queries',
      'Create single-column and composite indexes',
      'Use EXPLAIN to analyze query execution plans',
      'Identify when indexes hurt performance (writes, low cardinality)',
      'Understand covering indexes and index-only scans',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'db-fund-transactions-acid',
    title: 'Transactions & ACID Properties',
    description:
      'Ensure data integrity with transactions — understand Atomicity, Consistency, Isolation, and Durability.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain all four ACID properties with concrete examples',
      'Write transactions using BEGIN, COMMIT, and ROLLBACK',
      'Understand transaction isolation levels (READ UNCOMMITTED to SERIALIZABLE)',
      'Identify dirty reads, non-repeatable reads, and phantom reads',
      'Choose the right isolation level for your use case',
    ],
  },
  {
    slug: 'db-fund-advanced-sql',
    title: 'Advanced SQL',
    description:
      'Write powerful queries with subqueries, CTEs, window functions, and stored procedures.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use subqueries in SELECT, WHERE, and FROM clauses',
      'Write Common Table Expressions (CTEs) for readable complex queries',
      'Apply window functions: ROW_NUMBER, RANK, LAG, LEAD, SUM OVER',
      'Write recursive CTEs for hierarchical data queries',
      'Optimize slow queries with query rewriting and index strategies',
    ],
  },
  {
    slug: 'db-fund-nosql-intro',
    title: 'NoSQL Databases: When & Why',
    description:
      'Understand document, key-value, wide-column, and graph databases — when to choose NoSQL over relational.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Categorize NoSQL databases: document, key-value, wide-column, graph',
      'Explain BASE vs ACID and eventual consistency',
      'Choose between MongoDB, Redis, Cassandra, and Neo4j for given use cases',
      'Design a MongoDB schema for a social media application',
      'Understand when NoSQL is the wrong choice',
    ],
  },
  {
    slug: 'db-fund-orm-query-builders',
    title: 'ORMs & Query Builders',
    description:
      'Use Prisma, TypeORM, SQLAlchemy, and Hibernate to interact with databases from application code.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain what an ORM does and the N+1 query problem',
      'Use Prisma or TypeORM for type-safe database access in Node.js',
      'Design schemas with migrations using an ORM',
      'Optimize ORM queries with eager loading and projections',
      'Know when raw SQL is better than ORM abstractions',
    ],
  },
  {
    slug: 'db-fund-connection-pooling',
    title: 'Connection Pooling & Database Performance',
    description:
      'Optimize database connections, understand connection pooling, and profile slow queries.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why opening a new DB connection per request is expensive',
      'Configure connection pools (pg-pool, HikariCP, pgBouncer)',
      'Monitor connection pool health and saturation',
      'Identify and fix slow queries using EXPLAIN ANALYZE',
      'Apply query caching and prepared statements for performance',
    ],
  },
  // ADVANCED
  {
    slug: 'db-fund-replication',
    title: 'Database Replication & High Availability',
    description:
      'Scale reads and ensure availability with primary-replica replication, failover, and read replicas.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain synchronous vs asynchronous replication trade-offs',
      'Configure primary-replica (leader-follower) replication in PostgreSQL',
      'Route read queries to replicas for horizontal read scaling',
      'Handle replication lag in application code',
      'Implement automatic failover and monitor replica health',
    ],
  },
  {
    slug: 'db-fund-sharding',
    title: 'Horizontal Sharding',
    description:
      'Scale writes beyond a single node with horizontal sharding strategies.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain why vertical scaling hits a ceiling for databases',
      'Apply range-based, hash-based, and directory-based sharding',
      'Handle cross-shard queries and transactions',
      'Use PlanetScale, Citus, or Vitess for application-level sharding',
      'Understand the operational complexity sharding introduces',
    ],
  },
  {
    slug: 'db-fund-time-series-graph',
    title: 'Specialized Databases: Time-Series & Graph',
    description:
      'Choose the right specialized database for time-series data (InfluxDB, TimescaleDB) and graph data (Neo4j).',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why relational DBs are inefficient for time-series workloads',
      'Use TimescaleDB for time-series queries on PostgreSQL',
      'Design a graph schema in Neo4j with nodes and relationships',
      'Write Cypher queries for graph traversal',
      'Identify use cases that need graph databases vs relational',
    ],
  },
];
