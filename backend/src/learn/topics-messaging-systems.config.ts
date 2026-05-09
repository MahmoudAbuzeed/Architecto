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
];
