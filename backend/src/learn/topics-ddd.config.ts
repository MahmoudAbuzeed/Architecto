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
];
