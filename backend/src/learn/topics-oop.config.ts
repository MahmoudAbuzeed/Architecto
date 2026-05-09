import type { TopicConfig } from './topics.config';

export const OOP_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'oop-classes-objects',
    title: 'Classes & Objects',
    description:
      'Understand the foundation of OOP — classes as blueprints and objects as instances, with constructors, fields, and methods.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define a class with fields, constructors, and methods',
      'Instantiate objects and access their properties and methods',
      'Explain the difference between a class and an object',
      'Use "this" correctly within class methods',
      'Understand how objects are stored in memory (heap vs stack)',
    ],
  },
  {
    slug: 'oop-encapsulation',
    title: 'Encapsulation & Access Control',
    description:
      'Learn to hide internal state and expose behavior through public interfaces using access modifiers.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain what encapsulation is and why it matters',
      'Use private, protected, and public access modifiers correctly',
      'Implement getters and setters (and when NOT to use them)',
      'Apply the principle of information hiding',
      'Identify when exposing internal state creates coupling problems',
    ],
  },
  {
    slug: 'oop-inheritance',
    title: 'Inheritance & Code Reuse',
    description:
      'Use inheritance to model "is-a" relationships and share behavior across related classes.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create subclasses that extend base classes',
      'Use super() to call parent constructors and methods',
      'Override methods in a subclass',
      'Explain the inheritance hierarchy and method resolution order',
      'Recognize when inheritance leads to tight coupling and fragility',
    ],
  },
  {
    slug: 'oop-polymorphism',
    title: 'Polymorphism & Interfaces',
    description:
      'Write code that works with many types through polymorphism — the most powerful OOP concept.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain runtime polymorphism via method overriding',
      'Define and implement interfaces',
      'Use a parent class / interface type to refer to child class instances',
      'Apply polymorphism to write more flexible and extensible code',
      'Distinguish polymorphism from overloading (compile-time polymorphism)',
    ],
  },
  {
    slug: 'oop-abstraction',
    title: 'Abstraction & Abstract Classes',
    description:
      'Hide complex implementation details and expose only what clients need to know.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the concept of abstraction in software design',
      'Create abstract classes with abstract and concrete methods',
      'Decide when to use an abstract class vs an interface',
      'Apply abstraction to reduce cognitive load on callers',
      'Identify leaky abstractions and how to fix them',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'oop-solid-srp-ocp',
    title: 'SOLID: SRP & OCP',
    description:
      'Apply the Single Responsibility Principle and Open/Closed Principle to write maintainable, extensible code.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the Single Responsibility Principle and identify violations',
      'Refactor a class with multiple responsibilities into smaller classes',
      'Apply the Open/Closed Principle using extension points',
      'Use the Strategy and Template Method patterns to achieve OCP',
      'Measure cohesion and coupling as design quality indicators',
    ],
  },
  {
    slug: 'oop-solid-lsp-isp-dip',
    title: 'SOLID: LSP, ISP & DIP',
    description:
      'Complete your SOLID knowledge — Liskov Substitution, Interface Segregation, and Dependency Inversion.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the Liskov Substitution Principle and detect violations',
      'Apply Interface Segregation to break apart fat interfaces',
      'Implement the Dependency Inversion Principle with DI containers',
      'Refactor code to depend on abstractions, not concretions',
      'Explain how SOLID principles relate to each other',
    ],
  },
  {
    slug: 'oop-composition-over-inheritance',
    title: 'Composition Over Inheritance',
    description:
      'Learn why "favor composition over inheritance" leads to more flexible and maintainable designs.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the problems with deep inheritance hierarchies',
      'Refactor inheritance to composition using mixins or delegation',
      'Apply the Decorator pattern as composition in action',
      'Use component-based architecture (as in React or ECS) as a real-world example',
      'Know when inheritance is still the right choice',
    ],
  },
  {
    slug: 'oop-design-patterns-creational',
    title: 'Creational Design Patterns',
    description:
      'Master Singleton, Factory, Abstract Factory, Builder, and Prototype — patterns for object creation.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement the Singleton pattern and explain its drawbacks',
      'Use the Factory Method pattern to decouple object creation',
      'Apply the Builder pattern for complex object construction',
      'Explain the Abstract Factory for creating families of related objects',
      'Use Prototype (clone) for efficient object copying',
    ],
  },
  {
    slug: 'oop-design-patterns-structural',
    title: 'Structural Design Patterns',
    description:
      'Master Adapter, Bridge, Decorator, Facade, and Proxy — patterns for composing objects and classes.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use the Adapter pattern to make incompatible interfaces work together',
      'Apply the Decorator pattern to add behavior without modifying classes',
      'Implement the Facade pattern to simplify complex subsystems',
      'Use the Proxy pattern for lazy loading, caching, and access control',
      'Distinguish structural patterns from each other by intent',
    ],
  },
  // ADVANCED
  {
    slug: 'oop-behavioral-patterns',
    title: 'Behavioral Design Patterns',
    description:
      'Master Observer, Command, Strategy, State, Iterator, and Visitor — patterns for object interaction.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement the Observer pattern for event-driven communication',
      'Use the Command pattern for undo/redo and job queuing',
      'Apply the Strategy pattern for interchangeable algorithms',
      'Model state machines with the State pattern',
      'Use the Visitor pattern for adding operations without modifying classes',
    ],
  },
  {
    slug: 'oop-uml-modeling',
    title: 'UML & Object Modeling',
    description:
      'Communicate designs visually with UML class, sequence, and state diagrams.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Draw UML class diagrams with relationships: association, aggregation, composition, inheritance',
      'Create sequence diagrams to model runtime interactions',
      'Use state diagrams to model object lifecycle',
      'Read and write UML diagrams in code reviews and design documents',
      'Use tools like PlantUML or Mermaid for lightweight UML in docs',
    ],
  },
  {
    slug: 'oop-anti-patterns',
    title: 'OOP Anti-Patterns & Refactoring',
    description:
      'Identify and eliminate common OOP anti-patterns that make codebases hard to maintain.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify God Objects and split them into cohesive classes',
      'Refactor anemic domain models into rich domain objects',
      'Eliminate inappropriate intimacy between classes',
      'Fix divergent change and shotgun surgery code smells',
      "Apply Martin Fowler's refactoring catalog to improve OOP designs",
    ],
  },
];
