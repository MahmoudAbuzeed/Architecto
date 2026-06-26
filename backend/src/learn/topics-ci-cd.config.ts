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
  {
    slug: 'cicd-reusable-workflows',
    title: 'Reusable Workflows and Pipeline Templating',
    description:
      'Eliminate copy-paste pipeline sprawl with reusable workflows, composite actions, and shared templates across many repositories.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 28,
    learningObjectives: [
      'Factor shared logic into GitHub reusable workflows (workflow_call) with typed inputs, outputs, and secrets: inherit',
      'Build composite actions to package multi-step logic and compare them against reusable workflows for granularity and isolation',
      'Pin third-party and shared actions to a full commit SHA to mitigate tag-mutation supply-chain attacks',
      'Centrally govern pipelines with GitLab includes or Azure DevOps template extends to enforce required stages',
      'Version and roll out template changes safely so a breaking edit cannot simultaneously brick every consuming pipeline',
    ],
  },
  {
    slug: 'cicd-artifact-release-management',
    title: 'Artifact and Release Management',
    description:
      'Treat build outputs as immutable, traceable artifacts: version, store, promote, and release them with provenance instead of rebuilding per environment.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Enforce build-once-promote-many so the exact artifact tested in staging is the bit-identical artifact shipped to production',
      'Apply semantic versioning and immutable, content-addressed tags (digests) instead of mutable tags like latest',
      'Manage repositories and retention in Artifactory, Nexus, GHCR, or ECR including lifecycle and cleanup policies',
      'Generate a CycloneDX or SPDX SBOM and attach signed provenance attestations with Sigstore cosint and SLSA',
      "Automate changelogs and release notes from Conventional Commits, and reason about a bad artifact's blast radius across consumers",
    ],
  },
  {
    slug: 'cicd-runner-infrastructure',
    title: 'CI Runner Infrastructure and Scaling',
    description:
      'Design the compute behind pipelines: self-hosted versus hosted runners, autoscaling fleets, and isolation for untrusted workloads.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 32,
    learningObjectives: [
      'Compare hosted and self-hosted runners across cost, cold-start latency, network access, and maintenance burden',
      'Autoscale ephemeral runners on Kubernetes with Actions Runner Controller (ARC) or GitLab Kubernetes executor to absorb bursty load',
      'Harden runners against poisoned-pipeline and cache-poisoning attacks by isolating untrusted fork PRs and scoping credentials',
      'Tune concurrency, queue depth, and per-job resource limits to bound CI cost while protecting p95 pipeline latency',
      'Diagnose flaky and slow builds caused by noisy-neighbor contention, runner disk pressure, and stale or unbounded caches',
    ],
  },
];
