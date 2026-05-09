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
];
