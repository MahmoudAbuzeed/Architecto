import type { TopicConfig } from './topics.config';

export const CI_CD_TOPICS: TopicConfig[] = [
  {
    slug: 'cicd-fundamentals',
    title: 'CI/CD Fundamentals',
    description:
      'Understand Continuous Integration and Continuous Delivery — why they matter and what a healthy pipeline looks like.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain CI: automated build + test on every commit',
      'Distinguish CD (Continuous Delivery) from CD (Continuous Deployment)',
      'Identify the stages of a healthy CI/CD pipeline',
      'Explain the cost of integration delay and why frequent commits matter',
      'List the key benefits: faster feedback, reduced risk, lower MTTR',
    ],
  },
  {
    slug: 'cicd-github-actions',
    title: 'GitHub Actions',
    description:
      'Build CI/CD pipelines with GitHub Actions — workflows, jobs, steps, and reusable actions.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define workflows with YAML: on triggers, jobs, and steps',
      'Use official actions: checkout, setup-node, docker-build-push',
      'Pass secrets and environment variables safely',
      'Define job dependencies with needs:',
      'Use matrix builds for cross-version testing',
    ],
  },
  {
    slug: 'cicd-docker-builds',
    title: 'Docker Builds in CI',
    description:
      'Build, tag, and push Docker images in CI efficiently with layer caching.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build Docker images in GitHub Actions with docker/build-push-action',
      'Apply BuildKit cache mounts to speed up CI image builds',
      'Tag images with git SHA and semantic version tags',
      'Push images to GHCR, ECR, or Docker Hub',
      'Scan images for vulnerabilities in CI with Trivy',
    ],
  },
  {
    slug: 'cicd-testing-pipeline',
    title: 'Testing in CI Pipelines',
    description:
      'Structure a comprehensive test pipeline — unit, integration, E2E, and performance tests.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Structure tests by speed: fast unit tests first, slow E2E last',
      'Fail fast: stop the pipeline on first test failure type',
      'Collect and publish JUnit XML test reports',
      'Run E2E tests in Docker Compose in CI',
      'Implement test sharding for parallel execution',
    ],
  },
  {
    slug: 'cicd-environments',
    title: 'Environment Management',
    description:
      'Manage multiple environments in CI/CD — dev, staging, production — with promotion gates.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define environment promotion pipelines (dev → staging → prod)',
      'Apply environment-specific configuration with Vault or Secrets Manager',
      'Implement manual approval gates for production deployments',
      'Use ephemeral preview environments for pull requests',
      'Configure environment-specific health checks',
    ],
  },
  {
    slug: 'cicd-deployment-strategies',
    title: 'Deployment Strategies',
    description:
      'Deploy safely with blue-green, canary, rolling, and feature flag deployments.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement blue-green deployments for zero-downtime releases',
      'Apply canary deployments with traffic splitting',
      'Use rolling deployments with max unavailable and surge settings',
      'Integrate feature flags for dark launches',
      'Automate rollback on health check failures',
    ],
  },
  {
    slug: 'cicd-gitops',
    title: 'GitOps',
    description:
      'Manage infrastructure and application deployments with GitOps — ArgoCD and Flux.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply GitOps principles: Git as the single source of truth',
      'Set up ArgoCD for declarative Kubernetes deployments',
      'Configure Flux CD for automated reconciliation',
      'Manage secrets in GitOps with Sealed Secrets or External Secrets',
      'Implement multi-cluster GitOps with ApplicationSets',
    ],
  },
  {
    slug: 'cicd-pipeline-performance',
    title: 'Pipeline Performance',
    description:
      'Speed up slow CI/CD pipelines — caching, parallelism, and incremental builds.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Cache npm, pip, maven, and Go modules across runs',
      'Apply job parallelism and matrix builds',
      'Use monorepo build tools (Turborepo, Nx) for affected-only builds',
      'Measure and track pipeline durations over time',
      'Apply incremental test execution with test impact analysis',
    ],
  },
  {
    slug: 'cicd-security',
    title: 'Security in CI/CD (DevSecOps)',
    description:
      'Shift security left with SAST, DAST, dependency scanning, and secrets detection.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run SAST with CodeQL, Semgrep, or SonarQube in CI',
      'Scan dependencies for CVEs with Dependabot or Snyk',
      'Detect secrets in code with TruffleHog or GitGuardian',
      'Apply DAST with OWASP ZAP in staging pipelines',
      'Implement SLSA supply chain security practices',
    ],
  },
  {
    slug: 'cicd-observability',
    title: 'Pipeline Observability',
    description:
      'Monitor CI/CD pipeline health — duration trends, failure rates, and DORA metrics.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Track DORA metrics: deployment frequency, lead time, MTTR, change failure rate',
      'Monitor pipeline duration and failure trends',
      'Set up alerting for pipeline failures on protected branches',
      'Correlate pipeline metrics with production incident rate',
      'Use LinearB, Sleuth, or custom dashboards for DORA metrics',
    ],
  },
];
