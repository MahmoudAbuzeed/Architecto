import type { TopicConfig } from './topics.config';

export const DOCKER_TOPICS: TopicConfig[] = [
  {
    slug: 'docker-fundamentals',
    title: 'Docker Fundamentals',
    description:
      'Understand containers, images, and the Docker workflow — build, run, push, pull.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain containers vs VMs and why Docker matters',
      'Pull images and run containers with docker run',
      'Inspect running containers with docker ps, logs, exec, inspect',
      'Manage the container lifecycle: start, stop, restart, remove',
      'Understand the Docker daemon and client architecture',
    ],
  },
  {
    slug: 'docker-images',
    title: 'Building Docker Images',
    description:
      'Write Dockerfiles that produce small, secure, reproducible images.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write Dockerfiles with FROM, RUN, COPY, CMD, ENTRYPOINT, ENV',
      'Use a .dockerignore file to exclude unnecessary files',
      'Understand image layers and how they affect build time and size',
      'Use build arguments (ARG) for dynamic build inputs',
      'Push images to Docker Hub, ECR, or GCR',
    ],
  },
  {
    slug: 'docker-multi-stage',
    title: 'Multi-Stage Builds',
    description:
      'Build small production images with multi-stage Dockerfiles — separate build and runtime stages.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write a multi-stage Dockerfile for a Node.js or Go app',
      'Copy only built artifacts to the final stage',
      'Use distroless or Alpine as minimal base images',
      'Reduce image size from 1GB to under 50MB',
      'Use build-time cache mounts for faster rebuilds',
    ],
  },
  {
    slug: 'docker-networking',
    title: 'Docker Networking',
    description:
      'Connect containers with Docker networks — bridge, host, overlay, and custom networks.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create custom bridge networks for container isolation',
      'Use Docker DNS for container name resolution',
      'Apply host networking for performance-sensitive workloads',
      'Configure overlay networks for multi-host communication',
      'Expose ports and configure port mappings',
    ],
  },
  {
    slug: 'docker-compose',
    title: 'Docker Compose',
    description:
      'Define and run multi-container applications locally with Docker Compose.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a docker-compose.yml for a multi-service application',
      'Use service dependencies with depends_on',
      'Configure environment variables and volume mounts',
      'Use Compose profiles for optional services',
      'Run integration tests with docker-compose up in CI',
    ],
  },
  {
    slug: 'docker-volumes',
    title: 'Volumes & Storage',
    description:
      'Persist container data with volumes, bind mounts, and tmpfs mounts.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create and mount Docker named volumes',
      'Apply bind mounts for development with hot reload',
      'Use tmpfs mounts for sensitive in-memory data',
      'Back up and restore Docker volumes',
      'Understand when to use volumes vs bind mounts',
    ],
  },
  {
    slug: 'docker-security',
    title: 'Container Security',
    description:
      'Harden Docker images and containers — vulnerability scanning, rootless containers, and runtime security.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Scan images for vulnerabilities with Trivy or Snyk',
      'Run containers as non-root users',
      'Apply read-only filesystems and dropped capabilities',
      'Use Docker Content Trust for image signing',
      'Apply AppArmor/seccomp profiles for syscall restriction',
    ],
  },
  {
    slug: 'docker-registry',
    title: 'Container Registries',
    description:
      'Manage container image registries — push, pull, tagging strategies, and access control.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Set up a private registry with Harbor or AWS ECR',
      'Apply image tagging strategies: semver, git SHA, latest',
      'Configure pull-through caches for public registries',
      'Implement image lifecycle policies to clean up old images',
      'Configure authentication and RBAC for registry access',
    ],
  },
  {
    slug: 'docker-buildkit',
    title: 'BuildKit & Advanced Builds',
    description:
      'Accelerate Docker builds with BuildKit — cache mounts, secret mounts, and build parallelism.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Enable BuildKit for faster, more featured builds',
      'Use cache mounts to persist npm/pip/maven caches across builds',
      'Use secret mounts for build-time credentials',
      'Build for multiple architectures with docker buildx',
      'Optimize build cache invalidation for faster CI builds',
    ],
  },
  {
    slug: 'docker-production',
    title: 'Docker in Production',
    description:
      'Run Docker containers reliably in production — health checks, resource limits, and log management.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure memory and CPU limits for resource-bound containers',
      'Implement HEALTHCHECK instructions in Dockerfiles',
      'Configure logging drivers for centralized log collection',
      'Apply container restart policies for reliability',
      'Understand the transition from Docker to Kubernetes for production scale',
    ],
  },
];
