import type { TopicConfig } from './topics.config';

export const DISTRIBUTED_SYSTEMS_TOPICS: TopicConfig[] = [
  {
    slug: 'ds-fundamentals',
    title: 'Distributed Systems Fundamentals',
    description:
      'Understand the core challenges of building distributed systems — partial failures, network unreliability, and coordination.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why distributed systems are hard (fallacies of distributed computing)',
      'Define latency, throughput, availability, and consistency',
      'Explain the difference between failure modes in distributed vs centralized systems',
      'Describe the two generals problem and why perfect coordination is impossible',
      'Understand why distributed systems need timeouts and retries',
    ],
  },
  {
    slug: 'ds-cap-theorem',
    title: 'CAP Theorem & PACELC',
    description:
      'Understand the CAP theorem trade-offs and the more nuanced PACELC model.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain CAP theorem: Consistency, Availability, Partition tolerance',
      'Classify real systems (Cassandra=AP, HBase=CP, etc.) with CAP',
      'Explain the PACELC model for latency-consistency trade-offs',
      'Distinguish strong vs eventual consistency',
      'Apply CAP knowledge to system design decisions',
    ],
  },
  {
    slug: 'ds-replication',
    title: 'Data Replication Strategies',
    description:
      'Replicate data across nodes for fault tolerance — single-leader, multi-leader, and leaderless.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare single-leader, multi-leader, and leaderless replication',
      'Explain synchronous vs asynchronous replication',
      'Handle replication lag in applications',
      'Implement read-your-writes consistency for user sessions',
      'Understand conflict resolution in multi-leader setups',
    ],
  },
  {
    slug: 'ds-consensus',
    title: 'Consensus Algorithms: Raft & Paxos',
    description:
      'Understand how distributed systems agree on values — Raft consensus algorithm in depth.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      "Explain the consensus problem and why it's hard",
      'Describe the Raft algorithm: leader election, log replication, safety',
      'Understand Paxos at a high level',
      'Apply consensus to distributed locking and coordination',
      'Identify systems built on Raft: etcd, CockroachDB, TiDB',
    ],
  },
  {
    slug: 'ds-partitioning',
    title: 'Data Partitioning & Sharding',
    description:
      'Distribute data across multiple nodes — hash partitioning, range partitioning, and consistent hashing.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply hash partitioning for even data distribution',
      'Use range partitioning for ordered access patterns',
      'Implement consistent hashing for dynamic node membership',
      'Handle hot partitions (skew) in partitioned systems',
      'Rebalance partitions with minimal data movement',
    ],
  },
  {
    slug: 'ds-vector-clocks',
    title: 'Time, Ordering & Vector Clocks',
    description:
      'Reason about ordering of events in distributed systems without synchronized clocks.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why wall clocks are unreliable in distributed systems',
      'Use Lamport timestamps for happened-before ordering',
      'Track causality with vector clocks',
      'Apply version vectors for conflict detection',
      'Understand TrueTime (Google Spanner) for global ordering',
    ],
  },
  {
    slug: 'ds-transactions',
    title: 'Distributed Transactions',
    description:
      'Coordinate transactions across multiple nodes — 2PC, Saga, and eventual consistency patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain two-phase commit (2PC) and its failure modes',
      'Apply the Saga pattern for distributed transactions without 2PC',
      'Compare choreography and orchestration for Sagas',
      'Handle failures and compensating transactions in Sagas',
      'Use Google Spanner or CockroachDB for serializable distributed transactions',
    ],
  },
  {
    slug: 'ds-crdts',
    title: 'CRDTs: Conflict-Free Replicated Data Types',
    description:
      'Use CRDTs to build eventually consistent systems that automatically resolve conflicts.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      "Explain what a CRDT is and why it's useful",
      'Implement a G-Counter (grow-only counter) CRDT',
      'Use PN-Counter and LWW-Register CRDTs',
      'Apply CRDT sets for collaborative editing',
      'Compare CRDTs to OT (Operational Transformation)',
    ],
  },
  {
    slug: 'ds-gossip-protocols',
    title: 'Gossip Protocols & Cluster Membership',
    description:
      'Use gossip protocols for decentralized cluster membership, failure detection, and information dissemination.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how gossip protocols spread information epidemically',
      'Apply SWIM protocol for failure detection and cluster membership',
      'Implement gossip-based broadcast in a peer-to-peer system',
      'Understand the scalability properties of gossip vs broadcast',
      'Explore gossip usage in Cassandra, Redis Cluster, and DynamoDB',
    ],
  },
  {
    slug: 'ds-observability',
    title: 'Distributed Systems Observability',
    description:
      'Observe and debug distributed systems with distributed tracing, correlation IDs, and structured logs.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Instrument services with OpenTelemetry for distributed tracing',
      'Propagate trace context across service boundaries',
      'Correlate logs and traces with correlation IDs',
      'Debug distributed failures by following the trace',
      'Set up Jaeger or Tempo for trace visualization',
    ],
  },
];
