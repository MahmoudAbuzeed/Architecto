import type { TopicConfig } from './topics.config';

export const GRAPHQL_TOPICS: TopicConfig[] = [
  {
    slug: 'gql-fundamentals',
    title: 'GraphQL Fundamentals',
    description:
      'Understand what GraphQL is, how it differs from REST, and when to use it.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the problems GraphQL solves vs REST',
      'Understand operations: queries, mutations, subscriptions',
      'Use GraphiQL/Playground to explore a GraphQL API',
      'Explain over-fetching and under-fetching',
      'Read and write basic GraphQL operations',
    ],
  },
  {
    slug: 'gql-schema-design',
    title: 'Schema Design',
    description:
      'Design clear, maintainable GraphQL schemas with types, interfaces, unions, and enums.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define object types, scalars, and enums in SDL',
      'Design queries and mutations in a schema',
      'Use interfaces and unions for polymorphic types',
      'Apply the Node interface and cursor-based pagination',
      'Follow GraphQL schema design best practices',
    ],
  },
  {
    slug: 'gql-resolvers',
    title: 'Resolvers & Execution',
    description:
      'Write resolvers that fetch data and understand how GraphQL executes a query through the resolver tree.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write resolvers for queries, mutations, and type fields',
      'Understand the resolver chain and context object',
      'Pass authentication info via context',
      'Handle errors in resolvers correctly',
      'Use Apollo Server or Yoga to set up a GraphQL server',
    ],
  },
  {
    slug: 'gql-apollo-client',
    title: 'Apollo Client',
    description:
      'Fetch, cache, and manage remote data in React applications using Apollo Client.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Apollo Client with React',
      'Use useQuery and useMutation hooks',
      "Understand Apollo's normalized cache",
      'Handle loading, error, and refetch states',
      'Update the cache after mutations',
    ],
  },
  {
    slug: 'gql-n-plus-one',
    title: 'N+1 Problem & DataLoader',
    description:
      'Identify and solve the N+1 query problem in GraphQL APIs using DataLoader batching.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify the N+1 problem in GraphQL resolver trees',
      'Implement DataLoader for request-level batching and caching',
      'Apply DataLoader to database queries and HTTP calls',
      'Measure query performance before and after DataLoader',
      "Use Apollo's built-in batching mechanisms",
    ],
  },
  {
    slug: 'gql-subscriptions',
    title: 'GraphQL Subscriptions',
    description:
      'Add real-time capabilities to GraphQL APIs with subscriptions over WebSockets.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define subscriptions in a GraphQL schema',
      'Set up subscriptions with WebSocket transport (graphql-ws)',
      'Implement a real-time notification subscription',
      'Manage subscription lifecycle on the client',
      'Scale subscriptions with pub/sub (Redis)',
    ],
  },
  {
    slug: 'gql-authentication',
    title: 'Authentication & Authorization',
    description:
      'Secure GraphQL APIs with JWT authentication and field-level authorization.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Pass JWT tokens in headers to the GraphQL context',
      'Implement directive-based authorization (@auth)',
      'Apply field-level authorization for sensitive data',
      'Use graphql-shield for policy-based access control',
      'Protect against introspection and query depth attacks',
    ],
  },
  {
    slug: 'gql-federation',
    title: 'Apollo Federation',
    description:
      'Build a federated GraphQL supergraph from multiple subgraph services.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain Federation and the supergraph concept',
      'Implement @key, @external, @requires directives',
      'Set up an Apollo Router as the supergraph gateway',
      'Share types across subgraphs with entity references',
      'Handle federation errors and debug subgraph issues',
    ],
  },
  {
    slug: 'gql-performance',
    title: 'GraphQL Performance & Caching',
    description:
      'Optimize GraphQL API performance with persisted queries, response caching, and query complexity limits.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement persisted queries to reduce request size',
      'Apply response caching with Redis',
      'Set query complexity and depth limits to prevent abuse',
      'Use query cost analysis to rate-limit expensive queries',
      'Monitor resolver timing with Apollo Studio tracing',
    ],
  },
  {
    slug: 'gql-schema-evolution',
    title: 'Schema Evolution & Versioning',
    description:
      'Evolve a GraphQL schema over time without breaking existing clients.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply schema deprecation with @deprecated directive',
      'Add fields without breaking changes',
      'Migrate clients off deprecated fields safely',
      'Use schema registry and changelogs',
      'Compare GraphQL versioning to REST versioning approaches',
    ],
  },
  {
    slug: 'gql-production',
    title: 'GraphQL in Production',
    description:
      'Run GraphQL APIs at scale — monitoring, error tracking, schema governance, and security.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Monitor GraphQL operations with Apollo Studio or Datadog',
      'Set up error tracking for resolver exceptions',
      'Implement schema checks in CI to prevent breaking changes',
      'Configure rate limiting per operation and client',
      'Apply field-level masking for sensitive data in responses',
    ],
  },
  {
    slug: 'gql-error-handling',
    title: 'Error Handling & Partial Responses',
    description:
      'Model errors in GraphQL where a single response can carry both data and errors, and design resilient client and server error semantics.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how the spec returns partial data alongside the top-level errors array',
      'Distinguish nullable vs non-null field failures and how non-null errors bubble up the response path',
      'Design typed domain errors using error unions and the errors-as-data pattern instead of throwing',
      'Populate extensions with stable error codes and classify request vs field errors for clients',
      'Implement formatError to mask stack traces while preserving codes for observability tools like Sentry',
    ],
  },
  {
    slug: 'gql-testing',
    title: 'Testing GraphQL APIs',
    description:
      'Build a reliable test suite for GraphQL servers and clients using schema mocking, resolver unit tests, and integration tests against an in-memory executor.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Unit test resolvers in isolation by stubbing context, DataLoaders, and data sources',
      'Run integration tests by executing operations against the schema with executeOperation rather than over HTTP',
      'Generate automatic and custom schema mocks with @graphql-tools/mock for frontend tests',
      'Mock Apollo Client operations with MockedProvider to test loading, error, and success states',
      'Enforce schema and operation safety in CI using graphql-inspector breaking-change checks',
    ],
  },
];
