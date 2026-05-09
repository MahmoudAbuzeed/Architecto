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
];
