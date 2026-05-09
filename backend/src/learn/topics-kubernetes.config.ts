import type { TopicConfig } from './topics.config';

export const KUBERNETES_TOPICS: TopicConfig[] = [
  {
    slug: 'k8s-fundamentals',
    title: 'Kubernetes Fundamentals',
    description:
      'Understand Kubernetes — the architecture, core objects, and why it is the standard for container orchestration.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the K8s architecture: control plane and worker nodes',
      'Understand Pods, Services, Deployments, and ReplicaSets',
      'Deploy your first application to a local cluster (minikube)',
      'Use kubectl for basic cluster operations',
      'Understand the desired-state reconciliation model',
    ],
  },
  {
    slug: 'k8s-workloads',
    title: 'Kubernetes Workloads',
    description:
      'Run different workload types — Deployments, StatefulSets, DaemonSets, Jobs, and CronJobs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure Deployments with rolling updates and rollbacks',
      'Use StatefulSets for stateful applications (databases)',
      'Apply DaemonSets for node-level agents (logging, monitoring)',
      'Run batch jobs with Jobs and scheduled tasks with CronJobs',
      'Configure probes: readiness, liveness, and startup',
    ],
  },
  {
    slug: 'k8s-services-networking',
    title: 'Services & Networking',
    description:
      'Expose and connect applications in Kubernetes — Services, Ingress, and network policies.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Expose applications with ClusterIP, NodePort, and LoadBalancer services',
      'Route HTTP traffic with Kubernetes Ingress and Nginx Ingress Controller',
      'Apply NetworkPolicies to control pod-to-pod traffic',
      'Use DNS for service discovery within the cluster',
      'Configure external DNS for automatic DNS management',
    ],
  },
  {
    slug: 'k8s-config-secrets',
    title: 'ConfigMaps & Secrets',
    description:
      'Manage application configuration and sensitive credentials securely in Kubernetes.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create and consume ConfigMaps as env vars and volume mounts',
      'Store sensitive data in Secrets securely',
      'Rotate secrets without restarting pods',
      'Use External Secrets Operator to sync from AWS Secrets Manager',
      'Apply Sealed Secrets for GitOps-safe secret storage',
    ],
  },
  {
    slug: 'k8s-helm',
    title: 'Helm: Kubernetes Package Manager',
    description:
      'Package and deploy applications with Helm charts — templating, releases, and chart repositories.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Install and upgrade applications with Helm charts',
      'Write custom Helm charts with templates and values',
      'Manage multi-environment deployments with Helm values files',
      'Use Helm hooks for pre/post-install actions',
      'Publish charts to OCI registries and artifact hubs',
    ],
  },
  {
    slug: 'k8s-rbac',
    title: 'RBAC & Security',
    description:
      'Secure Kubernetes clusters with RBAC, Pod Security, and network policies.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure Roles, ClusterRoles, and RoleBindings',
      'Apply the principle of least privilege with service accounts',
      'Enforce Pod Security Standards (restricted, baseline, privileged)',
      'Scan container images for vulnerabilities with Trivy',
      'Use OPA/Gatekeeper for policy enforcement',
    ],
  },
  {
    slug: 'k8s-autoscaling',
    title: 'Autoscaling',
    description:
      'Scale applications and clusters automatically — HPA, VPA, KEDA, and cluster autoscaler.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure HPA (Horizontal Pod Autoscaler) based on CPU/memory',
      'Apply VPA (Vertical Pod Autoscaler) for right-sizing',
      'Use KEDA for event-driven autoscaling (Kafka, SQS, etc.)',
      'Configure Cluster Autoscaler for node-level scaling',
      'Tune autoscaling for cost vs responsiveness trade-offs',
    ],
  },
  {
    slug: 'k8s-operators',
    title: 'Kubernetes Operators',
    description:
      'Extend Kubernetes with custom operators that automate complex stateful application management.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the Operator pattern and the controller reconciliation loop',
      'Define Custom Resource Definitions (CRDs) for domain objects',
      'Build a simple operator with the Operator SDK or Kubebuilder',
      'Use existing operators: Strimzi (Kafka), Postgres Operator',
      'Apply the operator pattern for database, certificate, and backup management',
    ],
  },
  {
    slug: 'k8s-production',
    title: 'Running Kubernetes in Production',
    description:
      'Operate production Kubernetes clusters — multi-tenancy, disaster recovery, and cost management.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Manage multi-tenant clusters with namespaces and resource quotas',
      'Implement GitOps with ArgoCD or Flux for declarative deployments',
      'Perform zero-downtime cluster upgrades',
      'Design disaster recovery for stateful workloads',
      'Monitor cluster cost with Kubecost and optimize resource requests',
    ],
  },
  {
    slug: 'k8s-service-mesh',
    title: 'Service Mesh on Kubernetes',
    description:
      'Add observability, mTLS, and traffic management to Kubernetes with Istio or Linkerd.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Install Istio and understand the sidecar injection model',
      'Configure traffic routing: VirtualServices and DestinationRules',
      'Apply mTLS for service-to-service authentication',
      'Implement canary deployments with Istio traffic splitting',
      'Use Kiali for service mesh observability',
    ],
  },
];
