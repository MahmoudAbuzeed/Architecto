import type { TopicConfig } from './topics.config';

export const CLEAN_CODE_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'clean-code-naming',
    title: 'Meaningful Names',
    description:
      'Write code that reads like prose — master naming variables, functions, and classes to reveal intent.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply rules for naming variables to reveal intent, not implementation',
      'Choose names that avoid disinformation and mental mapping',
      'Name functions as verbs and classes as nouns correctly',
      'Use consistent naming conventions across a codebase',
      'Rename common bad names: data, info, temp, x, obj',
    ],
  },
  {
    slug: 'clean-code-functions',
    title: 'Clean Functions',
    description:
      'Write small, focused functions that do one thing well — the fundamental unit of clean code.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the "do one thing" principle to function design',
      'Reduce function argument count and eliminate flag arguments',
      'Avoid side effects and output arguments',
      'Distinguish between commands (void) and queries (return value)',
      'Apply the DRY principle to eliminate duplicated logic',
    ],
  },
  {
    slug: 'clean-code-comments',
    title: 'Comments & Code Documentation',
    description:
      'Write comments that add value — know when to comment, when not to, and how to write self-documenting code.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify redundant comments that just repeat the code',
      'Write intent comments that explain WHY, not WHAT',
      'Use TODO comments appropriately with issue tracking',
      'Write meaningful doc comments for public APIs',
      'Prefer self-documenting code over explanatory comments',
    ],
  },
  {
    slug: 'clean-code-formatting',
    title: 'Code Formatting & Structure',
    description:
      'Format code consistently so the structure communicates intent — vertical formatting, horizontal limits, and team standards.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 15,
    learningObjectives: [
      'Apply newspaper-style vertical ordering (most important code first)',
      'Keep lines within a sensible horizontal limit (80-120 chars)',
      'Use blank lines to separate concepts vertically',
      'Configure Prettier, ESLint, or Black for automated formatting',
      'Enforce formatting standards in CI',
    ],
  },
  {
    slug: 'clean-code-error-handling',
    title: 'Clean Error Handling',
    description:
      'Handle errors in a way that does not obscure logic — use exceptions, not error codes.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Prefer exceptions over returning error codes',
      'Write informative exception messages with context',
      'Avoid catching and swallowing exceptions silently',
      'Use the null object pattern instead of returning null',
      'Apply defensive programming appropriately without over-engineering',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'clean-code-solid-srp',
    title: 'Single Responsibility & Cohesion',
    description:
      'Design classes and modules with one reason to change — maximizing cohesion and minimizing coupling.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain cohesion and coupling as design quality measures',
      'Identify classes violating SRP in a real codebase',
      'Split a God class into cohesive, focused components',
      'Apply the common closure principle for package design',
      'Measure coupling using dependency metrics',
    ],
  },
  {
    slug: 'clean-code-refactoring-techniques',
    title: 'Refactoring Techniques',
    description:
      "Safely transform messy code into clean code using Martin Fowler's refactoring catalog.",
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Extract Method and Extract Class refactorings',
      'Inline variables and methods to reduce indirection',
      'Replace conditionals with polymorphism',
      'Apply Move Method and Move Field to improve cohesion',
      'Perform refactoring safely using automated tests',
    ],
  },
  {
    slug: 'clean-code-smells',
    title: 'Code Smells',
    description:
      'Recognize the 20+ most common code smells and know how to fix each one.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify and fix Long Method, Large Class, Long Parameter List',
      'Refactor Duplicate Code with Extract Method',
      'Fix Divergent Change and Shotgun Surgery smells',
      'Eliminate Feature Envy and Inappropriate Intimacy',
      'Apply refactoring to fix Data Clumps and Primitive Obsession',
    ],
  },
  {
    slug: 'clean-code-dry-kiss-yagni',
    title: 'DRY, KISS & YAGNI Principles',
    description:
      "Apply the three most impactful design principles — Don't Repeat Yourself, Keep It Simple, and You Aren't Gonna Need It.",
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply DRY to eliminate true duplication vs necessary duplication',
      'Distinguish between DRY and wrong abstraction (WET code)',
      'Apply KISS by choosing simpler solutions over clever ones',
      'Apply YAGNI to avoid speculative generality',
      'Balance DRY/KISS/YAGNI when they appear to conflict',
    ],
  },
  {
    slug: 'clean-code-tests',
    title: 'Clean Tests',
    description:
      'Write tests that are readable, fast, independent, and trust-building — tests that document behavior.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the FIRST principles to unit tests',
      'Write tests that read as documentation (Arrange-Act-Assert)',
      'Keep tests DRY with shared fixtures and helpers',
      'Avoid overspecification in tests (test behavior, not implementation)',
      'Refactor test code with the same care as production code',
    ],
  },
  // ADVANCED
  {
    slug: 'clean-code-architecture-boundaries',
    title: 'Clean Architecture Boundaries',
    description:
      'Apply Clean Architecture to enforce dependency rules that keep business logic independent of frameworks and databases.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the clean architecture layers: entities, use cases, adapters, frameworks',
      'Enforce the dependency rule: outer layers depend on inner layers',
      'Apply the Dependency Inversion Principle at architectural boundaries',
      'Separate domain logic from infrastructure concerns',
      'Structure a NestJS or Spring application with clean architecture',
    ],
  },
  {
    slug: 'clean-code-legacy-code',
    title: 'Working with Legacy Code',
    description:
      "Apply Michael Feathers' techniques for safely making changes to legacy code that has no tests.",
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the Characterization Test technique to understand legacy behavior',
      'Use Seams to introduce testability without breaking existing behavior',
      'Break dependencies in legacy code safely',
      'Apply the Strangler Fig pattern for incremental rewrites',
      'Manage technical debt prioritization in a production system',
    ],
  },
  {
    slug: 'clean-code-code-reviews',
    title: 'Effective Code Reviews',
    description:
      'Give and receive code reviews that improve code quality and grow the team — review for correctness, design, and readability.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Structure a code review to cover correctness, design, tests, and style',
      'Give feedback that is actionable, specific, and kind',
      'Use automated tools (linters, formatters, static analysis) to handle style',
      'Establish team coding standards and review checklists',
      'Measure code review effectiveness with metrics',
    ],
  },
];
