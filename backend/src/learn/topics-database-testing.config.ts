import type { TopicConfig } from './topics.config';

export const DATABASE_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'dbtst-fundamentals',
    title: 'Database Testing Fundamentals',
    description:
      'Understand what database testing covers — data integrity, schema validation, and performance testing.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the scope of database testing: schema, data, stored procedures, triggers',
      'Distinguish data validation from data integrity testing',
      'Understand ACID properties and how to test for them',
      'Identify common database defects: data corruption, incorrect constraints, missing indexes',
      'Apply database testing across SDLC phases',
    ],
  },
  {
    slug: 'dbtst-schema-validation',
    title: 'Schema Validation Testing',
    description:
      'Test database schemas — column types, constraints, indexes, and foreign key relationships.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Verify table structures match specifications',
      'Test NOT NULL, UNIQUE, CHECK, and DEFAULT constraints',
      'Verify foreign key relationships are correctly defined',
      'Test index existence for query optimization',
      'Apply database schema migrations with rollback testing',
    ],
  },
  {
    slug: 'dbtst-data-integrity',
    title: 'Data Integrity Testing',
    description:
      'Test that data remains accurate and consistent through all application operations.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Test CRUD operations produce correct data states',
      'Verify referential integrity with cascading deletes and updates',
      'Test for data truncation and type coercion issues',
      'Verify audit trail data is captured correctly',
      'Test concurrent write operations for data consistency',
    ],
  },
  {
    slug: 'dbtst-sql-testing',
    title: 'SQL Query Testing',
    description:
      'Test SQL queries and stored procedures for correctness, performance, and edge cases.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test stored procedures with various input combinations',
      'Verify query results with edge cases: empty sets, nulls, boundary values',
      'Test triggers fire correctly on DML events',
      'Apply SQL views testing for data accuracy',
      'Test SQL functions with unit test frameworks (pgTAP)',
    ],
  },
  {
    slug: 'dbtst-migration-testing',
    title: 'Database Migration Testing',
    description:
      'Test database schema migrations — forward migration, rollback, and data transformation correctness.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test Prisma or Liquibase migrations on a copy of production data',
      'Verify schema state before and after migration',
      'Test rollback migrations for reversibility',
      'Test data transformation migrations preserve data correctly',
      'Validate no data loss occurs during column type changes',
    ],
  },
  {
    slug: 'dbtst-performance',
    title: 'Database Performance Testing',
    description:
      'Test database performance under load — query optimization, indexing, and connection pool saturation.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify slow queries with EXPLAIN ANALYZE',
      'Test query performance at production data volume',
      'Test connection pool behavior under concurrent load',
      'Apply index effectiveness testing with large datasets',
      'Benchmark database throughput with pgbench',
    ],
  },
  {
    slug: 'dbtst-testcontainers',
    title: 'Database Testing with Testcontainers',
    description:
      'Write reproducible database integration tests using Testcontainers.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Testcontainers for PostgreSQL, MySQL, and MongoDB',
      'Initialize test databases with schema migrations',
      'Isolate test data with transaction rollbacks or truncation',
      'Run database integration tests in CI without a dedicated test DB',
      'Manage Testcontainer lifecycle in test suites',
    ],
  },
  {
    slug: 'dbtst-nosql',
    title: 'NoSQL Database Testing',
    description:
      'Test MongoDB, Redis, and Cassandra — document validation, schema-less challenges, and consistency.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test MongoDB document structure and query correctness',
      'Verify Redis data structures and TTL behavior',
      'Test eventual consistency in Cassandra or DynamoDB',
      'Validate data serialization and deserialization',
      'Test NoSQL operations under concurrent access',
    ],
  },
  {
    slug: 'dbtst-etl',
    title: 'ETL Pipeline Testing',
    description:
      'Test data pipelines — extraction, transformation, and loading correctness and completeness.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test data extraction completeness and accuracy',
      'Validate transformation logic with known input/output pairs',
      "Test data loading idempotency (re-runs don't duplicate data)",
      'Verify record counts match between source and target',
      'Test error handling and data rejection logging in ETL',
    ],
  },
  {
    slug: 'dbtst-disaster-recovery',
    title: 'Database DR & Backup Testing',
    description:
      'Test database backup and disaster recovery procedures — recovery time, data completeness.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test backup restoration to a specified point in time',
      'Measure actual Recovery Time Objective (RTO)',
      'Verify data completeness after restore (RPO validation)',
      'Test failover to a read replica or standby',
      'Document and regularly run DR drills',
    ],
  },
  {
    slug: 'dbtst-test-data-management',
    title: 'Test Data Management & Masking',
    description:
      'Provision realistic, compliant test datasets through subsetting, synthetic generation, and PII masking.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Generate referentially consistent synthetic data with Faker or Snowfakery while preserving FK relationships',
      'Apply deterministic vs. randomized masking and explain the GDPR/HIPAA trade-offs of each',
      'Build representative subsets of production data that retain cardinality and value distributions for query planner accuracy',
      'Seed deterministic fixtures with fixed RNG seeds so tests stay reproducible across CI runs',
      'Detect masking leaks where reversible transforms or join keys re-expose protected identifiers',
    ],
  },
  {
    slug: 'dbtst-isolation-concurrency',
    title: 'Transaction Isolation & Concurrency Testing',
    description:
      'Exercise isolation levels and concurrent workloads to surface lost updates, phantom reads, and deadlocks.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 32,
    learningObjectives: [
      'Reproduce dirty reads, non-repeatable reads, and phantom reads across READ COMMITTED, REPEATABLE READ, and SERIALIZABLE',
      'Contrast PostgreSQL MVCC snapshot isolation with lock-based SQL Server isolation and their anomaly profiles',
      'Construct interleaved transaction schedules that force serialization failures and assert correct retry handling',
      'Trigger and diagnose deadlocks using lock graphs, then validate timeout and victim-selection behavior',
      'Stress optimistic vs. pessimistic locking under contention to quantify retry storms and throughput collapse',
    ],
  },
  {
    slug: 'dbtst-replication-cdc',
    title: 'Replication & Change-Data-Capture Testing',
    description:
      'Validate streaming replication and CDC pipelines for lag, ordering, and exactly-once delivery guarantees.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 33,
    learningObjectives: [
      'Measure replication lag on async streaming replicas and assert staleness bounds for read-after-write scenarios',
      'Test Debezium CDC capture for correct ordering, schema-change propagation, and tombstone handling on deletes',
      'Verify exactly-once vs. at-least-once semantics across the WAL-to-Kafka path and assert downstream idempotency',
      'Inject replica failover and network partitions to confirm no committed transactions are silently dropped',
      'Reconcile source and replica row counts and checksums to detect drift introduced by filtered or transformed replication',
    ],
  },
];
