import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// BEGINNER — Classic GoF Patterns: the foundational patterns every
//            developer should know and recognize.
// ═══════════════════════════════════════════════════════════════════════

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'dp-singleton',
    title: 'Singleton Pattern',
    description:
      'Ensure a class has only one instance and provide a global access point to it. Singleton solves the problem of shared resource coordination—database connections, configuration objects, and thread pools—where multiple instances would cause conflicts or waste resources.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a thread-safe Singleton with lazy initialization',
      'Identify when Singleton is appropriate vs when it becomes an anti-pattern',
      'Compare Singleton with dependency injection for managing shared state',
      'Recognize real-world Singletons like connection pools and logger instances',
    ],
  },
  {
    slug: 'dp-factory-method',
    title: 'Factory Method Pattern',
    description:
      'Define an interface for creating objects but let subclasses decide which class to instantiate. Factory Method eliminates tight coupling between creator and product classes, making it easy to introduce new types without modifying existing code.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement Factory Method to decouple object creation from usage',
      'Distinguish Factory Method from Simple Factory and Abstract Factory',
      'Apply Factory Method to support multiple output formats or transports',
      'Refactor constructor-heavy code into factory-based designs',
    ],
  },
  {
    slug: 'dp-abstract-factory',
    title: 'Abstract Factory Pattern',
    description:
      'Provide an interface for creating families of related objects without specifying their concrete classes. Abstract Factory is essential when a system must work with multiple product families—like cross-platform UI toolkits or database driver suites.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design an Abstract Factory that produces families of related objects',
      'Apply Abstract Factory to build cross-platform or theme-aware components',
      'Compare Abstract Factory with Factory Method and understand when to use each',
      'Extend an Abstract Factory with new product families without breaking existing code',
    ],
  },
  {
    slug: 'dp-builder',
    title: 'Builder Pattern',
    description:
      'Separate the construction of a complex object from its representation so the same construction process can create different representations. Builder shines when objects have many optional parameters, nested structures, or require multi-step initialization.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a fluent Builder with method chaining for complex object creation',
      'Use a Director to encapsulate common construction sequences',
      'Replace telescoping constructors and large option objects with Builder',
      'Apply Builder to construct configuration objects, queries, and documents',
    ],
  },
  {
    slug: 'dp-prototype',
    title: 'Prototype Pattern',
    description:
      'Create new objects by cloning an existing instance rather than constructing from scratch. Prototype is ideal when object creation is expensive—such as deep-copying complex object graphs or initializing objects from database queries—and you need many similar copies.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement deep and shallow cloning strategies for complex objects',
      'Use a Prototype registry to manage and retrieve pre-configured templates',
      'Identify scenarios where cloning outperforms constructor-based creation',
      'Handle circular references and shared state during object cloning',
    ],
  },
  {
    slug: 'dp-adapter',
    title: 'Adapter Pattern',
    description:
      'Convert the interface of a class into another interface that clients expect. Adapter lets classes work together that couldn\'t otherwise because of incompatible interfaces—essential when integrating third-party libraries, legacy systems, or external APIs.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement class and object adapters to bridge incompatible interfaces',
      'Wrap third-party libraries behind a stable internal interface',
      'Distinguish Adapter from Facade, Proxy, and Decorator patterns',
      'Design adapters that enable seamless swapping of external dependencies',
    ],
  },
  {
    slug: 'dp-decorator',
    title: 'Decorator Pattern',
    description:
      'Attach additional responsibilities to an object dynamically without modifying its class. Decorator provides a flexible alternative to subclassing for extending functionality—used extensively in I/O streams, middleware pipelines, and UI component composition.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement stackable Decorators that wrap and enhance object behavior',
      'Apply Decorator to build middleware chains and composable pipelines',
      'Compare Decorator with inheritance and explain when composition wins',
      'Recognize Decorator usage in real frameworks like Java I/O and Express middleware',
    ],
  },
  {
    slug: 'dp-facade',
    title: 'Facade Pattern',
    description:
      'Provide a simplified, unified interface to a complex subsystem. Facade reduces coupling between client code and intricate internal components—common in SDK design, service layers, and any scenario where you want to hide complexity behind a clean API.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design a Facade that simplifies interaction with a multi-component subsystem',
      'Apply Facade to create clean service layers over complex business logic',
      'Distinguish Facade from Adapter, Mediator, and Abstract Factory',
      'Decide when a Facade adds value vs when it hides too much detail',
    ],
  },
  {
    slug: 'dp-observer',
    title: 'Observer Pattern',
    description:
      'Define a one-to-many dependency so that when one object changes state, all its dependents are notified automatically. Observer is the backbone of event systems, reactive UIs, pub/sub messaging, and any scenario requiring loose coupling between producers and consumers.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement the Observer pattern with subscribe, unsubscribe, and notify mechanics',
      'Apply Observer to build event emitters and reactive data bindings',
      'Handle common pitfalls like memory leaks from forgotten subscriptions',
      'Compare Observer with Pub/Sub and Mediator patterns',
      'Recognize Observer in frameworks like React state, Node.js EventEmitter, and RxJS',
    ],
  },
  {
    slug: 'dp-strategy',
    title: 'Strategy Pattern',
    description:
      'Define a family of algorithms, encapsulate each one, and make them interchangeable at runtime. Strategy lets you swap sorting methods, pricing rules, authentication schemes, or any behavior without modifying the context class.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement interchangeable algorithms using the Strategy pattern',
      'Apply Strategy to replace complex conditional logic with polymorphism',
      'Configure strategies at runtime via dependency injection or configuration',
      'Compare Strategy with Template Method and State patterns',
    ],
  },
  {
    slug: 'dp-template-method',
    title: 'Template Method Pattern',
    description:
      'Define the skeleton of an algorithm in a base class and let subclasses override specific steps without changing the overall structure. Template Method is perfect for workflows with fixed sequences but variable implementations—like data processing pipelines and test frameworks.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a Template Method that defines invariant algorithm steps',
      'Use hook methods to allow optional customization by subclasses',
      'Apply Template Method to standardize workflows like ETL and report generation',
      'Compare Template Method with Strategy pattern and know when to prefer each',
    ],
  },
  {
    slug: 'dp-iterator',
    title: 'Iterator Pattern',
    description:
      'Provide a way to access elements of a collection sequentially without exposing its underlying representation. Iterator decouples traversal logic from data structures, enabling uniform iteration over arrays, trees, graphs, and custom collections.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement custom iterators for non-trivial data structures like trees and graphs',
      'Use the Iterator protocol in JavaScript/TypeScript with Symbol.iterator',
      'Build lazy iterators and generators for memory-efficient traversal',
      'Combine iterators with other patterns like Composite for recursive structures',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// INTERMEDIATE — More GoF + Architectural: patterns for managing
//                complex interactions, state, and system structure.
// ═══════════════════════════════════════════════════════════════════════

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'dp-composite',
    title: 'Composite Pattern',
    description:
      'Compose objects into tree structures to represent part-whole hierarchies. Composite lets clients treat individual objects and compositions uniformly—essential for UI component trees, file systems, organizational charts, and recursive data structures.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a Composite structure with leaf and composite nodes sharing a common interface',
      'Implement recursive operations like render, calculate, and search over tree hierarchies',
      'Apply Composite to model file systems, menu structures, and UI component trees',
      'Handle child management and type safety in Composite hierarchies',
    ],
  },
  {
    slug: 'dp-bridge',
    title: 'Bridge Pattern',
    description:
      'Decouple an abstraction from its implementation so that the two can vary independently. Bridge prevents a combinatorial explosion of classes when you have multiple dimensions of variation—like shapes with different renderers or platforms with different APIs.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Separate abstraction hierarchies from implementation hierarchies using Bridge',
      'Apply Bridge to avoid class explosion when combining multiple dimensions of variation',
      'Implement platform-independent abstractions with pluggable backends',
      'Distinguish Bridge from Adapter and understand when each is appropriate',
    ],
  },
  {
    slug: 'dp-proxy',
    title: 'Proxy Pattern',
    description:
      'Provide a surrogate or placeholder for another object to control access to it. Proxy enables lazy loading, access control, logging, and caching transparently—used in virtual proxies, protection proxies, and remote proxies across distributed systems.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement virtual, protection, and caching proxies for different use cases',
      'Apply Proxy for lazy initialization of expensive resources like images and connections',
      'Use JavaScript/TypeScript Proxy objects for dynamic property interception',
      'Distinguish Proxy from Decorator and Adapter patterns',
      'Design remote proxies for transparent access to distributed objects',
    ],
  },
  {
    slug: 'dp-command',
    title: 'Command Pattern',
    description:
      'Encapsulate a request as an object, allowing you to parameterize clients, queue requests, log operations, and support undo/redo. Command is the foundation of task queues, macro recording, transactional systems, and GUI action frameworks.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement Command objects with execute, undo, and redo methods',
      'Build a command history stack for full undo/redo support',
      'Apply Command to decouple UI actions from business logic',
      'Design macro commands that compose multiple operations into one',
      'Use Command for request queuing and deferred execution',
    ],
  },
  {
    slug: 'dp-mediator',
    title: 'Mediator Pattern',
    description:
      'Define an object that encapsulates how a set of objects interact, promoting loose coupling by preventing objects from referring to each other directly. Mediator centralizes complex communication logic—ideal for chat rooms, air traffic control, and form validation orchestration.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a Mediator that coordinates communication between multiple colleagues',
      'Refactor tightly coupled object networks into mediator-based designs',
      'Apply Mediator to orchestrate complex UI interactions and workflow steps',
      'Compare Mediator with Observer and distinguish centralized vs distributed communication',
    ],
  },
  {
    slug: 'dp-state',
    title: 'State Pattern',
    description:
      'Allow an object to alter its behavior when its internal state changes, appearing to change its class. State eliminates sprawling switch/if-else chains for state-dependent behavior—used in workflow engines, game characters, TCP connections, and order processing.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement State objects that encapsulate behavior for each distinct state',
      'Design state transitions that are explicit, validated, and auditable',
      'Refactor complex conditional logic into clean State pattern implementations',
      'Apply State to model real-world workflows like order lifecycles and approval processes',
    ],
  },
  {
    slug: 'dp-chain-of-responsibility',
    title: 'Chain of Responsibility Pattern',
    description:
      'Pass a request along a chain of handlers, where each handler decides either to process the request or pass it to the next handler. This pattern decouples senders from receivers—widely used in middleware stacks, event bubbling, logging frameworks, and approval workflows.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build a handler chain where each handler processes or delegates requests',
      'Apply Chain of Responsibility to implement middleware pipelines',
      'Design flexible chains that can be reordered and extended at runtime',
      'Compare Chain of Responsibility with Decorator and Strategy patterns',
    ],
  },
  {
    slug: 'dp-flyweight',
    title: 'Flyweight Pattern',
    description:
      'Use sharing to support large numbers of fine-grained objects efficiently by separating intrinsic (shared) state from extrinsic (context-specific) state. Flyweight dramatically reduces memory usage in scenarios like text rendering, game particle systems, and icon caching.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 25,
    learningObjectives: [
      'Separate intrinsic and extrinsic state to enable object sharing',
      'Implement a Flyweight factory that manages a pool of shared instances',
      'Apply Flyweight to optimize memory in text editors, maps, and game engines',
      'Measure and validate memory savings achieved through Flyweight',
    ],
  },
  {
    slug: 'dp-visitor',
    title: 'Visitor Pattern',
    description:
      'Represent an operation to be performed on elements of an object structure, letting you define new operations without changing the element classes. Visitor is powerful for compilers, document processors, and any system that needs to perform many distinct operations over a stable object hierarchy.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement the Visitor pattern with double dispatch for type-safe operations',
      'Add new operations to an object structure without modifying existing classes',
      'Apply Visitor to AST traversal, report generation, and serialization',
      'Understand the trade-offs: easy to add operations, hard to add element types',
    ],
  },
  {
    slug: 'dp-memento',
    title: 'Memento Pattern',
    description:
      'Capture and externalize an object\'s internal state so it can be restored later, without violating encapsulation. Memento is essential for undo systems, checkpoint/restore functionality, state snapshots, and transactional rollback in editors and games.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement Memento to capture and restore object state without breaking encapsulation',
      'Build a caretaker that manages memento history for undo/redo functionality',
      'Apply Memento to implement checkpointing in editors and transactional systems',
      'Handle memory management when storing many state snapshots',
    ],
  },
  {
    slug: 'dp-interpreter',
    title: 'Interpreter Pattern',
    description:
      'Define a grammar for a language and an interpreter that uses the representation to interpret sentences. Interpreter is used for DSLs, rule engines, expression evaluators, and configuration languages where you need to parse and execute structured expressions.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a grammar and build an abstract syntax tree for a simple DSL',
      'Implement terminal and non-terminal expression classes for interpretation',
      'Apply Interpreter to build rule engines and expression evaluators',
      'Recognize when Interpreter is appropriate vs using a parser generator',
    ],
  },
  {
    slug: 'dp-mvc-mvp-mvvm',
    title: 'MVC, MVP & MVVM Patterns',
    description:
      'Compare the three dominant UI architectural patterns for separating concerns in application design. Understand how Model-View-Controller, Model-View-Presenter, and Model-View-ViewModel each handle data flow, user input, and view updates in different frameworks and platforms.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the roles and responsibilities in MVC, MVP, and MVVM architectures',
      'Compare data flow and binding strategies across all three patterns',
      'Identify which pattern fits best for web, mobile, and desktop applications',
      'Refactor a tightly coupled UI into a clean separation-of-concerns architecture',
      'Recognize MVC in Rails/Django, MVP in Android, and MVVM in React/Vue/Angular',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// ADVANCED — Enterprise & Distributed Patterns: patterns for building
//            large-scale, maintainable, and resilient systems.
// ═══════════════════════════════════════════════════════════════════════

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'dp-repository',
    title: 'Repository Pattern',
    description:
      'Mediate between the domain and data mapping layers using a collection-like interface for accessing domain objects. Repository abstracts data persistence, enabling clean domain logic, testability with in-memory fakes, and the ability to swap storage backends without touching business rules.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a Repository interface that abstracts data access from domain logic',
      'Build in-memory and database-backed repository implementations for testing and production',
      'Apply Repository with Unit of Work for transactional consistency',
      'Distinguish Repository from DAO and Active Record patterns',
    ],
  },
  {
    slug: 'dp-unit-of-work',
    title: 'Unit of Work Pattern',
    description:
      'Maintain a list of objects affected by a business transaction and coordinate writing out changes as a single atomic operation. Unit of Work ensures consistency when multiple entities are modified together—critical for ORM-based applications and complex domain operations.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a Unit of Work that tracks new, modified, and deleted entities',
      'Coordinate commits and rollbacks across multiple repositories in one transaction',
      'Apply Unit of Work with Repository pattern for clean transactional boundaries',
      'Recognize Unit of Work implementations in ORMs like Prisma, Hibernate, and Entity Framework',
    ],
  },
  {
    slug: 'dp-cqrs',
    title: 'CQRS Pattern',
    description:
      'Separate read and write operations into distinct models, allowing each to be optimized, scaled, and evolved independently. CQRS is essential for systems with asymmetric read/write loads, complex domain logic, or requirements for different data projections.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design separate command and query models with independent data stores',
      'Implement command handlers that validate and execute write operations',
      'Build optimized read models and projections for different query patterns',
      'Handle eventual consistency between write and read sides',
      'Decide when CQRS adds value vs unnecessary complexity',
    ],
  },
  {
    slug: 'dp-event-sourcing',
    title: 'Event Sourcing Pattern',
    description:
      'Store the state of a system as a sequence of immutable events rather than mutable current state. Event Sourcing provides a complete audit trail, temporal queries, and the ability to rebuild state—used in financial systems, collaborative editing, and event-driven architectures.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design an event store that captures all state changes as immutable domain events',
      'Rebuild current state by replaying events from the event log',
      'Implement snapshots to optimize event replay for long-lived aggregates',
      'Combine Event Sourcing with CQRS for scalable read/write separation',
      'Handle event schema evolution and versioning over time',
    ],
  },
  {
    slug: 'dp-saga',
    title: 'Saga Pattern',
    description:
      'Manage distributed transactions across multiple services using a sequence of local transactions with compensating actions for rollback. Saga replaces traditional two-phase commit in microservices, enabling eventual consistency without distributed locks.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design choreography-based Sagas using domain events between services',
      'Implement orchestration-based Sagas with a central coordinator',
      'Write compensating transactions that safely undo partial operations',
      'Handle failure scenarios, retries, and idempotency in Saga steps',
      'Choose between choreography and orchestration based on system complexity',
    ],
  },
  {
    slug: 'dp-circuit-breaker',
    title: 'Circuit Breaker Pattern',
    description:
      'Prevent cascading failures in distributed systems by wrapping calls to external services in a circuit breaker that trips when failures exceed a threshold. Circuit Breaker enables fast failure, graceful degradation, and automatic recovery—essential for resilient microservice communication.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a Circuit Breaker with closed, open, and half-open states',
      'Configure failure thresholds, timeout windows, and recovery probes',
      'Combine Circuit Breaker with retry policies, bulkheads, and fallback strategies',
      'Apply Circuit Breaker to HTTP clients, database connections, and message consumers',
    ],
  },
  {
    slug: 'dp-service-locator',
    title: 'Service Locator Pattern',
    description:
      'Provide a centralized registry where components look up dependencies at runtime. While often contrasted with Dependency Injection, Service Locator is still valuable in plugin systems, legacy codebases, and scenarios where compile-time wiring isn\'t feasible.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a Service Locator registry with registration and resolution',
      'Compare Service Locator with Dependency Injection and their trade-offs',
      'Identify when Service Locator is appropriate despite its testability drawbacks',
      'Refactor Service Locator usage to Dependency Injection for improved testability',
    ],
  },
  {
    slug: 'dp-dependency-injection',
    title: 'Dependency Injection Container',
    description:
      'Invert the control of dependency creation by having a container assemble and inject dependencies into components. DI containers are the backbone of modern frameworks like NestJS, Spring, and Angular—enabling loose coupling, testability, and modular architecture.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement constructor, setter, and interface injection strategies',
      'Design a DI container with registration, resolution, and lifecycle management',
      'Configure scoped, singleton, and transient dependency lifetimes',
      'Apply DI to achieve Inversion of Control in real-world frameworks',
      'Test components in isolation using DI with mock and stub dependencies',
    ],
  },
  {
    slug: 'dp-plugin-architecture',
    title: 'Plugin Architecture',
    description:
      'Design systems that can be extended with new functionality through plugins without modifying core code. Plugin Architecture enables open/closed principle at the system level—used in IDEs, build tools, CMS platforms, and any extensible software product.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a plugin API with well-defined extension points and lifecycle hooks',
      'Implement plugin discovery, loading, and dependency resolution',
      'Enforce plugin isolation and sandboxing for security and stability',
      'Apply Plugin Architecture patterns from VSCode, Webpack, and WordPress',
      'Handle plugin versioning, conflicts, and graceful degradation',
    ],
  },
  {
    slug: 'dp-reactive-patterns',
    title: 'Reactive Patterns',
    description:
      'Build responsive, resilient, and elastic systems using reactive programming principles. Reactive Patterns—including Observable streams, backpressure handling, and reactive manifesto principles—are essential for real-time data processing, UI state management, and event-driven backends.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement Observable streams with operators for transformation, filtering, and combination',
      'Apply backpressure strategies to handle fast producers and slow consumers',
      'Design reactive pipelines for real-time data processing and UI updates',
      'Compare reactive programming with traditional callback and promise-based approaches',
      'Use reactive patterns in frameworks like RxJS, Reactor, and Akka Streams',
    ],
  },
  {
    slug: 'dp-actor-model',
    title: 'Actor Model',
    description:
      'Model concurrent computation using actors—lightweight isolated entities that communicate exclusively through asynchronous messages. The Actor Model eliminates shared state and locks, making it ideal for highly concurrent systems, IoT platforms, and distributed real-time applications.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design actor systems with message passing, mailboxes, and supervision hierarchies',
      'Implement fault tolerance using supervisor strategies and actor restarts',
      'Apply the Actor Model to build concurrent systems without shared mutable state',
      'Compare Actor Model with thread-based concurrency and CSP (communicating sequential processes)',
    ],
  },
  {
    slug: 'dp-ddd-patterns',
    title: 'Domain-Driven Design Patterns',
    description:
      'Apply strategic and tactical DDD patterns to model complex business domains effectively. Bounded Contexts, Aggregates, Value Objects, Domain Events, and Anti-Corruption Layers help teams build software that accurately reflects business processes and scales with organizational complexity.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define Bounded Contexts and design Context Maps for complex domains',
      'Implement Aggregates, Entities, and Value Objects with proper invariant enforcement',
      'Use Domain Events to communicate between Bounded Contexts',
      'Apply Anti-Corruption Layers to integrate with legacy or external systems',
      'Design a Ubiquitous Language that aligns code with business terminology',
    ],
  },
];

// ─── Exports ────────────────────────────────────────────────────────

export const DESIGN_PATTERNS_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
