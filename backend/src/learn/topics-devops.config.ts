import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// DEVOPS — BEGINNER: Foundations of the DevOps engineer toolkit.
// ═══════════════════════════════════════════════════════════════════════

const DEVOPS_BEGINNER: TopicConfig[] = [
  {
    slug: 'devops-what-is-devops',
    title: 'What is DevOps?',
    description:
      'Understand the DevOps philosophy, culture, and why it matters. Learn how DevOps bridges the gap between development and operations to deliver software faster and more reliably.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the DevOps philosophy and its core principles (CALMS)',
      'Describe how DevOps breaks down silos between Dev and Ops',
      'Identify the key practices: CI/CD, IaC, monitoring, collaboration',
      'Compare DevOps to traditional waterfall and agile approaches',
      'Understand why companies adopt DevOps and what outcomes they expect',
    ],
  },
  {
    slug: 'devops-version-control-git',
    title: 'Version Control with Git',
    description:
      'Master Git as the backbone of modern software delivery. Learn branching strategies, collaboration workflows, and Git best practices used in professional DevOps pipelines.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the Git data model: blobs, trees, commits, and references',
      'Use branching strategies: feature branching, GitFlow, trunk-based development',
      'Write meaningful commit messages and use conventional commits',
      'Resolve merge conflicts confidently in team settings',
      'Understand pull requests, code review workflows, and protected branches',
    ],
  },
  {
    slug: 'devops-linux-fundamentals',
    title: 'Linux Fundamentals for DevOps',
    description:
      'Linux is the operating system of the cloud. Learn essential Linux skills every DevOps engineer needs: file systems, processes, permissions, and system administration.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Navigate the Linux file system and understand directory structure',
      'Manage file permissions with chmod, chown, and understand user/group model',
      'Monitor and control processes with ps, top, kill, and systemd',
      'Configure and troubleshoot networking with ip, netstat, and curl',
      'Write basic shell scripts to automate repetitive system tasks',
    ],
  },
  {
    slug: 'devops-bash-scripting-basics',
    title: 'Bash Scripting Basics',
    description:
      'Automate everything with Bash. Learn scripting fundamentals to write automation scripts for deployment, backup, monitoring, and infrastructure management.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write Bash scripts with variables, conditionals, and loops',
      'Handle script arguments, exit codes, and error handling with set -e',
      'Use pipes, redirection, and process substitution effectively',
      'Read and parse text with grep, awk, sed, and cut',
      'Schedule tasks with cron and understand job scheduling patterns',
    ],
  },
  {
    slug: 'devops-docker-basics',
    title: 'Docker Basics',
    description:
      'Containers changed how we deploy software. Learn Docker fundamentals: building images, running containers, managing volumes and networks, and writing effective Dockerfiles.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain container concepts: namespaces, cgroups, and how they differ from VMs',
      'Write a Dockerfile using best practices (layer caching, multi-stage builds)',
      'Run and manage containers with docker run, exec, logs, and ps',
      'Work with Docker volumes and networks for data persistence and connectivity',
      'Push and pull images from Docker Hub and private registries',
    ],
  },
  {
    slug: 'devops-ci-introduction',
    title: 'CI/CD Introduction',
    description:
      'Continuous Integration and Continuous Delivery are the heartbeat of DevOps. Learn the concepts, pipeline stages, and how CI/CD accelerates delivery while reducing risk.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define Continuous Integration, Continuous Delivery, and Continuous Deployment',
      'Identify the stages of a CI/CD pipeline: build, test, artifact, deploy',
      'Explain how CI reduces integration problems and accelerates feedback',
      'Compare popular CI/CD tools: GitHub Actions, GitLab CI, Jenkins, CircleCI',
      'Design a simple pipeline for a web application from commit to production',
    ],
  },
  {
    slug: 'devops-cloud-fundamentals',
    title: 'Cloud Computing Fundamentals',
    description:
      'The cloud is where modern infrastructure lives. Understand IaaS, PaaS, SaaS, shared responsibility models, and core cloud concepts that underpin all DevOps work.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish between IaaS, PaaS, and SaaS with real-world examples',
      'Explain the shared responsibility model in cloud security',
      'Understand core cloud concepts: regions, AZs, VPCs, IAM, and billing',
      'Compare the major cloud providers (AWS, GCP, Azure) at a high level',
      'Identify when to use cloud vs on-premise infrastructure',
    ],
  },
  {
    slug: 'devops-networking-basics',
    title: 'Networking Basics for DevOps',
    description:
      'Every service communicates over a network. Learn the networking fundamentals every DevOps engineer needs: TCP/IP, DNS, load balancers, firewalls, and VPNs.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the TCP/IP model layers and how packets travel across networks',
      'Configure DNS records: A, CNAME, MX, TXT, and understand TTL',
      'Understand CIDR notation, subnets, routing tables, and NAT',
      'Troubleshoot connectivity issues with ping, traceroute, curl, and nslookup',
      'Explain TLS/SSL and why HTTPS is essential for all services',
    ],
  },
  {
    slug: 'devops-environment-management',
    title: 'Environment Management',
    description:
      'Managing dev, staging, and production environments consistently is a core DevOps skill. Learn environment strategy, configuration management, and environment parity.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a multi-environment strategy: dev, staging, production',
      'Manage environment-specific configuration with env vars and config files',
      'Explain environment parity and why "works on my machine" is a red flag',
      'Use .env files, secrets management, and 12-factor app principles',
      'Understand environment promotion: how code flows from dev to production',
    ],
  },
  {
    slug: 'devops-package-artifact-management',
    title: 'Package & Artifact Management',
    description:
      'Learn how to manage build artifacts, dependencies, and packages. Understand artifact repositories, versioning strategies, and dependency security scanning.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the difference between source code, build artifacts, and packages',
      'Use artifact repositories: Nexus, JFrog Artifactory, AWS ECR, GitHub Packages',
      'Apply semantic versioning (semver) to releases and dependencies',
      'Scan dependencies for known CVEs with tools like Dependabot and Snyk',
      'Design an artifact promotion strategy across environments',
    ],
  },
  {
    slug: 'devops-monitoring-basics',
    title: 'Monitoring Basics',
    description:
      "You can't operate what you can't observe. Learn the fundamentals of monitoring: metrics, logs, alerts, and dashboards that keep systems healthy.",
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish between metrics, logs, traces, and events',
      'Set up basic infrastructure monitoring: CPU, memory, disk, network',
      'Define meaningful SLIs, SLOs, and error budgets',
      'Configure alert thresholds and understand alert fatigue',
      'Read and interpret basic dashboards in Grafana or CloudWatch',
    ],
  },
  {
    slug: 'devops-on-call-basics',
    title: 'On-Call & Incident Basics',
    description:
      'Every DevOps engineer will be on-call. Learn incident response fundamentals, runbooks, postmortems, and how to reduce MTTR (Mean Time to Recovery).',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the incident lifecycle: detect, triage, mitigate, resolve, postmortem',
      'Write effective runbooks that help on-call engineers respond faster',
      'Define severity levels and escalation procedures',
      'Conduct a blameless postmortem and extract actionable learnings',
      'Understand MTTR, MTTD, and how to track incident metrics',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// DEVOPS — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const DEVOPS_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'devops-docker-compose',
    title: 'Docker Compose & Multi-Container Apps',
    description:
      'Orchestrate multi-container applications locally with Docker Compose. Learn service definitions, networking, volumes, health checks, and compose for local development.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write docker-compose.yml files with services, networks, and volumes',
      'Use depends_on and healthcheck for proper service startup ordering',
      'Override compose configuration with multiple compose files',
      'Use Docker Compose for local development environments',
      'Migrate from docker-compose to Docker Swarm or Kubernetes',
    ],
  },
  {
    slug: 'devops-kubernetes-intro',
    title: 'Kubernetes Introduction',
    description:
      'Kubernetes is the de facto container orchestration platform. Learn the core concepts: Pods, Deployments, Services, ConfigMaps, and how K8s keeps applications running.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain the Kubernetes architecture: control plane vs worker nodes',
      'Deploy applications with Pods, ReplicaSets, and Deployments',
      'Expose services with ClusterIP, NodePort, LoadBalancer, and Ingress',
      'Manage configuration with ConfigMaps and Secrets',
      'Perform rolling updates and rollbacks with zero downtime',
    ],
  },
  {
    slug: 'devops-github-actions',
    title: 'GitHub Actions CI/CD',
    description:
      'GitHub Actions is the most widely used CI/CD platform. Master workflows, jobs, steps, reusable actions, secrets management, and deployment strategies.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write GitHub Actions workflows with triggers, jobs, and steps',
      'Use matrix strategies for testing across multiple environments',
      'Manage secrets and environment variables in GitHub Actions',
      'Create and publish reusable composite actions',
      'Implement deployment workflows with environment protection rules',
    ],
  },
  {
    slug: 'devops-terraform-intro',
    title: 'Terraform Introduction',
    description:
      'Infrastructure as Code with Terraform. Learn HCL syntax, providers, resources, state management, modules, and how to provision cloud infrastructure declaratively.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Write Terraform configurations with providers, resources, and outputs',
      'Understand Terraform state and why it must be stored remotely',
      'Use variables, locals, and data sources to write reusable Terraform',
      'Create and use Terraform modules to organize infrastructure code',
      'Apply the Terraform workflow: init, plan, apply, destroy',
    ],
  },
  {
    slug: 'devops-ansible-configuration',
    title: 'Ansible Configuration Management',
    description:
      'Ansible automates configuration management at scale. Learn playbooks, roles, inventory, handlers, and idempotent automation for servers and infrastructure.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write Ansible playbooks with tasks, handlers, and variables',
      'Organize Ansible code with roles and the standard directory structure',
      'Manage dynamic inventory for cloud environments',
      'Use Ansible Vault to encrypt sensitive data',
      'Apply idempotency principles to ensure safe repeated runs',
    ],
  },
  {
    slug: 'devops-aws-core-services',
    title: 'AWS Core Services for DevOps',
    description:
      'AWS powers much of the internet. Learn the essential AWS services every DevOps engineer uses: EC2, ECS, RDS, S3, VPC, IAM, CloudWatch, and Route 53.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 45,
    learningObjectives: [
      'Deploy and manage EC2 instances with security groups and IAM roles',
      'Run containers with ECS Fargate and ECR for image storage',
      'Configure VPCs with public/private subnets, NAT gateways, and route tables',
      'Apply IAM best practices: least privilege, roles, and policies',
      'Monitor infrastructure with CloudWatch metrics, logs, and alarms',
    ],
  },
  {
    slug: 'devops-centralized-logging',
    title: 'Centralized Logging',
    description:
      "Logs are your system's story. Learn how to collect, ship, store, and query logs at scale with the ELK stack, CloudWatch Logs, or Loki.",
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a log pipeline: collection, shipping, indexing, and querying',
      'Use Fluentd/Fluent Bit or Logstash to collect and forward logs',
      'Index and query logs with Elasticsearch or OpenSearch',
      'Build log dashboards in Kibana or Grafana',
      'Implement structured logging (JSON) for machine-parseable logs',
    ],
  },
  {
    slug: 'devops-metrics-prometheus-grafana',
    title: 'Metrics with Prometheus & Grafana',
    description:
      'Prometheus and Grafana are the gold standard for metrics-based observability. Learn metric collection, PromQL queries, alerting rules, and dashboard design.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the Prometheus data model: metrics, labels, and time series',
      'Instrument applications with Prometheus client libraries',
      'Write PromQL queries for rates, aggregations, and histograms',
      'Configure Alertmanager rules and notification routing',
      'Build production-ready Grafana dashboards with meaningful panels',
    ],
  },
  {
    slug: 'devops-secrets-management',
    title: 'Secrets Management',
    description:
      'Secrets in source code are a security disaster. Learn how to manage API keys, database passwords, and certificates with HashiCorp Vault, AWS Secrets Manager, or Kubernetes Secrets.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why secrets must never be committed to version control',
      'Use HashiCorp Vault for dynamic secrets and secret leasing',
      'Integrate AWS Secrets Manager with ECS and Lambda',
      'Rotate secrets automatically and audit secret access',
      'Implement least-privilege access to secrets in CI/CD pipelines',
    ],
  },
  {
    slug: 'devops-blue-green-canary',
    title: 'Blue/Green & Canary Deployments',
    description:
      'Deploy software without downtime or risk. Learn blue/green, canary, and rolling deployment strategies and when to use each.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain blue/green deployment: benefits, costs, and database migration challenges',
      'Design a canary release that gradually shifts traffic to a new version',
      'Implement feature flags to decouple deployment from feature release',
      'Use ALB weighted routing or Kubernetes for traffic splitting',
      'Define rollback criteria and automate rollback on health check failure',
    ],
  },
  {
    slug: 'devops-load-testing',
    title: 'Load Testing & Performance',
    description:
      "Know your system's limits before users find them. Learn load testing, stress testing, and performance profiling with k6, Locust, or JMeter.",
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design load tests that simulate realistic user behavior',
      'Run load tests with k6 or Locust and interpret the results',
      'Identify performance bottlenecks in web applications',
      'Define performance budgets and SLO-aligned acceptance criteria',
      'Set up automated performance tests in CI/CD pipelines',
    ],
  },
  {
    slug: 'devops-security-scanning-ci',
    title: 'Security Scanning in CI/CD',
    description:
      'Shift security left by integrating scanning into pipelines. Learn SAST, DAST, container scanning, and dependency vulnerability checking.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Integrate SAST tools (Semgrep, SonarQube) into CI/CD pipelines',
      'Scan container images for vulnerabilities with Trivy or Clair',
      'Check dependencies for CVEs with OWASP Dependency Check or Snyk',
      'Configure security gates that fail builds on critical vulnerabilities',
      'Implement DAST scanning against staging environments',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// DEVOPS — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const DEVOPS_ADVANCED: TopicConfig[] = [
  {
    slug: 'devops-kubernetes-advanced',
    title: 'Advanced Kubernetes',
    description:
      'Go deep on Kubernetes: resource management, RBAC, network policies, custom controllers, operators, and production hardening for large-scale clusters.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 50,
    learningObjectives: [
      'Configure resource requests, limits, and Quality of Service classes',
      'Implement RBAC with Roles, ClusterRoles, and ServiceAccounts',
      'Apply NetworkPolicies for pod-level network segmentation',
      'Write a Kubernetes Operator using the controller-runtime framework',
      'Harden a production Kubernetes cluster with PodSecurityAdmission and audit logging',
    ],
  },
  {
    slug: 'devops-service-mesh',
    title: 'Service Mesh (Istio/Linkerd)',
    description:
      'Service meshes provide observability, security, and traffic management without code changes. Learn Istio or Linkerd for mTLS, circuit breaking, and canary routing.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain the sidecar proxy pattern and how service meshes intercept traffic',
      'Configure mutual TLS (mTLS) for service-to-service encryption',
      'Apply traffic management rules: retries, timeouts, and circuit breakers',
      'Use Istio VirtualServices for sophisticated canary routing',
      'Analyze mesh telemetry with distributed tracing and service maps',
    ],
  },
  {
    slug: 'devops-gitops',
    title: 'GitOps with ArgoCD/Flux',
    description:
      'GitOps makes Git the single source of truth for infrastructure and applications. Learn ArgoCD or Flux to automate Kubernetes deployments declaratively.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain the GitOps principles: declarative, versioned, automated, reconciling',
      'Set up ArgoCD to sync applications from Git repositories',
      'Use App of Apps pattern to manage multiple applications',
      'Implement image update automation with Flux',
      'Design a GitOps promotion workflow across environments',
    ],
  },
  {
    slug: 'devops-platform-engineering',
    title: 'Platform Engineering',
    description:
      'Platform engineering creates Internal Developer Platforms (IDPs) that let engineers self-serve infrastructure. Learn how to build golden paths, reduce cognitive load, and scale DevOps.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain Internal Developer Platforms and why they reduce developer cognitive load',
      'Design golden paths for common scenarios: deploy a new service, add a database',
      'Build a developer portal with Backstage for service catalog and self-service',
      'Measure platform adoption with DORA metrics and developer experience surveys',
      'Apply team topologies: stream-aligned, platform, enabling, and complicated-subsystem teams',
    ],
  },
  {
    slug: 'devops-chaos-engineering',
    title: 'Chaos Engineering',
    description:
      'Build resilient systems by deliberately breaking them. Learn chaos engineering principles, experiment design, and tools like Chaos Monkey, LitmusChaos, and AWS Fault Injection Simulator.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define chaos engineering: hypothesis, experiment, blast radius, and rollback',
      'Design chaos experiments targeting network latency, pod failures, and disk pressure',
      'Run chaos experiments with LitmusChaos on Kubernetes',
      'Use AWS Fault Injection Simulator for cloud-level chaos',
      'Build a chaos maturity model for your organization',
    ],
  },
  {
    slug: 'devops-sre-incident-response',
    title: 'SRE & Incident Response',
    description:
      'Site Reliability Engineering is DevOps at Google-scale. Learn SRE principles, error budgets, toil reduction, and advanced incident response with on-call best practices.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply SRE principles: SLIs, SLOs, SLAs, and error budget policies',
      'Design an on-call rotation that minimizes burnout and maximizes coverage',
      'Conduct a rigorous postmortem with timeline reconstruction and root cause analysis',
      'Identify and eliminate toil through automation',
      'Implement an incident command structure for complex multi-team outages',
    ],
  },
  {
    slug: 'devops-multi-cloud-architecture',
    title: 'Multi-Cloud Architecture',
    description:
      'Avoid vendor lock-in and build resilient systems that span multiple cloud providers. Learn multi-cloud networking, data replication, and workload distribution.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design a multi-cloud architecture that avoids single-provider dependency',
      'Connect clouds with VPN, direct connect, or SD-WAN',
      'Replicate data across clouds with conflict resolution strategies',
      'Abstract cloud-specific APIs with tools like Crossplane or Pulumi',
      'Evaluate when multi-cloud adds value vs complexity',
    ],
  },
  {
    slug: 'devops-cloud-cost-optimization',
    title: 'Cloud Cost Optimization',
    description:
      'Cloud bills can spiral out of control. Learn FinOps principles, rightsizing, Reserved Instances, spot instances, and building cost visibility into your platform.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Analyze cloud spend with AWS Cost Explorer, GCP Cost Management, or Azure Cost Analysis',
      'Rightsize compute resources using utilization data',
      'Use Reserved Instances and Savings Plans to reduce steady-state costs',
      'Run stateless workloads on Spot/Preemptible instances safely',
      'Implement cost tagging and showback/chargeback to engineering teams',
    ],
  },
  {
    slug: 'devops-devsecops',
    title: 'DevSecOps',
    description:
      'Security must be built in, not bolted on. Learn DevSecOps: integrating security practices throughout the entire software delivery lifecycle.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a DevSecOps pipeline with security gates at every stage',
      'Implement supply chain security: SBOM generation and sigstore signing',
      'Use OPA/Gatekeeper to enforce policy as code in Kubernetes',
      'Perform threat modeling with STRIDE methodology',
      'Set up real-time threat detection with Falco or AWS GuardDuty',
    ],
  },
  {
    slug: 'devops-observability-advanced',
    title: 'Full Observability Stack',
    description:
      'Build a world-class observability platform with the three pillars: metrics, logs, and traces. Learn OpenTelemetry, distributed tracing, and SLO-based alerting.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 45,
    learningObjectives: [
      'Instrument services with OpenTelemetry for vendor-neutral observability',
      'Implement distributed tracing with Jaeger or Tempo',
      'Correlate metrics, logs, and traces for faster root cause analysis',
      'Build SLO-based alerting that reduces alert fatigue',
      'Design an observability platform with long-term retention and cost controls',
    ],
  },
  {
    slug: 'devops-pipeline-optimization',
    title: 'CI/CD Pipeline Optimization',
    description:
      'Slow pipelines kill developer productivity. Learn how to speed up builds, parallelize tests, implement smart caching, and measure pipeline performance.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 35,
    learningObjectives: [
      'Profile CI/CD pipelines to find bottlenecks using timing data',
      'Implement layer caching for Docker builds and dependency caching',
      'Parallelize test execution across multiple runners',
      'Use test impact analysis to run only tests affected by code changes',
      'Measure and improve DORA metrics: deployment frequency and lead time',
    ],
  },
  {
    slug: 'devops-infrastructure-architecture',
    title: 'Infrastructure Architecture Design',
    description:
      'Synthesize everything into production-grade infrastructure designs. Learn to design highly available, secure, and cost-effective infrastructure for real-world applications.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design a zero-downtime infrastructure upgrade strategy',
      'Architect a multi-region active-active setup for global availability',
      'Build an automated disaster recovery plan with RPO/RTO targets',
      'Review and improve an existing infrastructure architecture for security, cost, and reliability',
      'Produce infrastructure decision records (IDRs) documenting architectural choices',
    ],
  },
];

export const DEVOPS_TOPICS: TopicConfig[] = [
  ...DEVOPS_BEGINNER,
  ...DEVOPS_INTERMEDIATE,
  ...DEVOPS_ADVANCED,
];
