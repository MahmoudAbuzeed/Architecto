import type { TopicConfig } from './topics.config';

export const MESSAGING_SYSTEMS_TOPICS: TopicConfig[] = [
  {
    slug: 'msg-fundamentals',
    title: 'Message Queue Fundamentals',
    description:
      'Understand the core concepts of message queues — producers, consumers, brokers, and delivery guarantees.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the producer-broker-consumer model',
      'Distinguish at-most-once, at-least-once, and exactly-once delivery',
      'Explain queue vs topic (pub/sub) patterns',
      'Understand ordering guarantees in message systems',
      'Identify use cases: work queues, event streaming, pub/sub',
    ],
  },
  {
    slug: 'msg-rabbitmq',
    title: 'RabbitMQ',
    description:
      'Build reliable message-based systems with RabbitMQ — exchanges, queues, routing, and dead-letter queues.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up RabbitMQ and connect with Node.js/Python clients',
      'Create exchanges: direct, fanout, topic, headers',
      'Configure dead-letter exchanges for failed messages',
      'Implement message acknowledgment and persistence',
      'Monitor RabbitMQ health with the management plugin',
    ],
  },
  {
    slug: 'msg-kafka-fundamentals',
    title: 'Apache Kafka Fundamentals',
    description:
      "Understand Kafka's distributed log architecture — topics, partitions, brokers, and consumer groups.",
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      "Explain Kafka's append-only log architecture",
      'Produce and consume messages with Kafka clients',
      'Configure topics: partitions, replication factor, retention',
      'Use consumer groups for parallel consumption',
      "Understand Kafka's delivery guarantees and offset management",
    ],
  },
  {
    slug: 'msg-kafka-streams',
    title: 'Kafka Streams & Stream Processing',
    description:
      'Process streams of events in real time with Kafka Streams and Flink.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use Kafka Streams for stateless transformations (filter, map)',
      'Apply stateful operations: aggregations, windowing, joins',
      'Implement exactly-once semantics with Kafka Streams',
      'Use the KTable abstraction for changelog streams',
      'Deploy Flink for complex stream processing pipelines',
    ],
  },
  {
    slug: 'msg-sqs-sns',
    title: 'AWS SQS & SNS',
    description:
      'Build serverless messaging architectures with AWS SQS queues and SNS topics.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create SQS standard and FIFO queues',
      'Configure SNS topics with SQS fan-out subscriptions',
      'Set up dead-letter queues and redrive policies',
      'Apply message filtering with SNS filter policies',
      'Trigger Lambda functions from SQS events',
    ],
  },
  {
    slug: 'msg-nats',
    title: 'NATS for Cloud-Native Messaging',
    description:
      'Use NATS for lightweight, high-performance pub/sub and request-reply messaging in cloud-native systems.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up NATS server and connect clients',
      'Use NATS pub/sub and request-reply patterns',
      'Apply NATS JetStream for persistent, at-least-once delivery',
      'Use NATS KV and Object Store',
      'Compare NATS vs Kafka for different use cases',
    ],
  },
  {
    slug: 'msg-exactly-once',
    title: 'Exactly-Once Semantics',
    description:
      'Achieve exactly-once message processing — idempotent consumers, transactional producers, and deduplication.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why exactly-once is hard in distributed systems',
      'Implement idempotent consumers with deduplication',
      'Use Kafka transactional producer for exactly-once writes',
      'Apply the Outbox pattern for transactional outbox + exactly-once',
      'Test idempotency by replaying messages',
    ],
  },
  {
    slug: 'msg-backpressure',
    title: 'Backpressure & Flow Control',
    description:
      'Handle varying production rates and prevent consumer overload with backpressure mechanisms.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain backpressure and why it matters for system stability',
      'Implement consumer-side backpressure by controlling ack rate',
      'Use topic/queue depth as a signal for scaling consumers',
      'Apply Circuit Breakers to protect downstream systems from overload',
      'Monitor consumer lag as a scaling signal',
    ],
  },
  {
    slug: 'msg-schema-registry',
    title: 'Schema Registry & Compatibility',
    description:
      'Govern message schemas with Confluent Schema Registry — forward, backward, and full compatibility.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Register Avro, JSON Schema, or Protobuf schemas',
      'Apply schema compatibility checks in CI',
      'Evolve schemas backwards-compatibly (add optional fields)',
      'Use the Schema Registry API for schema management',
      'Apply schema validation in producers and consumers',
    ],
  },
  {
    slug: 'msg-operational',
    title: 'Operating Message Systems at Scale',
    description:
      'Run Kafka and RabbitMQ reliably at scale — monitoring, tuning, disaster recovery.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Monitor Kafka with JMX metrics, Prometheus, and Grafana',
      'Tune producer and consumer performance (batch size, linger, fetch size)',
      'Plan Kafka partition count for target throughput',
      'Perform zero-downtime Kafka rolling upgrades',
      'Back up and restore Kafka topics with MirrorMaker 2',
    ],
  },
  {
    slug: 'msg-cdc-debezium',
    title: 'Change Data Capture with Debezium',
    description:
      'Stream database changes into message systems using log-based CDC with Debezium and Kafka Connect, capturing inserts, updates, and deletes from the transaction log.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast log-based CDC against query-based polling and trigger-based capture',
      'Deploy a Debezium source connector reading the PostgreSQL WAL or MySQL binlog',
      'Decode Debezium change-event envelopes (before, after, op, source) into downstream sinks',
      'Handle snapshot-then-stream cutover and connector restarts without data loss',
      'Diagnose replication slot growth, schema-change events, and connector lag failure modes',
    ],
  },
  {
    slug: 'msg-dlq-poison-pill',
    title: 'Dead-Letter Queues & Poison-Pill Handling',
    description:
      'Design retry and dead-letter topologies that isolate unprocessable messages without stalling a partition or queue, and build replay tooling for recovery.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify poison-pill messages that block head-of-line progress on a partition',
      'Design tiered retry topics with exponential backoff and bounded redelivery counts',
      'Route exhausted messages to a dead-letter queue with failure-context headers',
      'Build a replay path that re-injects repaired DLQ messages without duplication',
      'Trade off blocking retries versus parking-lot patterns under throughput pressure',
    ],
  },
  {
    slug: 'msg-event-sourcing-cqrs',
    title: 'Event Sourcing & CQRS over a Log',
    description:
      'Persist state as an append-only event log and derive read models through CQRS projections, treating the broker log as the system of record.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Model aggregate state as an ordered, immutable sequence of domain events',
      'Rebuild current state by folding events and accelerate with periodic snapshots',
      'Project events into denormalized read models under the CQRS split',
      'Enforce optimistic concurrency with expected-version checks on the event stream',
      'Mitigate eventual-consistency lag and idempotency hazards in projection rebuilds',
    ],
  },
  {
    slug: 'msg-pulsar',
    title: 'Apache Pulsar Architecture',
    description:
      "Explore Pulsar's segment-based storage separating compute from storage via BookKeeper, and its multi-tenant, geo-replicated messaging model.",
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the broker/BookKeeper separation of serving from durable segment storage',
      'Compare exclusive, shared, failover, and key_shared subscription modes',
      'Configure tiered storage offloading cold segments to S3 or GCS',
      'Set up geo-replication and multi-tenancy with namespaces and isolation policies',
      'Weigh Pulsar against Kafka on partition rebalancing, scaling, and operational cost',
    ],
  },
  {
    slug: 'msg-transactional-outbox',
    title: 'Transactional Outbox & Idempotent Delivery',
    description:
      'Guarantee atomic state change and event publication by writing events to an outbox table in the same transaction, then relaying them to the broker.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the dual-write problem between a database and a message broker',
      'Persist domain events to an outbox table within the business transaction',
      'Relay outbox rows via a polling publisher or CDC-driven tail',
      'Guarantee at-least-once relay paired with consumer-side idempotency keys',
      'Compare the outbox pattern against listen-to-yourself and two-phase commit trade-offs',
    ],
  },
];
