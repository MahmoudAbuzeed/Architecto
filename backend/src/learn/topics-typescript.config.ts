import type { TopicConfig } from './topics.config';

export const TYPESCRIPT_TOPICS: TopicConfig[] = [
  {
    slug: 'ts-type-system-basics',
    title: 'TypeScript Type System Basics',
    description:
      'Understand the TypeScript type system — primitive types, type inference, type annotations, and the type vs interface distinction.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Add type annotations to variables, functions, and objects',
      'Understand structural (duck) typing in TypeScript',
      'Choose between interface and type alias',
      'Explain type inference and when to annotate explicitly',
      'Use TypeScript with common patterns: optional chaining, nullish coalescing',
    ],
  },
  {
    slug: 'ts-generics-intro',
    title: 'Generics',
    description:
      'Write reusable, type-safe code with generics — the most powerful TypeScript feature.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write generic functions and classes',
      'Apply generic constraints with extends',
      'Use default type parameters',
      'Implement a generic Stack data structure',
      'Explain the difference between T extends string and T = string',
    ],
  },
  {
    slug: 'ts-union-intersection',
    title: 'Union & Intersection Types',
    description:
      'Model complex data shapes with union and intersection types, and narrow them with type guards.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create union types and narrow them with typeof, instanceof, in',
      'Build intersection types to combine shapes',
      'Use discriminated unions for type-safe state machines',
      'Implement user-defined type guards (is predicates)',
      'Apply assertion functions for imperative narrowing',
    ],
  },
  {
    slug: 'ts-utility-types',
    title: 'Built-in Utility Types',
    description:
      "Leverage TypeScript's powerful built-in utility types: Partial, Required, Pick, Omit, Record, and more.",
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use Partial<T> and Required<T> to modify optionality',
      'Apply Pick<T, K> and Omit<T, K> to select/exclude properties',
      'Use Record<K, V> for typed dictionaries',
      'Apply Readonly<T> for immutability',
      'Combine utility types to model complex API shapes',
    ],
  },
  {
    slug: 'ts-mapped-types',
    title: 'Mapped Types',
    description:
      'Transform types programmatically with mapped types — iterate over type keys and modify them.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write custom mapped types with [K in keyof T]',
      'Use the + and - modifiers to add/remove readonly and optional',
      'Create DeepPartial and DeepReadonly recursive mapped types',
      'Apply as clause in mapped types for key remapping',
      'Reconstruct built-in utility types from scratch',
    ],
  },
  {
    slug: 'ts-conditional-types',
    title: 'Conditional Types',
    description:
      'Write types that depend on conditions — infer type shapes based on input types.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use T extends U ? X : Y syntax for conditional types',
      'Apply the infer keyword to extract type information',
      'Use distributive conditional types over union types',
      'Build ReturnType, Parameters, and Awaited from scratch',
      'Solve real-world typing problems with conditional types',
    ],
  },
  {
    slug: 'ts-template-literal-types',
    title: 'Template Literal Types',
    description:
      'Manipulate string types at the type level — create expressive APIs with typed string patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use template literal types to construct string types',
      'Build event name types from entity + action pairs',
      'Apply Capitalize, Lowercase, Uppercase intrinsic string types',
      'Create CSS property types and typed event systems',
      'Understand the limits of template literal types',
    ],
  },
  {
    slug: 'ts-decorators',
    title: 'TypeScript Decorators',
    description:
      'Use decorators to add metadata and behavior to classes, methods, and properties — as used in NestJS and Angular.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create class, method, property, and parameter decorators',
      'Use reflect-metadata for runtime type information',
      'Apply decorators in NestJS (Controller, Injectable, Guard)',
      'Implement a simple dependency injection container with decorators',
      'Understand the decorator proposal stage and TC39 status',
    ],
  },
  {
    slug: 'ts-module-augmentation',
    title: 'Declaration Merging & Module Augmentation',
    description:
      'Extend third-party types and merge declarations for library development.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Merge interface declarations to extend types',
      'Augment external module types (e.g., extend Express Request)',
      'Use global augmentation to add global types',
      'Write .d.ts files for untyped JavaScript modules',
      'Publish TypeScript library with proper declaration files',
    ],
  },
  {
    slug: 'ts-advanced-patterns',
    title: 'Advanced TypeScript Patterns',
    description:
      'Apply advanced TypeScript patterns used in production libraries — phantom types, branded types, type-safe builders.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 40,
    learningObjectives: [
      'Create branded/nominal types to prevent type confusion',
      'Implement phantom types for state machine type safety',
      'Build type-safe builder patterns',
      'Use variadic tuple types for type-safe function composition',
      'Implement HKT (higher-kinded types) workarounds in TypeScript',
    ],
  },
  {
    slug: 'ts-performance',
    title: 'TypeScript Performance & Configuration',
    description:
      'Speed up TypeScript compilation, configure tsconfig correctly, and avoid common performance pitfalls.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure tsconfig.json for optimal strictness and performance',
      'Use project references for faster incremental builds',
      'Diagnose slow type checking with tsc --diagnostics',
      'Avoid common type complexity pitfalls that slow compilation',
      'Set up ts-patch and ts-node for development workflows',
    ],
  },
  {
    slug: 'ts-zod-runtime-validation',
    title: 'Runtime Type Validation with Zod',
    description:
      'Bridge the gap between compile-time types and runtime validation with Zod schemas.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define Zod schemas and infer TypeScript types from them',
      'Validate API request bodies and responses with Zod',
      'Create custom Zod validators and error messages',
      'Share Zod schemas between frontend and backend',
      'Combine Zod with tRPC for end-to-end type safety',
    ],
  },
  {
    slug: 'ts-satisfies-const-assertions',
    title: 'The satisfies Operator & const Assertions',
    description:
      'Preserve precise literal types while still validating against a wider contract using the satisfies operator and as const, avoiding the type-widening that plain annotations cause.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how a colon annotation widens literals and discards excess-property info, and why satisfies retains the narrow inferred type instead',
      'Use as const to freeze object and array literals into readonly tuples with literal element types',
      'Apply satisfies to validate a config object against a Record contract while keeping per-key literal types for downstream inference',
      'Derive a union of valid keys from a satisfies-checked const map using keyof typeof, avoiding manual duplication',
      'Contrast satisfies, as casts, and annotations by their failure modes: silent unsoundness, deferred runtime errors, and lost narrowing',
    ],
  },
];
