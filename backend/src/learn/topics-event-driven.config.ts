import type { TopicConfig } from './topics.config';

export const EVENT_DRIVEN_TOPICS: TopicConfig[] = [
  {
    slug: 'eda-fundamentals',
    title: 'Event-Driven Architecture Fundamentals',
    description:
      'Understand events, commands, and queries — the building blocks of event-driven systems.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish events, commands, and queries in EDA',
      'Explain how EDA decouples producers from consumers',
      'Understand synchronous vs asynchronous communication trade-offs',
      'Identify use cases where EDA excels',
      'Describe the event-driven vs request-response mental model',
    ],
  },
  {
    slug: 'eda-event-sourcing',
    title: 'Event Sourcing',
    description:
      'Store application state as a sequence of immutable events — derive current state by replaying the event log.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 35,
    learningObjectives: [
      "Explain event sourcing and why it's different from CRUD",
      'Design an event store and event schema',
      'Rebuild application state by replaying events',
      'Apply snapshotting to avoid replaying millions of events',
      'Understand the benefits: audit log, temporal queries, event replay',
    ],
  },
  {
    slug: 'eda-cqrs',
    title: 'CQRS: Command Query Responsibility Segregation',
    description:
      'Separate read and write models to optimize each independently.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the CQRS pattern and its benefits',
      'Design separate command and query models',
      'Build a read model (projection) from events',
      'Handle eventual consistency in CQRS systems',
      'Combine CQRS with Event Sourcing (ES+CQRS)',
    ],
  },
  {
    slug: 'eda-sagas',
    title: 'Sagas & Long-Running Processes',
    description:
      'Coordinate multi-step business processes across services with the Saga pattern.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the Saga pattern for distributed workflows',
      'Compare choreography-based vs orchestration-based Sagas',
      'Design a Saga for an e-commerce order process',
      'Implement compensating transactions for rollback',
      'Handle Saga failure modes and idempotency',
    ],
  },
  {
    slug: 'eda-choreography-orchestration',
    title: 'Choreography vs Orchestration',
    description:
      'Choose between decentralized choreography and centralized orchestration for workflow coordination.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain choreography: services react to events independently',
      'Explain orchestration: a central process coordinator',
      'Compare the trade-offs: complexity, debuggability, coupling',
      'Apply choreography for loosely coupled workflows',
      'Use Temporal or AWS Step Functions for orchestration',
    ],
  },
  {
    slug: 'eda-event-schema',
    title: 'Event Schema Design & Evolution',
    description:
      'Design robust event schemas that can evolve over time without breaking consumers.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a canonical event envelope (id, type, source, timestamp, payload)',
      'Apply schema versioning strategies: compatible vs breaking changes',
      'Use Avro or Protobuf for efficient, evolvable event serialization',
      'Register and govern schemas with Confluent Schema Registry',
      'Handle schema migration in event-sourced systems',
    ],
  },
  {
    slug: 'eda-outbox-pattern',
    title: 'Transactional Outbox Pattern',
    description:
      'Reliably emit events in distributed systems without dual-write failures using the Outbox pattern.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the dual-write problem in EDA',
      'Implement the Transactional Outbox pattern',
      'Use Change Data Capture (CDC) with Debezium for reliable event publishing',
      'Ensure at-least-once delivery with idempotent consumers',
      'Monitor the outbox processor and handle failures',
    ],
  },
  {
    slug: 'eda-eventual-consistency',
    title: 'Eventual Consistency in Practice',
    description:
      'Design systems that are eventually consistent — handling stale reads, compensating actions, and UX patterns.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain eventual consistency and its implications for UX',
      'Design read models that tolerate stale data gracefully',
      'Implement optimistic UI for async systems',
      'Handle causally consistent reads in distributed read models',
      'Measure and monitor consistency lag in production',
    ],
  },
  {
    slug: 'eda-testing',
    title: 'Testing Event-Driven Systems',
    description:
      'Test event-driven architectures — unit testing handlers, integration testing with in-memory queues, and contract tests.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Unit test event handlers in isolation',
      'Integration test event flows with in-memory brokers (LocalStack)',
      'Apply consumer-driven contract tests (Pact) for event contracts',
      'Test Saga state machines with given-when-then scenarios',
      'Detect event ordering bugs with property-based testing',
    ],
  },
  {
    slug: 'eda-production',
    title: 'Running EDA in Production',
    description:
      'Operate event-driven systems reliably — dead letter queues, poison messages, monitoring, and debugging.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up dead letter queues for failed event processing',
      'Handle poison messages without blocking the queue',
      'Monitor event lag, throughput, and error rates',
      'Debug event flows with distributed tracing',
      'Replay events to rebuild read models or fix bugs',
    ],
  },
  {
    slug: 'eda-kafka-internals',
    title: 'Kafka Internals: Partitions, Offsets & Consumer Groups',
    description:
      'Dive into how Apache Kafka durably stores and distributes events across partitions, brokers, and consumer groups.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how partitions, the partition leader, and ISR replicas provide durability and ordering',
      'Choose partition keys that balance throughput against per-key ordering guarantees',
      'Reason about consumer group rebalancing, partition assignment strategies, and the impact of cooperative-sticky rebalancing',
      'Tune offset commit semantics (auto vs manual) and retention to control redelivery and storage cost',
      "Compare acks=all, min.insync.replicas, and idempotent producers to understand Kafka's delivery guarantees",
    ],
  },
  {
    slug: 'eda-idempotency-exactly-once',
    title: 'Idempotency & Exactly-Once Semantics',
    description:
      'Build consumers that tolerate duplicate and reordered deliveries, and understand what exactly-once processing really guarantees.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish at-most-once, at-least-once, and effectively-exactly-once delivery and when each is achievable',
      'Implement idempotent consumers using deduplication keys and an idempotency store',
      'Apply the inbox pattern to atomically record processed message IDs alongside state changes',
      "Explain how Kafka transactions and the transactional outbox combine for end-to-end exactly-once",
      'Detect and recover from duplicate side effects in non-idempotent downstream systems',
    ],
  },
  {
    slug: 'eda-stream-processing',
    title: 'Stream Processing & Stateful Operators',
    description:
      'Process unbounded event streams with windowing, joins, and aggregations using engines like Kafka Streams and Flink.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Differentiate event time from processing time and handle late and out-of-order events with watermarks',
      'Implement tumbling, sliding, and session windows for streaming aggregations',
      'Maintain fault-tolerant operator state with changelog-backed state stores and checkpointing',
      'Perform stream-stream and stream-table joins while bounding state growth',
      'Compare Kafka Streams, Apache Flink, and ksqlDB for stateful stream processing workloads',
    ],
  },
  {
    slug: 'eda-event-carried-state',
    title: 'Event-Carried State Transfer vs Event Notification',
    description:
      'Decide how much data an event should carry — thin notifications versus fat state-transfer events — and the coupling each implies.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Contrast event notification, event-carried state transfer, and event sourcing as integration styles',
      'Evaluate the trade-off between callback coupling and payload duplication for each style',
      'Design fat events that let consumers maintain local read replicas without querying the source',
      'Mitigate stale local state with version stamps and reconciliation strategies',
      'Choose an integration style based on consumer count, data freshness needs, and source-system load',
    ],
  },
  {
    slug: 'eda-backpressure-flow-control',
    title: 'Backpressure & Flow Control in Event Pipelines',
    description:
      'Prevent fast producers from overwhelming slow consumers using backpressure, buffering, and load-shedding strategies.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify backpressure failure modes: unbounded queues, memory exhaustion, and cascading latency',
      'Apply pull-based consumption and bounded buffers to bound in-flight work',
      'Implement load shedding and rate limiting to protect downstream systems under overload',
      'Use Reactive Streams demand signaling to propagate backpressure across pipeline stages',
      'Tune consumer concurrency, prefetch, and max.poll.records to match downstream throughput',
    ],
  },
];
