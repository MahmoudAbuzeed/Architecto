import type { TopicConfig } from './topics.config';

export const SERVERLESS_TOPICS: TopicConfig[] = [
  {
    slug: 'sl-fundamentals',
    title: 'Serverless Fundamentals',
    description:
      'Understand the serverless execution model — functions as a service, pricing, and trade-offs.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the serverless execution model (no server management)',
      'Describe pay-per-invocation pricing model',
      'Identify use cases that benefit from serverless',
      'Understand the trade-offs: cold starts, execution limits, vendor lock-in',
      'Compare FaaS vs containers vs traditional servers',
    ],
  },
  {
    slug: 'sl-aws-lambda',
    title: 'AWS Lambda',
    description:
      'Build and deploy AWS Lambda functions — handlers, execution contexts, layers, and best practices.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write Lambda handlers in Node.js, Python, or Go',
      'Configure memory, timeout, and environment variables',
      'Use Lambda layers for shared dependencies',
      'Understand the execution environment and context reuse',
      'Deploy Lambda with SAM or the Serverless Framework',
    ],
  },
  {
    slug: 'sl-event-sources',
    title: 'Lambda Event Sources & Triggers',
    description:
      'Trigger Lambda functions from API Gateway, SQS, DynamoDB Streams, S3, and CloudWatch Events.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Trigger Lambda from HTTP requests with API Gateway',
      'Process SQS messages with Lambda batch processing',
      'React to DynamoDB Streams for event-driven processing',
      'Process S3 events for file processing pipelines',
      'Schedule Lambda with EventBridge rules',
    ],
  },
  {
    slug: 'sl-cold-starts',
    title: 'Cold Starts & Performance',
    description:
      'Understand and minimize cold start latency in serverless functions.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the cold start lifecycle: init → handler execution',
      'Minimize cold starts with provisioned concurrency',
      'Reduce package size to improve init time',
      'Use Lambda SnapStart for Java functions',
      'Choose runtimes for cold start performance (Go, Rust, custom)',
    ],
  },
  {
    slug: 'sl-step-functions',
    title: 'AWS Step Functions & Workflows',
    description:
      'Orchestrate complex serverless workflows with AWS Step Functions and state machines.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design Step Functions state machines in ASL',
      'Use Task, Choice, Wait, and Parallel states',
      'Handle errors and retries in Step Functions',
      'Apply Express vs Standard workflows for your use case',
      'Monitor and debug Step Functions executions',
    ],
  },
  {
    slug: 'sl-edge-computing',
    title: 'Edge Computing & Workers',
    description:
      'Run code at the edge with Cloudflare Workers and Lambda@Edge for ultra-low latency.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Deploy Cloudflare Workers for edge API functions',
      'Use KV, D1, and R2 storage from Workers',
      'Build edge middleware with Next.js on Vercel Edge',
      'Apply Lambda@Edge for CloudFront request manipulation',
      'Understand cold start differences at the edge',
    ],
  },
  {
    slug: 'sl-serverless-framework',
    title: 'Infrastructure as Code for Serverless',
    description:
      'Define serverless infrastructure with the Serverless Framework, SAM, or CDK.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define functions and resources in serverless.yml',
      'Use AWS SAM templates for Lambda + API Gateway',
      'Apply AWS CDK for type-safe serverless infrastructure',
      'Manage multiple stages (dev, staging, prod) in IaC',
      'Use SST (Ion) for modern serverless TypeScript development',
    ],
  },
  {
    slug: 'sl-serverless-patterns',
    title: 'Serverless Architecture Patterns',
    description:
      'Apply proven serverless patterns — fan-out, saga, competing consumers, and async processing.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement fan-out with SNS + Lambda for parallel processing',
      'Build async APIs with SQS + polling or webhook callbacks',
      'Apply the Saga pattern with Step Functions',
      'Design competing consumer patterns with SQS visibility timeout',
      'Implement event-driven microservices with serverless',
    ],
  },
  {
    slug: 'sl-testing',
    title: 'Testing Serverless Functions',
    description:
      'Test Lambda functions locally and in integration with LocalStack, Jest, and real AWS services.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write unit tests for Lambda handlers without AWS dependencies',
      'Use LocalStack to test AWS services locally',
      'Write integration tests with real AWS services in CI',
      'Apply contract tests for Lambda event schemas',
      'Use AWS Lambda Power Tuning for performance testing',
    ],
  },
  {
    slug: 'sl-observability',
    title: 'Serverless Observability',
    description:
      'Observe serverless functions with structured logging, tracing, and AWS Lambda Powertools.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Add structured logging with AWS Lambda Powertools',
      'Enable X-Ray tracing for distributed serverless tracing',
      'Set up CloudWatch metrics and alarms for Lambda',
      'Use Lumigo or Datadog for advanced serverless monitoring',
      'Debug cold start issues and timeout problems in production',
    ],
  },
];
