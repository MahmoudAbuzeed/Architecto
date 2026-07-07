import type { TopicConfig } from './topics.config';

export const RELEASE_MANAGEMENT_TOPICS: TopicConfig[] = [
  {
    slug: 'rm-release-planning',
    title: 'Release Planning & Cadence',
    description:
      'Learn how to plan releases in an Agile environment — fixed-date vs flow-based releases, release trains, and communicating release scope to stakeholders with appropriate confidence levels.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish fixed-date, fixed-scope, and continuous delivery release strategies and choose the right one for your context',
      'Create a release plan using velocity-based forecasting with optimistic, realistic, and pessimistic scenarios',
      'Define release criteria including Definition of Done, performance thresholds, and quality gates',
      'Communicate release scope and timelines to stakeholders using burn-up charts and release burndown',
      'Coordinate release dependencies across multiple teams without creating bottlenecks or handoff delays',
    ],
  },
  {
    slug: 'rm-versioning-strategies',
    title: 'Versioning & Release Naming',
    description:
      'Apply semantic versioning and release naming conventions to communicate the nature and impact of changes clearly to users, downstream teams, and automated systems.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply semantic versioning (MAJOR.MINOR.PATCH) to communicate breaking changes, new features, and bug fixes',
      'Design a versioning strategy for APIs, libraries, and applications that supports backward compatibility',
      'Implement automated version bumping using conventional commits and tools like semantic-release',
      'Manage pre-release versions (alpha, beta, release candidates) and communicate stability expectations to consumers',
    ],
  },
  {
    slug: 'rm-release-checklist',
    title: 'Release Readiness & Quality Gates',
    description:
      'Build a comprehensive release readiness checklist and quality gate process that ensures consistent, high-quality releases without becoming a bureaucratic bottleneck.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a release readiness checklist covering code quality, testing, documentation, rollback plan, and stakeholder sign-off',
      'Define quality gates at each stage of the release pipeline — build, test, staging, production — with clear pass/fail criteria',
      'Automate quality gate checks using CI/CD pipeline stages to reduce manual verification overhead',
      'Design a lightweight release approval process that balances governance with speed for different risk levels',
    ],
  },
  {
    slug: 'rm-environment-management',
    title: 'Environment & Deployment Pipeline Management',
    description:
      'Design and manage deployment environments — development, staging, pre-production, and production — to support reliable, repeatable releases across the delivery pipeline.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a multi-environment strategy (dev, staging, pre-prod, prod) with clear promotion criteria between stages',
      'Apply infrastructure-as-code to ensure environment parity and eliminate works on my machine deployment failures',
      'Manage environment-specific configuration using environment variables, config maps, and secret management tools',
      'Implement database migration strategies that support zero-downtime deployments across environments',
      'Troubleshoot environment drift by comparing configurations and establishing environment refresh cadences',
    ],
  },
  {
    slug: 'rm-branching-strategies',
    title: 'Branching Strategies & Trunk-Based Development',
    description:
      'Compare branching strategies — GitFlow, GitHub Flow, and trunk-based development — and understand how your branching model directly impacts release frequency and team collaboration.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare GitFlow, GitHub Flow, and trunk-based development and evaluate the tradeoffs of each approach',
      'Implement trunk-based development with short-lived feature branches that merge within 24 hours',
      'Apply branch-by-abstraction and strangler fig patterns to enable incremental refactoring on trunk',
      'Design a pull request workflow with automated checks, code review, and merge queue integration',
      'Identify when long-lived branches indicate organizational or architectural problems rather than a branching strategy choice',
    ],
  },
  {
    slug: 'rm-rollback-strategies',
    title: 'Rollback & Recovery Strategies',
    description:
      'Design rollback and recovery strategies that minimize the blast radius of failed releases, including database rollback, blue-green switchback, and automated rollback triggers.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a rollback plan for each release that covers application code, database migrations, configuration changes, and third-party integrations',
      'Implement blue-green deployment switchback and rolling deployment rollback procedures',
      'Apply forward-fix vs rollback decision criteria based on severity, blast radius, and time-to-fix estimates',
      'Handle database rollback challenges including backward-compatible migrations and expand-contract patterns',
      'Create automated rollback triggers based on error rate thresholds, latency spikes, and health check failures',
    ],
  },
  {
    slug: 'rm-release-communication',
    title: 'Release Communication & Coordination',
    description:
      'Coordinate release activities across engineering, product, marketing, support, and operations teams to ensure smooth launches with aligned messaging and prepared support channels.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create a release communication plan that covers internal teams (engineering, support, sales) and external audiences (customers, partners)',
      'Write effective release notes that highlight user-facing changes, known issues, and migration steps for different audiences',
      'Coordinate go-to-market release activities with product marketing, documentation, and customer success teams',
      'Establish a release calendar and communication cadence that sets expectations and reduces last-minute surprises',
      'Run a post-release review that captures lessons learned and feeds improvements back into the release process',
    ],
  },
  {
    slug: 'rm-feature-flags',
    title: 'Feature Flags & Progressive Delivery',
    description:
      'Use feature flags to decouple deployment from release — ship code to production continuously while controlling when and to whom features are exposed through progressive rollout strategies.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement feature flags to separate deployment (shipping code) from release (exposing features) and enable continuous delivery',
      'Design a feature flag lifecycle: creation, gradual rollout, full release, and flag cleanup to prevent technical debt',
      'Apply progressive delivery techniques: canary releases, percentage rollouts, ring-based deployments, and user segment targeting',
      'Build kill switches and circuit breakers using feature flags to instantly disable problematic features in production',
      'Evaluate feature flag management platforms (LaunchDarkly, Unleash, Flagsmith) and design a flag governance process to prevent flag sprawl',
    ],
  },
  {
    slug: 'rm-continuous-delivery',
    title: 'Continuous Delivery & Deployment Pipelines',
    description:
      'Design and implement a continuous delivery pipeline that enables on-demand production releases with high confidence through automated testing, infrastructure as code, and deployment automation.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a continuous delivery pipeline with stages for build, unit test, integration test, security scan, staging deploy, and production deploy',
      'Implement deployment automation using tools like GitHub Actions, GitLab CI, or ArgoCD to eliminate manual release steps',
      'Apply the deployment pipeline as the single path to production — no manual changes, no hotfix shortcuts, no snowflake environments',
      'Measure pipeline performance using build time, test time, deployment frequency, and pipeline failure rate to optimize throughput',
      'Evaluate the organizational prerequisites for continuous deployment including test maturity, monitoring, and on-call readiness',
    ],
  },
  {
    slug: 'rm-release-at-scale',
    title: 'Release Management at Scale',
    description:
      'Manage releases across multiple teams, services, and deployment targets in a microservices or enterprise environment, including release train coordination and dependency management.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a release strategy for microservices architectures where services deploy independently with contract-based compatibility',
      'Coordinate release trains across multiple teams using shared cadence, integration windows, and compatibility matrices',
      'Manage cross-service dependency releases using consumer-driven contract testing and backward-compatible API versioning',
      'Implement release orchestration for complex deployments involving databases, message queues, caches, and third-party services',
      'Evaluate release management maturity using a model that progresses from manual releases through automated pipelines to fully autonomous continuous deployment',
    ],
  },
  {
    slug: 'rm-dora-metrics',
    title: 'Measuring Delivery Performance with DORA Metrics',
    description:
      'Use the four DORA metrics to quantify software delivery performance and guide release-process improvement, while avoiding the vanity-metric and gaming traps that come from measuring the wrong things.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define the four DORA metrics — deployment frequency, lead time for changes, change failure rate, and mean time to restore — and explain what each reveals about delivery health',
      'Instrument a delivery pipeline to capture DORA metrics reliably from version control, CI/CD, and incident data rather than manual self-reporting',
      'Benchmark a team against the Elite, High, Medium, and Low performance clusters from the Accelerate State of DevOps research to set realistic improvement targets',
      'Distinguish throughput metrics from stability metrics and explain why DORA pairs them to prevent teams from optimizing speed at the cost of reliability',
      'Recognize when DORA metrics are being gamed or misapplied — such as ranking individuals or cross-team comparison — and decide when not to use them as a performance scorecard',
    ],
  },
  {
    slug: 'rm-change-management-governance',
    title: 'Change Management & Approval Governance',
    description:
      'Apply ITIL-style change management to balance release velocity with risk control, using standard, normal, and emergency change classifications and right-sized approval paths instead of a one-size-fits-all Change Advisory Board.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Classify changes as standard, normal, or emergency using the ITIL change-type model and route each to a proportionate approval path',
      'Design a pre-approved standard-change catalog so low-risk, repeatable releases bypass manual review without weakening governance',
      'Run an effective Change Advisory Board (CAB) for high-risk changes and define escalation and emergency change (ECAB) procedures for incidents',
      'Apply the Accelerate research finding that heavyweight external change approval correlates with worse stability, and decide when peer review and automated gates should replace a CAB',
      'Map change governance to compliance frameworks such as SOC 2 and ITIL while preserving an auditable record of who approved what and why',
    ],
  },
];
