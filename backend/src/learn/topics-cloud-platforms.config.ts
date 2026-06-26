import type { TopicConfig } from './topics.config';

export const CLOUD_PLATFORMS_TOPICS: TopicConfig[] = [
  {
    slug: 'cloud-aws-core',
    title: 'AWS Core Services',
    description:
      'Master the fundamental AWS services every engineer must know — EC2, S3, RDS, VPC, and IAM.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Launch and configure EC2 instances',
      'Store and serve objects with S3 (buckets, policies, lifecycles)',
      'Create managed databases with RDS and Aurora',
      'Design VPCs with public and private subnets',
      'Configure IAM users, roles, and policies with least privilege',
    ],
  },
  {
    slug: 'cloud-gcp-core',
    title: 'GCP Core Services',
    description:
      'Master Google Cloud Platform — Compute Engine, Cloud Storage, BigQuery, GKE, and IAM.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Launch VMs with Compute Engine',
      'Store data with Cloud Storage buckets',
      'Query large datasets with BigQuery',
      'Deploy containers to Google Kubernetes Engine (GKE)',
      'Configure IAM with service accounts and least privilege',
    ],
  },
  {
    slug: 'cloud-azure-core',
    title: 'Azure Core Services',
    description:
      'Master Azure fundamentals — Virtual Machines, Blob Storage, Azure SQL, AKS, and Azure AD.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Deploy VMs and scale sets in Azure',
      'Use Azure Blob Storage for object storage',
      'Create managed databases with Azure SQL and Cosmos DB',
      'Deploy Kubernetes workloads with AKS',
      'Configure Azure AD, RBAC, and managed identities',
    ],
  },
  {
    slug: 'cloud-serverless-managed',
    title: 'Managed & Serverless Services',
    description:
      'Leverage managed services to reduce operational overhead — Lambda, Cloud Run, and PaaS offerings.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Deploy serverless workloads to AWS Lambda, GCP Cloud Run, or Azure Functions',
      'Use managed queues (SQS, Pub/Sub, Service Bus)',
      'Apply managed databases (DynamoDB, Firestore, CosmosDB)',
      'Use managed caches (ElastiCache, Memorystore, Azure Cache)',
      'Calculate and optimize managed service costs',
    ],
  },
  {
    slug: 'cloud-networking',
    title: 'Cloud Networking',
    description:
      'Design and implement cloud networks — VPCs, peering, VPNs, and private connectivity.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design multi-VPC architectures with peering and Transit Gateway',
      'Connect on-premises to cloud with VPN and Direct Connect/Interconnect',
      'Apply private endpoints for secure service access',
      'Configure WAF and DDoS protection at the cloud edge',
      'Implement network flow logging and monitoring',
    ],
  },
  {
    slug: 'cloud-iam-security',
    title: 'Cloud IAM & Security',
    description:
      'Secure cloud environments with IAM, policy governance, and security posture management.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply least privilege IAM across AWS/GCP/Azure',
      'Implement cross-account role assumption (AWS)',
      'Enable CloudTrail, Cloud Audit Logs, and Monitor for audit trails',
      'Apply Security Hub, Security Command Center, or Defender for Cloud',
      'Automate remediation of security misconfigurations',
    ],
  },
  {
    slug: 'cloud-cost-management',
    title: 'Cloud Cost Management',
    description:
      'Control cloud spending with FinOps practices, reserved capacity, and rightsizing.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use AWS Cost Explorer, GCP Billing, or Azure Cost Management',
      'Apply Reserved Instances and Savings Plans',
      'Rightsize compute resources based on utilization data',
      'Use Spot/Preemptible instances for fault-tolerant workloads',
      'Implement tagging strategies for cost allocation',
    ],
  },
  {
    slug: 'cloud-certifications',
    title: 'Cloud Certification Prep',
    description:
      'Prepare for AWS, GCP, and Azure certifications — study strategy, key concepts, and practice exams.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Plan a study path for AWS Solutions Architect Associate',
      'Cover core topics: VPC, EC2, S3, RDS, Lambda, CloudFront, Route 53',
      'Apply service selection decision trees',
      'Practice with AWS/GCP/Azure exam questions',
      'Use cloud provider labs for hands-on practice',
    ],
  },
  {
    slug: 'cloud-multi-cloud',
    title: 'Multi-Cloud & Hybrid Cloud',
    description:
      'Design systems that span multiple clouds and connect on-premises infrastructure.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain multi-cloud benefits: avoiding lock-in, geographic coverage',
      'Apply Terraform for cloud-agnostic infrastructure',
      'Use Anthos or Azure Arc for hybrid cluster management',
      'Design data sovereignty strategies for multi-cloud',
      'Evaluate multi-cloud trade-offs: complexity vs resilience',
    ],
  },
  {
    slug: 'cloud-architecture-patterns',
    title: 'Cloud Architecture Patterns',
    description:
      'Apply proven cloud architecture patterns from the Well-Architected Framework.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply active-active and active-passive multi-region patterns',
      'Design the cell-based architecture for blast radius reduction',
      'Implement the strangler fig pattern for cloud migration',
      'Apply the control plane / data plane separation',
      'Design event-driven cloud architectures with EventBridge',
    ],
  },
  {
    slug: 'cloud-iac-terraform',
    title: 'Infrastructure as Code with Terraform',
    description:
      'Provision and manage cloud infrastructure declaratively with Terraform, covering state management, modules, and drift detection.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 32,
    learningObjectives: [
      'Model resources with HCL and the provider/resource/data-source graph',
      'Manage remote state with S3 + DynamoDB locking or Terraform Cloud backends',
      'Compose reusable modules with input variables, outputs, and version pinning',
      'Detect and reconcile drift using plan, refresh, and import workflows',
      "Avoid state corruption from concurrent applies and partial-apply failure modes",
    ],
  },
  {
    slug: 'cloud-observability',
    title: 'Cloud Observability & Telemetry',
    description:
      'Instrument cloud systems with metrics, logs, and distributed traces using OpenTelemetry and provider-native pipelines.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 33,
    learningObjectives: [
      'Distinguish metrics, logs, and traces and when each surfaces a failure',
      'Instrument services with OpenTelemetry SDKs and the OTel Collector',
      'Propagate trace context across async boundaries (queues, Lambda, gRPC)',
      'Define SLIs/SLOs and burn-rate alerts in CloudWatch, Cloud Monitoring, or Prometheus',
      'Control telemetry cost via sampling, cardinality limits, and retention tiers',
    ],
  },
  {
    slug: 'cloud-containers-orchestration',
    title: 'Container Orchestration on Managed Kubernetes',
    description:
      'Run production workloads on EKS, GKE, or AKS, covering scheduling, autoscaling, networking, and rollout strategies.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 34,
    learningObjectives: [
      'Configure requests, limits, and the scheduler to bin-pack nodes efficiently',
      'Scale workloads with HPA, VPA, and Cluster Autoscaler / Karpenter',
      'Secure pod-to-pod traffic with NetworkPolicies and IRSA/Workload Identity',
      'Execute zero-downtime rollouts and rollbacks with readiness probes and PDBs',
      'Diagnose CrashLoopBackOff, OOMKilled, and node-pressure eviction failures',
    ],
  },
  {
    slug: 'cloud-disaster-recovery',
    title: 'Disaster Recovery & Resilience',
    description:
      'Design cloud disaster-recovery strategies around defined RTO/RPO targets, backup mechanisms, and tested failover.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define RTO and RPO and map them to backup, pilot-light, warm-standby, or active-active strategies',
      'Implement cross-region replication for object storage and managed databases',
      'Automate failover with health checks, Route 53 routing, and quorum-aware promotion',
      'Validate recovery with game days and restore-from-backup drills',
      'Mitigate split-brain and data-divergence risks during regional failover',
    ],
  },
  {
    slug: 'cloud-edge-cdn',
    title: 'Edge Computing & CDN Architecture',
    description:
      'Push compute and caching to the edge with CDNs and edge runtimes to cut latency and offload origin infrastructure.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 28,
    learningObjectives: [
      'Configure cache keys, TTLs, and invalidation across CloudFront, Cloud CDN, or Fastly',
      'Run logic at the edge with Lambda@Edge, CloudFront Functions, or Cloudflare Workers',
      'Apply cache-control, stale-while-revalidate, and origin-shield strategies',
      'Terminate TLS and route requests geographically with anycast and edge POPs',
      'Reason about edge consistency, cold starts, and cache-stampede failure modes',
    ],
  },
];
