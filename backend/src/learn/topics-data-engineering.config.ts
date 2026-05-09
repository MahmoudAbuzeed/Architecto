import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// DATA ENGINEERING — BEGINNER: Foundations of data pipelines and storage.
// ═══════════════════════════════════════════════════════════════════════

const DATA_ENGINEERING_BEGINNER: TopicConfig[] = [
  {
    slug: 'de-what-is-data-engineering',
    title: 'What is Data Engineering?',
    description:
      'Understand the data engineering discipline: what data engineers build, how they fit into data teams, and the end-to-end data lifecycle from ingestion to consumption.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the role of a data engineer in a modern data team',
      'Trace the data lifecycle: ingestion, storage, transformation, serving',
      'Distinguish data engineers from data scientists and data analysts',
      'Identify common data engineering tools and where they fit in the stack',
      'Understand the impact of data quality on downstream analytics and ML',
    ],
  },
  {
    slug: 'de-sql-for-data',
    title: 'Advanced SQL for Data Engineering',
    description:
      'SQL is the core language of data engineering. Master window functions, CTEs, aggregations, and optimization techniques for large analytical queries.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write complex aggregations with GROUP BY, HAVING, and ROLLUP',
      'Apply window functions: ROW_NUMBER, RANK, LAG, LEAD, and running totals',
      'Organize complex queries with Common Table Expressions (CTEs)',
      'Optimize slow queries with EXPLAIN and query rewriting techniques',
      'Use UNNEST and JSON functions for semi-structured data in SQL',
    ],
  },
  {
    slug: 'de-python-data',
    title: 'Python for Data Engineering',
    description:
      "Python is the data engineer's scripting language. Learn pandas, file handling, API integration, and building basic ETL scripts in Python.",
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Extract data from REST APIs with the requests library',
      'Process CSVs, JSON, and Parquet files with pandas',
      'Transform and clean messy data with pandas operations',
      'Write reusable ETL functions with proper error handling',
      'Load transformed data to databases with SQLAlchemy',
    ],
  },
  {
    slug: 'de-data-modeling',
    title: 'Data Modeling Fundamentals',
    description:
      'Good data models enable fast analytics. Learn the dimensional model, star and snowflake schemas, slowly changing dimensions, and how to model for analytical queries.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Distinguish OLTP (transactional) vs OLAP (analytical) modeling approaches',
      'Design a star schema with fact tables and dimension tables',
      'Apply Slowly Changing Dimensions (SCD Type 1, 2, 3) for historical tracking',
      'Model a data warehouse for a common business domain (e-commerce, SaaS)',
      'Understand grain: choosing the right level of detail for fact tables',
    ],
  },
  {
    slug: 'de-etl-basics',
    title: 'ETL & ELT Fundamentals',
    description:
      'ETL is the backbone of data pipelines. Learn the Extract, Transform, Load pattern, modern ELT with cloud data warehouses, and batch vs streaming approaches.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the ETL pattern: extract from sources, transform, load to target',
      'Compare ETL vs ELT: when to transform before or after loading',
      'Design a batch ETL pipeline with idempotent, restartable steps',
      'Identify common ETL anti-patterns: direct database queries, untested pipelines',
      'Choose between batch and streaming based on data freshness requirements',
    ],
  },
  {
    slug: 'de-cloud-data-warehouse',
    title: 'Cloud Data Warehouses',
    description:
      'Cloud data warehouses (Snowflake, BigQuery, Redshift) are the analytical query engine. Learn their architecture, loading patterns, and query optimization.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the shared-nothing MPP architecture of cloud data warehouses',
      'Load data into Snowflake or BigQuery with COPY commands and batch loads',
      'Optimize warehouse costs with clustering keys, partitioning, and cache usage',
      'Compare Snowflake, BigQuery, and Redshift for different workloads',
      'Write efficient analytical SQL for columnar storage engines',
    ],
  },
  {
    slug: 'de-file-formats',
    title: 'Data File Formats',
    description:
      'The file format you choose dramatically affects performance and cost. Learn CSV, JSON, Avro, Parquet, and ORC — when to use each and why Parquet dominates analytics.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare row-based (CSV, Avro) vs columnar (Parquet, ORC) formats',
      'Explain Parquet compression, predicate pushdown, and column pruning',
      'Use Avro for schema evolution with backward and forward compatibility',
      'Choose the right format based on read pattern, schema stability, and tooling',
      'Convert between formats using pandas, Spark, or DuckDB',
    ],
  },
  {
    slug: 'de-data-lake-basics',
    title: 'Data Lakes & Object Storage',
    description:
      'Data lakes store raw data at massive scale. Learn S3-based data lake architecture, partitioning, Hive metastore, and the medallion architecture (bronze/silver/gold).',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the data lake concept: schema-on-read vs schema-on-write',
      'Design S3 folder structures with effective partitioning strategies',
      'Apply the medallion architecture: bronze (raw), silver (cleaned), gold (aggregated)',
      'Register tables in the Hive Metastore or AWS Glue Catalog',
      'Query a data lake with Athena, BigQuery external tables, or DuckDB',
    ],
  },
  {
    slug: 'de-data-quality',
    title: 'Data Quality Fundamentals',
    description:
      'Bad data leads to bad decisions. Learn data quality dimensions, validation techniques, profiling tools, and how to build data contracts between teams.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define data quality dimensions: completeness, accuracy, consistency, timeliness',
      'Profile datasets to identify nulls, outliers, and distribution anomalies',
      'Write data validation checks with Great Expectations or dbt tests',
      'Implement data contracts to align producers and consumers on schemas',
      'Build alerting for data quality failures that affect downstream users',
    ],
  },
  {
    slug: 'de-orchestration-basics',
    title: 'Workflow Orchestration Basics',
    description:
      'Data pipelines have dependencies. Learn how orchestration tools (Airflow, Dagster, Prefect) schedule, monitor, and recover data workflows.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why orchestration is needed: dependencies, scheduling, and retries',
      'Define a DAG in Airflow with tasks, dependencies, and schedules',
      'Configure task retries, alerts, and SLA miss notifications',
      'Monitor pipeline runs in the Airflow UI and investigate failures',
      'Compare Airflow, Dagster, and Prefect for different team needs',
    ],
  },
  {
    slug: 'de-api-data-ingestion',
    title: 'API & Database Data Ingestion',
    description:
      'Data lives in APIs and operational databases. Learn how to ingest from REST APIs, webhooks, and databases using CDC and batch extraction strategies.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Extract paginated API data with cursor-based and offset-based pagination',
      'Handle API rate limits with exponential backoff and token bucket strategies',
      'Use Airbyte or Fivetran for managed connector-based data ingestion',
      'Implement incremental extraction from databases using watermark columns',
      'Understand Change Data Capture (CDC) as an alternative to batch extraction',
    ],
  },
  {
    slug: 'de-dbt-basics',
    title: 'dbt Fundamentals',
    description:
      'dbt is the transformation layer of the modern data stack. Learn how dbt brings software engineering practices to SQL: version control, testing, and documentation.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write dbt models as SELECT statements and understand the ref() function',
      'Apply materialization strategies: table, view, incremental, and ephemeral',
      'Write dbt tests: not_null, unique, accepted_values, and relationships',
      'Generate and publish dbt documentation for data consumers',
      'Organize dbt projects with sources, staging, intermediate, and mart layers',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// DATA ENGINEERING — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const DATA_ENGINEERING_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'de-apache-spark',
    title: 'Apache Spark',
    description:
      'Spark is the dominant framework for large-scale data processing. Learn the RDD model, DataFrames, Spark SQL, and how to write efficient Spark jobs for petabyte-scale data.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain the Spark execution model: DAG, stages, tasks, and shuffle',
      'Transform data with Spark DataFrames and Spark SQL',
      'Optimize Spark jobs: partitioning, caching, broadcast joins, and salting',
      'Read and write Parquet, Delta, and Iceberg tables in Spark',
      'Submit Spark jobs to a cluster (YARN, Kubernetes) and monitor in Spark UI',
    ],
  },
  {
    slug: 'de-kafka-streaming',
    title: 'Apache Kafka & Stream Processing',
    description:
      'Kafka enables real-time data streaming at massive scale. Learn Kafka architecture, producers, consumers, Kafka Streams, and building real-time data pipelines.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain Kafka architecture: brokers, topics, partitions, and consumer groups',
      'Configure producers and consumers with correct serialization and offset management',
      'Process Kafka streams with Kafka Streams API or Flink',
      'Design a streaming pipeline for real-time event processing',
      'Handle exactly-once semantics and idempotent processing in Kafka',
    ],
  },
  {
    slug: 'de-airflow-advanced',
    title: 'Advanced Airflow',
    description:
      'Production Airflow at scale. Learn dynamic DAGs, XComs, custom operators, Airflow pools, sensors, and how to architect reliable, maintainable Airflow pipelines.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 45,
    learningObjectives: [
      'Generate dynamic DAGs from config files or database entries',
      'Share data between tasks with XComs and understand their limitations',
      'Write custom operators and sensors for specialized integrations',
      'Manage resource concurrency with Airflow pools and queue prioritization',
      'Structure Airflow projects for large teams with clear ownership',
    ],
  },
  {
    slug: 'de-delta-lake',
    title: 'Delta Lake & Lakehouse Architecture',
    description:
      'Delta Lake brings ACID transactions to data lakes. Learn Delta format, time travel, MERGE operations, and the Lakehouse architecture that unifies lakes and warehouses.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain how Delta Lake adds ACID transactions to object storage',
      'Use time travel to query historical versions of a Delta table',
      'Implement upserts with MERGE INTO for slowly changing dimensions',
      'Optimize Delta tables with OPTIMIZE, ZORDER, and VACUUM',
      'Design a Lakehouse architecture serving both analytics and ML workloads',
    ],
  },
  {
    slug: 'de-data-warehouse-design',
    title: 'Advanced Data Warehouse Design',
    description:
      'Design a warehouse that serves millions of queries. Learn advanced dimensional modeling, hybrid approaches, performance tuning, and multi-tenancy in data warehouses.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply the Kimball vs Inmon approaches to warehouse design',
      'Design a One Big Table (OBT) for high-performance analytical queries',
      'Handle multi-currency, multi-timezone, and multi-language dimensions',
      'Implement Data Vault 2.0 for auditability and agility',
      'Partition and cluster warehouse tables for query cost optimization',
    ],
  },
  {
    slug: 'de-dbt-advanced',
    title: 'Advanced dbt Patterns',
    description:
      'Scale dbt to enterprise-level complexity. Learn macros, packages, snapshots, incremental strategies, testing frameworks, and CI/CD for dbt.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write dbt macros for reusable SQL patterns and DRY transformations',
      'Use dbt packages (dbt_utils, dbt_expectations) to enhance testing',
      'Implement dbt snapshots for type 2 SCD with automatic diffing',
      'Choose incremental strategies: append, merge, delete+insert, and microbatch',
      'Set up dbt CI/CD with slim_ci and deferred state for fast PR runs',
    ],
  },
  {
    slug: 'de-cdc',
    title: 'Change Data Capture',
    description:
      'Capture database changes in real time with CDC. Learn Debezium, log-based CDC, replication slots, and how to stream database changes to Kafka and downstream systems.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain CDC approaches: log-based, query-based, and trigger-based',
      'Set up Debezium with PostgreSQL replication slots to capture WAL events',
      'Route CDC events to Kafka topics and consume them in downstream pipelines',
      'Handle schema changes gracefully in CDC consumers',
      'Design a near-real-time replication pipeline from OLTP to OLAP with CDC',
    ],
  },
  {
    slug: 'de-data-mesh',
    title: 'Data Mesh Architecture',
    description:
      'Data Mesh decentralizes data ownership to domain teams. Learn the four principles, domain-oriented data products, federated governance, and self-serve data infrastructure.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 40,
    learningObjectives: [
      "Explain Data Mesh's four principles: domain ownership, data as a product, self-serve, federated governance",
      'Design a data product with a clearly defined schema, SLA, and owner',
      'Implement federated governance with shared standards and a data catalog',
      'Build a self-serve data platform enabling domain teams to publish data products',
      'Evaluate when Data Mesh is appropriate vs a centralized data team',
    ],
  },
  {
    slug: 'de-data-governance',
    title: 'Data Governance & Cataloging',
    description:
      'Data governance enables trust in data assets. Learn data cataloging, lineage tracking, data discovery, access control, and building a data governance program.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 35,
    learningObjectives: [
      'Register datasets in a data catalog (DataHub, Atlan, or Collibra)',
      'Capture end-to-end data lineage for regulatory compliance',
      'Apply column-level access control for PII and sensitive data',
      'Implement a data classification policy and enforce it with catalog tagging',
      'Build a data governance council to align business and technical stakeholders',
    ],
  },
  {
    slug: 'de-real-time-analytics',
    title: 'Real-Time Analytics',
    description:
      'Analyze data as it arrives. Learn OLAP on streams with Flink SQL, real-time aggregations, materialized views, and tools like Apache Druid and Pinot.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 45,
    learningObjectives: [
      'Aggregate streaming events with Flink SQL tumbling, sliding, and session windows',
      'Query real-time OLAP with Apache Druid for sub-second analytics at scale',
      'Build a lambda architecture combining real-time and batch processing',
      'Design a kappa architecture that unifies stream and batch with Kafka',
      'Handle out-of-order events with watermarks and late data strategies',
    ],
  },
  {
    slug: 'de-monitoring-data-pipelines',
    title: 'Monitoring Data Pipelines',
    description:
      'Silent data pipeline failures are dangerous. Learn data observability, freshness monitoring, schema drift detection, and building SLO-based alerting for data.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define data SLOs: freshness, completeness, and accuracy targets',
      'Monitor pipeline run times, record counts, and anomaly detection',
      'Detect schema drift and notify consumers before breaking changes ship',
      'Implement data observability with Monte Carlo, Soda, or Great Expectations',
      'Build a data pipeline health dashboard for engineering and business teams',
    ],
  },
  {
    slug: 'de-feature-store',
    title: 'Feature Stores',
    description:
      'Feature stores serve ML features at training and serving time consistently. Learn Feast, Tecton, and how feature stores solve the training-serving skew problem.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain the training-serving skew problem and how feature stores solve it',
      'Define feature groups and compute features offline with Feast',
      'Serve features online at low latency for ML model inference',
      'Version features and track which models use which feature versions',
      'Design a feature store that serves both batch and real-time features',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// DATA ENGINEERING — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const DATA_ENGINEERING_ADVANCED: TopicConfig[] = [
  {
    slug: 'de-spark-optimization',
    title: 'Advanced Spark Optimization',
    description:
      'Squeeze maximum performance from Spark clusters. Learn Adaptive Query Execution, shuffle optimization, skew handling, cost-based optimizer, and memory tuning.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 55,
    learningObjectives: [
      'Enable and configure Adaptive Query Execution (AQE) for automatic optimization',
      'Handle data skew with salting, skew hints, and custom partitioning',
      'Tune Spark memory: executor memory, memory fractions, and GC settings',
      'Optimize wide transformations: shuffle partitions and join strategies',
      'Profile Spark jobs with the Event Log and Spark History Server',
    ],
  },
  {
    slug: 'de-lakehouse-table-formats',
    title: 'Lakehouse Table Formats: Delta, Iceberg, Hudi',
    description:
      'Compare open table formats. Learn Delta Lake, Apache Iceberg, and Apache Hudi — their trade-offs, performance characteristics, and ecosystem compatibility.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 50,
    learningObjectives: [
      'Compare Delta Lake, Iceberg, and Hudi: feature matrix and performance benchmarks',
      'Implement hidden partitioning and partition evolution with Apache Iceberg',
      'Use Hudi Merge-On-Read for low-latency upserts',
      'Query Delta/Iceberg tables from Spark, Trino, Athena, and BigQuery',
      'Migrate a Parquet-based data lake to an Iceberg table format incrementally',
    ],
  },
  {
    slug: 'de-stream-processing-advanced',
    title: 'Advanced Stream Processing with Flink',
    description:
      'Apache Flink is the gold standard for stateful stream processing. Learn Flink state management, checkpointing, event time semantics, and production operations.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 55,
    learningObjectives: [
      'Implement stateful Flink jobs with managed Keyed State and RocksDB backend',
      'Configure checkpointing and savepoints for fault tolerance and zero-downtime upgrades',
      'Handle event time semantics with watermarks and windowing functions',
      'Tune Flink for high-throughput: parallelism, network buffers, and backpressure',
      'Operate a production Flink cluster: monitoring, scaling, and failure recovery',
    ],
  },
  {
    slug: 'de-data-platform-architecture',
    title: 'Data Platform Architecture',
    description:
      'Design a cloud-native data platform that scales from startup to enterprise. Learn multi-zone architecture, metadata management, cost control, and team organization.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 55,
    learningObjectives: [
      'Design a multi-zone data platform with isolation between prod and dev',
      'Build a metadata layer that spans lakes, warehouses, and streaming systems',
      'Implement fine-grained access control across the entire data platform',
      'Optimize data platform costs with storage tiering and compute right-sizing',
      'Organize data platform teams with platform, consumer, and producer roles',
    ],
  },
  {
    slug: 'de-semantic-layer',
    title: 'Semantic Layer & Metrics Store',
    description:
      'Define business metrics once and serve them everywhere. Learn semantic layers (dbt Semantic Layer, Cube, AtScale) and how they create a single source of metric truth.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design a metrics layer that defines revenue, retention, and growth KPIs once',
      'Implement the dbt Semantic Layer with MetricFlow',
      'Serve consistent metrics to BI tools, APIs, and embedded analytics',
      'Handle dimension hierarchies and metric calculations in the semantic layer',
      'Govern metric definitions with change management and documentation',
    ],
  },
  {
    slug: 'de-reverse-etl',
    title: 'Reverse ETL & Operational Analytics',
    description:
      'Bring warehouse insights back to operational tools. Learn Reverse ETL, syncing analytics to Salesforce/Hubspot/Slack, and activating data for business teams.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define Reverse ETL and distinguish it from traditional ETL',
      'Sync warehouse segments to CRM (Salesforce) and marketing (Hubspot) tools',
      'Trigger real-time operational actions from data warehouse computations',
      'Implement Census, Hightouch, or Polytouch for Reverse ETL',
      'Design data activation pipelines that respect data privacy and compliance',
    ],
  },
  {
    slug: 'de-privacy-data-engineering',
    title: 'Privacy-Preserving Data Engineering',
    description:
      'Build data systems that respect privacy. Learn differential privacy, k-anonymity, data masking, tokenization, and privacy-preserving analytics techniques.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply k-anonymity and l-diversity to de-identify datasets for analytics',
      'Implement differential privacy for statistical queries with privacy budgets',
      'Build a data tokenization pipeline for PCI-DSS cardholder data',
      'Apply pseudonymization to separate identifying data from analytical data',
      'Design a privacy-preserving data platform audit trail for compliance',
    ],
  },
  {
    slug: 'de-cost-optimization',
    title: 'Data Platform Cost Optimization',
    description:
      'Data platforms can become expensive. Learn cost monitoring, query optimization, storage tiering, workload management, and how to achieve 10x cost reduction.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 45,
    learningObjectives: [
      'Attribute warehouse costs to teams, queries, and use cases with tagging',
      'Identify and kill expensive queries with query profiling and alerts',
      'Implement storage tiering: hot (SSD), warm (HDD), cold (object storage)',
      'Use workload management to separate query priorities and cost pools',
      'Reduce warehouse compute costs with auto-suspend and query result caching',
    ],
  },
  {
    slug: 'de-real-time-ml-pipelines',
    title: 'Real-Time ML Data Pipelines',
    description:
      'Serve ML models with real-time features. Learn streaming feature engineering, low-latency serving, training data generation, and production MLOps integration.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 50,
    learningObjectives: [
      'Engineer real-time features from Kafka streams for sub-100ms ML serving',
      'Generate training datasets that match the serving feature distribution',
      'Build a dual-write pipeline for consistent online and offline feature serving',
      'Detect and respond to feature drift between training and production',
      'Integrate a real-time feature pipeline with an ML model serving platform',
    ],
  },
  {
    slug: 'de-data-contracts',
    title: 'Data Contracts',
    description:
      'Data contracts formalize agreements between data producers and consumers. Learn schema registries, contract enforcement, and how to prevent breaking changes.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define a data contract: schema, SLA, semantics, and ownership',
      'Enforce contracts with Confluent Schema Registry for Kafka events',
      'Implement contract testing that fails CI when breaking changes are detected',
      'Version data contracts with backward and forward compatibility rules',
      'Build a contract registry that serves as a data catalog for event schemas',
    ],
  },
  {
    slug: 'de-multi-cloud-data',
    title: 'Multi-Cloud Data Architecture',
    description:
      'Data lives in multiple clouds. Learn cross-cloud data replication, federated query engines, data sharing without copying, and avoiding cloud lock-in.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design a multi-cloud data architecture spanning AWS, GCP, and Azure',
      'Use federated query engines (Trino, BigQuery Omni) to query data across clouds',
      'Share data without copying with Snowflake Data Sharing or Delta Sharing',
      'Replicate critical data across clouds for disaster recovery',
      'Evaluate egress costs and design data locality strategies to minimize them',
    ],
  },
  {
    slug: 'de-case-study',
    title: 'Data Platform Case Study',
    description:
      'Design a complete data platform for a high-growth company. Synthesize ingestion, transformation, serving, quality, governance, and cost into a coherent architecture.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 55,
    learningObjectives: [
      'Design a data platform for a fintech company processing 10B events/day',
      'Choose ingestion, storage, transformation, and serving technologies with rationale',
      'Define the data team structure and ownership model for the platform',
      'Plan data quality SLOs, lineage tracking, and governance workflows',
      'Present the architecture with a cost estimate and a 12-month evolution roadmap',
    ],
  },
];

export const DATA_ENGINEERING_TOPICS: TopicConfig[] = [
  ...DATA_ENGINEERING_BEGINNER,
  ...DATA_ENGINEERING_INTERMEDIATE,
  ...DATA_ENGINEERING_ADVANCED,
];
