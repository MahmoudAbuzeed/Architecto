import type { TopicConfig } from './topics.config';

export const DDD_TOPICS: TopicConfig[] = [
  {
    slug: 'ddd-fundamentals',
    title: 'DDD Fundamentals & Ubiquitous Language',
    description:
      'Understand Domain-Driven Design — align software models with the business domain using a shared language.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the core idea of DDD: model the domain, not the database',
      'Create a ubiquitous language shared by developers and domain experts',
      'Conduct effective event storming sessions',
      'Identify domain experts and conduct knowledge-crunching conversations',
      'Understand the difference between strategic and tactical DDD',
    ],
  },
  {
    slug: 'ddd-entities-value-objects',
    title: 'Entities, Value Objects & Aggregates',
    description:
      'Model domain concepts with entities (identity), value objects (equality by value), and aggregates.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design Entities with meaningful identity',
      'Create Value Objects that are immutable and compared by value',
      'Define Aggregate roots and their invariants',
      'Enforce aggregate boundaries for transactional consistency',
      'Choose aggregate size: small vs large trade-offs',
    ],
  },
  {
    slug: 'ddd-bounded-contexts',
    title: 'Bounded Contexts',
    description:
      'Divide complex domains into bounded contexts — explicit model boundaries with defined interfaces.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify bounded context boundaries from domain language',
      'Map contexts on a context map: conformist, ACL, shared kernel, etc.',
      'Implement explicit context boundaries in code',
      'Handle integration between bounded contexts',
      'Align microservice boundaries with bounded contexts',
    ],
  },
  {
    slug: 'ddd-domain-events',
    title: 'Domain Events',
    description:
      'Use domain events to communicate between aggregates and bounded contexts.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define domain events as facts about the past',
      'Publish domain events from aggregate roots',
      'Handle domain events in the same bounded context',
      'Use domain events to integrate bounded contexts',
      'Design event schemas with versioning in mind',
    ],
  },
  {
    slug: 'ddd-repositories',
    title: 'Repositories & Domain Services',
    description:
      "Use repositories to abstract persistence and domain services for operations that don't belong to entities.",
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define Repository interface in the domain layer',
      'Implement repositories in the infrastructure layer',
      'Use Domain Services for multi-entity operations',
      'Avoid anemic domain models by keeping behavior in entities',
      'Apply the Unit of Work pattern with repositories',
    ],
  },
  {
    slug: 'ddd-application-services',
    title: 'Application Services & Use Cases',
    description:
      'Orchestrate domain operations with application services (use cases) that coordinate aggregates and repositories.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design application services as thin orchestration layers',
      'Implement use cases that coordinate domain objects',
      'Apply CQRS with application services',
      'Handle cross-cutting concerns (auth, logging) in application services',
      'Test application services with mocked repositories',
    ],
  },
  {
    slug: 'ddd-context-mapping',
    title: 'Strategic Design & Context Mapping',
    description:
      'Map relationships between bounded contexts and design integration strategies.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Draw a context map with all bounded contexts and their relationships',
      'Apply integration patterns: Shared Kernel, Customer/Supplier, Conformist',
      'Design Anti-Corruption Layers (ACL) to protect your model',
      'Apply Open/Host Service for published integrations',
      'Evolve context maps as the domain grows',
    ],
  },
  {
    slug: 'ddd-event-storming',
    title: 'Event Storming Workshops',
    description:
      'Run event storming workshops to collaboratively discover domain models with domain experts.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Facilitate a Big Picture Event Storming session',
      'Run a Process Modelling Event Storming for detailed flows',
      'Identify domain events, commands, actors, and policies',
      'Discover bounded contexts from clustering events',
      'Use event storming output as input for sprint planning',
    ],
  },
  {
    slug: 'ddd-tactical-patterns',
    title: 'Advanced Tactical DDD Patterns',
    description:
      'Apply advanced DDD patterns: specifications, factories, policy objects, and aggregate design heuristics.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the Specification pattern for encapsulating business rules',
      'Use Factory methods for complex aggregate creation',
      'Design Policy objects for business rule encapsulation',
      'Apply aggregate design heuristics from Vernon and Evans',
      'Refactor an anemic domain model to a rich domain model',
    ],
  },
  {
    slug: 'ddd-ddd-microservices',
    title: 'DDD & Microservices',
    description:
      'Apply DDD principles to microservice design — aligning service boundaries with bounded contexts.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map bounded context boundaries to microservice boundaries',
      'Apply anti-corruption layers at service integration points',
      'Design event-driven integration between microservices using DDD events',
      'Handle distributed invariants across microservices',
      'Evaluate when to split and when to keep a monolith',
    ],
  },
  {
    slug: 'ddd-event-sourcing',
    title: 'Event Sourcing for Aggregates',
    description:
      'Persist aggregate state as an append-only stream of domain events instead of current-state rows, and rebuild state by replaying that stream.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Model aggregate mutations as immutable events appended to a per-stream log in an event store such as EventStoreDB or Marten',
      'Rehydrate aggregate state by folding the event stream and apply snapshots to bound replay cost on long-lived streams',
      'Enforce optimistic concurrency using expected-version checks on append to prevent lost updates under concurrent writers',
      'Evolve event schemas safely with upcasting, weak-schema serialization, and explicit version tags to avoid breaking historical replay',
      "Compare event sourcing's audit and temporal-query benefits against its operational costs versus CRUD persistence",
    ],
  },
  {
    slug: 'ddd-cqrs-read-models',
    title: 'CQRS Read Models & Projections',
    description:
      'Separate the write model from denormalized read models built by projecting domain events into query-optimized stores.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build asynchronous projections that subscribe to the event stream and materialize denormalized views in Postgres, Elasticsearch, or Redis',
      'Reason about eventual consistency between write and read sides and surface read-your-writes guarantees with checkpoints or version tokens',
      'Make projections idempotent and replayable by tracking the last-processed event position to recover from crashes and rebuilds',
      'Diagnose and mitigate projection lag and poison-message failures using dead-letter handling and monitoring',
      'Decide when CQRS read/write separation pays off versus when a single shared model is simpler',
    ],
  },
  {
    slug: 'ddd-sagas-process-managers',
    title: 'Sagas & Process Managers',
    description:
      'Coordinate long-running, multi-aggregate business processes across bounded contexts using sagas with compensating actions instead of distributed transactions.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Distinguish choreography-based sagas from orchestration-based process managers and select one based on coupling and observability needs',
      'Design compensating transactions that semantically undo prior steps when a later step in a saga fails',
      'Guarantee at-least-once delivery safely with idempotency keys and the inbox/outbox pattern to avoid duplicate side effects',
      'Persist saga state and handle timeouts, retries, and stuck instances using tools like Temporal or a transactional outbox',
      'Analyze the consistency and isolation trade-offs of sagas relative to two-phase commit',
    ],
  },
  {
    slug: 'ddd-hexagonal-architecture',
    title: 'Hexagonal Architecture & Dependency Inversion',
    description:
      'Structure a DDD application with ports and adapters so the domain core depends on no infrastructure, isolating frameworks, databases, and transports at the edges.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define driving (inbound) and driven (outbound) ports as domain-owned interfaces and implement adapters at the application boundary',
      'Apply the dependency inversion principle so the domain layer points inward and infrastructure depends on domain abstractions',
      'Keep the domain pure by pushing transactions, HTTP, and ORM mapping concerns into adapters rather than entities',
      'Test the domain core in isolation with in-memory fake adapters and reserve integration tests for real adapters',
      'Compare hexagonal, onion, and clean architecture layering and their trade-offs against a layered monolith',
    ],
  },
  {
    slug: 'ddd-aggregate-concurrency',
    title: 'Aggregate Concurrency & Consistency',
    description:
      'Protect aggregate invariants under concurrent access using optimistic and pessimistic strategies, and reason about consistency boundaries across aggregates.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement optimistic concurrency with a version column and detect write conflicts via compare-and-swap on persistence',
      'Apply pessimistic locking with SELECT FOR UPDATE and reason about its deadlock and throughput failure modes',
      'Keep one aggregate per transaction and reach cross-aggregate consistency eventually through domain events',
      'Resolve write conflicts with retry-on-conflict loops or domain-specific merge rules instead of last-writer-wins',
      'Quantify how aggregate sizing affects contention, lock duration, and transaction throughput under load',
    ],
  },
];
