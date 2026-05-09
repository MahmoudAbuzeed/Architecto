import type { TopicConfig } from './topics.config';

export const FUNCTIONAL_PROGRAMMING_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'fp-pure-functions',
    title: 'Pure Functions & Side Effects',
    description:
      'Understand the cornerstone of functional programming — functions that always return the same output for the same input with no side effects.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define a pure function and identify side effects',
      'Explain why pure functions are easier to test and reason about',
      'Distinguish pure from impure functions in real code',
      'Isolate side effects at the boundaries of your program',
      'Explain referential transparency and why it matters',
    ],
  },
  {
    slug: 'fp-immutability',
    title: 'Immutability',
    description:
      'Learn to treat data as immutable — create new values instead of mutating existing ones.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the benefits of immutable data for concurrent systems',
      'Use Object.freeze(), const, and immutable patterns in JavaScript',
      'Update nested data structures immutably',
      'Use Immer.js for convenient immutable state updates',
      'Understand structural sharing for efficient immutable collections',
    ],
  },
  {
    slug: 'fp-higher-order-functions',
    title: 'Higher-Order Functions',
    description:
      'Master map, filter, reduce, and composing functions — the bread and butter of functional programming.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use map, filter, and reduce to transform collections',
      'Write and use higher-order functions that accept functions as arguments',
      'Return functions from functions (function factories)',
      'Chain higher-order functions for expressive data transformations',
      'Compare HOF solutions to imperative loops',
    ],
  },
  {
    slug: 'fp-closures',
    title: 'Closures & Lexical Scope',
    description:
      'Understand closures — functions that capture their surrounding lexical environment.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain what a closure is and how it captures variables',
      'Use closures to create private state without classes',
      'Implement a counter, memoizer, or partial application using closures',
      'Identify common closure bugs in loops',
      'Explain the module pattern as an application of closures',
    ],
  },
  {
    slug: 'fp-currying-partial-application',
    title: 'Currying & Partial Application',
    description:
      'Transform multi-argument functions into chains of single-argument functions to enable reuse and composition.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the difference between currying and partial application',
      'Implement a curry function from scratch',
      'Use currying to create specialized functions from general ones',
      'Apply partial application for argument pre-filling',
      'Use Ramda or lodash/fp for practical currying',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'fp-function-composition',
    title: 'Function Composition & Pipelines',
    description:
      'Combine functions into pipelines where the output of one feeds the input of the next.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement compose and pipe functions',
      'Build data transformation pipelines with composed functions',
      'Use point-free style to write cleaner compositions',
      'Apply function composition in React (HOC patterns)',
      'Debug composed pipelines with tap/trace utilities',
    ],
  },
  {
    slug: 'fp-functors-monads',
    title: 'Functors & Monads (Practically)',
    description:
      'Understand Maybe, Either, and Result monads — practical tools for handling null, errors, and async without exceptions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain what a functor is (something you can map over)',
      'Use the Maybe monad to handle null/undefined safely',
      'Use the Either monad for error handling without exceptions',
      'Chain monadic operations with flatMap/chain',
      'Use fp-ts or neverthrow in TypeScript for practical monads',
    ],
  },
  {
    slug: 'fp-recursion-tail-call',
    title: 'Recursion & Tail Call Optimization',
    description:
      'Write recursive functional programs safely — understanding tail calls and trampolines.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write recursive solutions in a functional style',
      'Convert recursive solutions to tail-recursive form',
      'Explain tail call optimization (TCO) and which environments support it',
      'Use trampolining for stack-safe recursion in environments without TCO',
      'Apply structural recursion on recursive data types (trees, lists)',
    ],
  },
  {
    slug: 'fp-in-typescript',
    title: 'Functional TypeScript Patterns',
    description:
      'Apply functional programming patterns in TypeScript with strong typing for safer, more expressive code.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use readonly and as const for immutable TypeScript data',
      'Model domain errors with discriminated unions instead of exceptions',
      'Use fp-ts Option, Either, and Task for functional effects',
      'Write type-safe pipelines with pipe and flow from fp-ts',
      'Apply functional patterns alongside React hooks',
    ],
  },
  {
    slug: 'fp-reactive-programming',
    title: 'Reactive Programming with Observables',
    description:
      'Model asynchronous data flows as streams using RxJS and reactive programming principles.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the Observable pattern vs Promises',
      'Create and subscribe to Observables with RxJS',
      'Use operators: map, filter, mergeMap, switchMap, debounceTime',
      'Handle errors and completion in observable streams',
      'Apply reactive patterns in Angular or React applications',
    ],
  },
  // ADVANCED
  {
    slug: 'fp-category-theory',
    title: 'Category Theory for Programmers',
    description:
      'Understand the mathematical foundations behind functional programming — categories, functors, natural transformations.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain categories, objects, and morphisms in programming terms',
      'Understand functor laws and why they matter for correct code',
      'Explain monad laws and how they enable composition',
      'Connect Haskell typeclasses (Functor, Applicative, Monad) to practical code',
      'Apply applicative functors for parallel effect handling',
    ],
  },
  {
    slug: 'fp-effect-systems',
    title: 'Effect Systems & Algebraic Effects',
    description:
      'Model side effects explicitly with effect systems — the cutting edge of functional programming in TypeScript and Scala.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain why pure FP needs explicit effect tracking',
      'Use Effect (effect-ts) for typed side effects in TypeScript',
      'Model IO, state, and errors as explicit effects',
      'Compose and sequence effects safely',
      'Compare effect systems to traditional error handling and async patterns',
    ],
  },
  {
    slug: 'fp-fp-at-scale',
    title: 'Functional Architecture at Scale',
    description:
      'Design large-scale systems with functional principles — functional core, imperative shell, and hexagonal architecture.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the functional core / imperative shell pattern',
      'Design systems where business logic is pure and effects are at the edges',
      'Implement event sourcing with functional data modeling',
      'Apply functional domain modeling with algebraic data types',
      'Organize a production TypeScript/Scala application using FP principles',
    ],
  },
];
