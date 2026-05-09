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
];
