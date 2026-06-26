import type { TopicConfig } from './topics.config';

export const CLOUD_ARCHITECTURE_TOPICS: TopicConfig[] = [
  {
    slug: 'ca-cloud-native-principles',
    title: 'Cloud-Native Principles',
    description:
      'Understand the 12-factor app methodology and cloud-native patterns for building scalable, resilient systems.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the 12-factor app methodology',
      'Explain cloud-native principles: stateless, disposable, container-first',
      'Design for failure as the norm, not the exception',
      'Implement health checks and readiness probes',
      'Apply immutable infrastructure principles',
    ],
  },
  {
    slug: 'ca-well-architected',
    title: 'Well-Architected Frameworks',
    description:
      'Apply AWS, GCP, and Azure Well-Architected Frameworks for building operationally excellent cloud systems.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the AWS Well-Architected 6 pillars',
      'Review a system against the Well-Architected Framework',
      'Identify high-severity architectural risks',
      'Apply best practices for each pillar',
      'Use Well-Architected Tool for automated review',
    ],
  },
  {
    slug: 'ca-resilience-patterns',
    title: 'Resilience & Fault Tolerance Patterns',
    description:
      'Design systems that survive failures — circuit breakers, bulkheads, retries, and timeouts.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement the Circuit Breaker pattern with Resilience4j or Polly',
      'Apply the Bulkhead pattern to isolate failure domains',
      'Configure retries with exponential backoff and jitter',
      'Set correct timeouts at every service boundary',
      'Use chaos engineering to validate resilience',
    ],
  },
  {
    slug: 'ca-multi-region',
    title: 'Multi-Region Architecture',
    description:
      'Design systems that span multiple cloud regions for high availability and disaster recovery.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design active-active vs active-passive multi-region setups',
      'Route traffic with global load balancers (Route 53, Cloud Armor)',
      'Replicate data across regions (RDS Multi-AZ, global tables)',
      'Define and achieve RPO/RTO targets',
      'Test multi-region failover with chaos engineering',
    ],
  },
  {
    slug: 'ca-disaster-recovery',
    title: 'Disaster Recovery Strategies',
    description:
      'Design DR strategies from backup/restore to hot standby — meeting RTO/RPO requirements.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define Recovery Time Objective (RTO) and Recovery Point Objective (RPO)',
      'Compare DR strategies: backup/restore, pilot light, warm standby, hot standby',
      'Implement automated DR runbooks',
      'Test DR plans with regular drills',
      'Document and communicate DR procedures',
    ],
  },
  {
    slug: 'ca-cost-optimization',
    title: 'Cloud Cost Optimization',
    description:
      'Reduce cloud spend without sacrificing performance — reserved instances, spot/preemptible, and rightsizing.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Cost Explorer and FinOps dashboards to understand spending',
      'Apply rightsizing recommendations for over-provisioned resources',
      'Use Reserved Instances and Savings Plans for predictable workloads',
      'Leverage Spot/Preemptible instances for interruptible workloads',
      'Implement auto-scaling to match capacity to demand',
    ],
  },
  {
    slug: 'ca-landing-zones',
    title: 'Cloud Landing Zones & Governance',
    description:
      'Structure cloud accounts, policies, and governance for enterprise-scale multi-account environments.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a multi-account cloud structure (dev, staging, prod, security)',
      'Apply Service Control Policies (SCPs) for guardrails',
      'Implement AWS Control Tower or GCP Organization Policies',
      'Set up centralized logging and audit trails',
      'Apply cloud tagging strategies for cost allocation',
    ],
  },
  {
    slug: 'ca-security-architecture',
    title: 'Cloud Security Architecture',
    description:
      'Apply defense-in-depth security for cloud systems — IAM, network security, encryption, and security automation.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the principle of least privilege in IAM',
      'Implement VPC network segmentation and security groups',
      'Encrypt data at rest and in transit',
      'Apply security automation with AWS Config or Security Command Center',
      'Implement zero-trust network architecture',
    ],
  },
  {
    slug: 'ca-architecture-reviews',
    title: 'Architecture Review Process',
    description:
      'Run effective architecture reviews that improve system quality without becoming bottlenecks.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a lightweight Architecture Review Board (ARB) process',
      'Write and present Architecture Decision Records (ADRs)',
      'Use threat modeling to identify security risks in design',
      'Review designs against NFRs (non-functional requirements)',
      'Run failure mode analysis (FMEA) for new systems',
    ],
  },
  {
    slug: 'ca-platform-engineering',
    title: 'Platform Engineering & Golden Paths',
    description:
      'Build internal platforms that enable product teams to deploy safely and efficiently.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define platform engineering vs DevOps vs SRE',
      'Build a Golden Path template for new services',
      'Implement a developer portal with Backstage',
      'Measure platform adoption and developer productivity (DORA)',
      'Apply the Platform Product mindset',
    ],
  },
  {
    slug: 'ca-infrastructure-as-code',
    title: 'Infrastructure as Code at Scale',
    description:
      'Provision and version cloud infrastructure declaratively with Terraform and Pulumi, managing state, drift, and module reuse across teams.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Model resources declaratively and reason about the Terraform dependency graph and plan/apply lifecycle',
      'Manage remote state with locking (S3 + DynamoDB) and isolate blast radius with per-environment workspaces',
      'Detect and reconcile configuration drift between real infrastructure and committed state',
      'Package reusable modules with versioned inputs/outputs and enforce policy with Sentinel or OPA',
      "Compare Terraform's HCL model against Pulumi's general-purpose-language and CDK approaches",
    ],
  },
  {
    slug: 'ca-serverless-architecture',
    title: 'Serverless & Event-Driven Architecture',
    description:
      'Design event-driven systems on FaaS platforms like AWS Lambda, addressing cold starts, concurrency limits, and orchestration trade-offs.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Decompose a workload into functions triggered by events (S3, SQS, EventBridge, API Gateway)',
      'Mitigate cold-start latency with provisioned concurrency, runtime choice, and package-size reduction',
      'Reason about reserved vs unreserved concurrency limits and downstream throttling failure modes',
      'Orchestrate multi-step workflows with Step Functions and choose between choreography and orchestration',
      'Evaluate cost and operational trade-offs of FaaS versus containers for steady-state vs spiky traffic',
    ],
  },
  {
    slug: 'ca-observability-slo',
    title: 'Observability, SLOs & Error Budgets',
    description:
      'Instrument distributed systems with metrics, logs, and traces, then drive reliability decisions through SLIs, SLOs, and error budgets.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Distinguish the three observability pillars and instrument code with OpenTelemetry for vendor-neutral export',
      'Define SLIs from the user journey and set SLO targets with corresponding error budgets',
      'Propagate trace context across service boundaries to diagnose tail latency in distributed calls',
      'Build actionable alerts on burn rate rather than static thresholds to reduce alert fatigue',
      'Use error-budget policy to gate releases and balance feature velocity against reliability',
    ],
  },
  {
    slug: 'ca-service-mesh',
    title: 'Service Mesh & Traffic Management',
    description:
      'Offload service-to-service security, observability, and traffic control to a sidecar mesh like Istio or Linkerd without changing application code.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the sidecar-proxy data plane and control plane split using Envoy and Istio',
      'Enforce mutual TLS and identity-based authorization between workloads automatically',
      'Configure traffic shifting for canary and blue-green rollouts with weighted routing rules',
      'Apply mesh-level retries, timeouts, and circuit breaking, and reason about their interaction with app-level resilience',
      'Weigh the latency, resource, and operational overhead of a mesh against an SDK or library approach',
    ],
  },
  {
    slug: 'ca-edge-cdn-architecture',
    title: 'Edge Computing & CDN Architecture',
    description:
      'Push compute and caching to the network edge with CDNs and edge runtimes like Cloudflare Workers to cut latency and origin load.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design cache hierarchies and tune TTLs, cache keys, and stale-while-revalidate behavior at the CDN edge',
      'Choose correct cache invalidation strategies (purge, versioned URLs, surrogate keys) and reason about propagation delay',
      'Run logic at the edge with Cloudflare Workers or Lambda@Edge and understand their runtime constraints',
      'Distinguish edge caching of static assets from dynamic personalization and API acceleration',
      'Analyze the consistency and observability trade-offs of moving compute away from a central origin',
    ],
  },
];
