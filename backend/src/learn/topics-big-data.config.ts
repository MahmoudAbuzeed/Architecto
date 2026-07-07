import type { TopicConfig } from './topics.config';

export const BIG_DATA_TOPICS: TopicConfig[] = [
  {
    slug: 'bd-fundamentals',
    title: 'Big Data Fundamentals',
    description:
      'Understand what makes data "big" — the 3Vs, batch vs stream processing, and the big data ecosystem.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the 3Vs of big data: Volume, Velocity, Variety',
      'Distinguish batch vs stream processing use cases',
      'Describe the Hadoop ecosystem: HDFS, YARN, Hive, Pig',
      'Explain the evolution from on-prem Hadoop to cloud-native data platforms',
      'Identify when big data tools are needed vs when PostgreSQL is enough',
    ],
  },
  {
    slug: 'bd-spark-intro',
    title: 'Apache Spark Fundamentals',
    description:
      'Process large datasets in memory with Apache Spark — RDDs, DataFrames, and Spark SQL.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      "Explain Spark's in-memory processing vs Hadoop MapReduce",
      'Use Spark DataFrames for tabular data processing',
      'Write Spark SQL queries for data transformation',
      'Understand lazy evaluation and the DAG execution model',
      'Run Spark locally and on a cluster (Databricks, EMR)',
    ],
  },
  {
    slug: 'bd-spark-advanced',
    title: 'Spark Transformations & Actions',
    description: "Master Spark's functional API for scalable data processing.",
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply wide vs narrow transformations and their impact',
      'Use groupBy, agg, join, and window functions in Spark',
      'Optimize Spark jobs with partitioning and caching',
      'Tune shuffle partitions and executor memory',
      'Debug Spark jobs with the Spark UI',
    ],
  },
  {
    slug: 'bd-data-lakes',
    title: 'Data Lakes & Lakehouses',
    description:
      'Build modern data platforms with data lakes, Delta Lake, and the lakehouse architecture.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain data lake vs data warehouse vs lakehouse',
      'Use Delta Lake for ACID transactions on data lakes',
      'Apply Apache Iceberg for open table format management',
      'Implement schema evolution and time travel in Delta Lake',
      'Design a lakehouse with Bronze, Silver, Gold layers (Medallion Architecture)',
    ],
  },
  {
    slug: 'bd-streaming',
    title: 'Stream Processing with Flink & Kafka',
    description:
      'Process data in real time with Apache Flink and Kafka Streams.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain event time vs processing time in stream processing',
      "Use Flink's DataStream API for stateful stream processing",
      'Apply windowing: tumbling, sliding, session windows',
      'Handle late data with watermarks in Flink',
      'Build a Kafka Streams topology for real-time transformations',
    ],
  },
  {
    slug: 'bd-data-warehouses',
    title: 'Cloud Data Warehouses',
    description:
      'Analyze data at scale with Snowflake, BigQuery, Redshift, and modern cloud data warehouses.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      "Explain the columnar storage model and why it's fast for analytics",
      'Use BigQuery or Snowflake for large-scale SQL analytics',
      'Apply partitioning and clustering for query optimization',
      'Compare costs across cloud data warehouses',
      'Use dbt for SQL-based data transformation pipelines',
    ],
  },
  {
    slug: 'bd-dbt',
    title: 'Data Transformation with dbt',
    description:
      'Transform, test, and document data in your warehouse with dbt (data build tool).',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write dbt models as SELECT statements',
      'Apply dbt refs for modular, dependency-aware transformations',
      'Write dbt tests for data quality validation',
      'Generate dbt documentation and data lineage',
      'Deploy dbt pipelines in CI/CD with dbt Cloud or GitHub Actions',
    ],
  },
  {
    slug: 'bd-data-mesh',
    title: 'Data Mesh Architecture',
    description:
      'Apply data mesh principles for decentralized, domain-oriented data ownership at scale.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the four data mesh principles: domain ownership, data as product, self-serve platform, federated governance',
      'Map data domains to product teams',
      'Design data products with documented contracts (schemas, SLOs)',
      'Implement a data catalog for discoverability',
      'Apply federated computational governance for global standards',
    ],
  },
  {
    slug: 'bd-data-quality',
    title: 'Data Quality & Data Observability',
    description:
      'Ensure data quality at scale with automated testing, anomaly detection, and data lineage.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply Great Expectations for data quality validation',
      'Use Monte Carlo or Anomalo for data observability',
      'Track data lineage across pipelines',
      'Define and enforce data SLAs',
      'Build a data quality dashboard for stakeholders',
    ],
  },
  {
    slug: 'bd-performance-tuning',
    title: 'Big Data Performance Tuning',
    description:
      'Diagnose and fix performance bottlenecks in Spark and data warehouse workloads.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Diagnose and fix data skew in Spark joins',
      'Apply broadcast join optimization for small tables',
      'Tune Spark executor and driver memory settings',
      'Optimize BigQuery/Snowflake queries with partitioning and clustering',
      'Use query plan analysis to find slow transformations',
    ],
  },
  {
    slug: 'bd-ingestion-cdc',
    title: 'Data Ingestion & Change Data Capture',
    description:
      'Move data from operational systems into the analytics platform using batch ingestion and log-based change data capture.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast batch ingestion, micro-batch, and log-based CDC trade-offs',
      'Capture row-level changes from Postgres/MySQL WAL/binlog with Debezium',
      'Stream CDC events into Kafka topics with at-least-once delivery semantics',
      'Handle schema drift and out-of-order events in ingestion pipelines',
      'Design idempotent upsert/merge logic to deduplicate replayed CDC records',
    ],
  },
  {
    slug: 'bd-file-formats',
    title: 'Columnar File Formats & Partitioning',
    description:
      'Choose and tune the on-disk storage layout — Parquet, ORC, and Avro — and partition layouts that minimize scan cost.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare row-oriented Avro vs columnar Parquet/ORC for read and write paths',
      'Explain Parquet internals: row groups, column chunks, pages, and dictionary encoding',
      'Exploit predicate pushdown and column pruning to skip irrelevant data',
      'Design partition and bucketing schemes that avoid the small-files problem',
      'Tune compression codecs (Snappy, ZSTD, gzip) for the storage/CPU trade-off',
    ],
  },
  {
    slug: 'bd-orchestration',
    title: 'Pipeline Orchestration with Airflow',
    description:
      'Schedule, monitor, and recover complex data pipelines using DAG-based orchestrators like Apache Airflow and Dagster.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Model dependencies as DAGs and choose schedule intervals and execution dates',
      'Design idempotent, backfill-safe tasks that tolerate retries and reruns',
      'Configure retries, SLAs, sensors, and alerting for pipeline failure modes',
      'Scale task execution with the Celery and KubernetesExecutor backends',
      'Compare Airflow vs Dagster/Prefect on asset-awareness and data-aware scheduling',
    ],
  },
  {
    slug: 'bd-distributed-query-engines',
    title: 'Distributed SQL Query Engines',
    description:
      'Run interactive analytics directly over the data lake with massively parallel query engines such as Trino, Presto, and Spark SQL.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the coordinator/worker MPP architecture and pipelined execution model',
      'Trace how a query becomes a distributed plan with exchange and shuffle stages',
      'Federate queries across heterogeneous sources via Trino connectors',
      'Diagnose memory pressure, spilling, and stragglers in long-running queries',
      'Decide between cost-based join reordering and broadcast vs partitioned joins',
    ],
  },
  {
    slug: 'bd-governance-security',
    title: 'Data Governance, Privacy & Security',
    description:
      'Protect and govern data at scale with access control, lineage-aware policies, PII handling, and regulatory compliance.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Enforce column- and row-level access control and dynamic data masking',
      'Classify and tokenize PII to satisfy GDPR/CCPA deletion and consent requirements',
      'Implement attribute-based access policies with a central catalog (Unity Catalog, Ranger)',
      'Audit data access and propagate retention rules through lineage',
      'Apply encryption at rest and in transit with envelope encryption and KMS key rotation',
    ],
  },
];
