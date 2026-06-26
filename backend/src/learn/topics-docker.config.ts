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
  {
    slug: 'docker-internals-namespaces-cgroups',
    title: 'Container Internals: Namespaces & cgroups',
    description:
      'Dissect how Linux primitives create container isolation — namespaces for visibility, cgroups for resource accounting, and the kernel surface the runtime relies on.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map each Linux namespace (pid, net, mnt, uts, ipc, user) to the isolation guarantee it provides',
      'Trace how cgroups v2 enforces CPU, memory, and IO limits and what happens on the memory.max OOM path',
      'Explain user namespace remapping and why it underpins rootless and unprivileged containers',
      'Inspect a live container with nsenter, /proc, and lsns to observe its namespace and cgroup membership',
      'Reason about shared-kernel failure modes: noisy-neighbor contention, namespace escapes, and kernel-version coupling',
    ],
  },
  {
    slug: 'docker-debugging-troubleshooting',
    title: 'Debugging & Troubleshooting Containers',
    description:
      'Diagnose containers that crash, hang, or exit unexpectedly using exit codes, layer inspection, and ephemeral debug tooling on minimal images.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Decode container exit codes and OOMKilled, SIGTERM, and SIGKILL termination signals',
      'Attach a debug toolchain to a distroless image using docker debug or an ephemeral sidecar',
      'Inspect filesystem layers and history with docker image history and dive to locate bloat or regressions',
      'Capture and correlate stdout/stderr, stdio buffering issues, and PID 1 signal-forwarding bugs',
      'Reproduce host-versus-container behavior differences caused by DNS, time, and locale configuration',
    ],
  },
  {
    slug: 'docker-observability-metrics',
    title: 'Container Observability & Metrics',
    description:
      'Instrument the container runtime for metrics, logs, and traces using cAdvisor, Prometheus, and the OpenTelemetry collector pattern.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Export per-container CPU, memory, and IO metrics with cAdvisor and scrape them via Prometheus',
      'Distinguish cgroup-reported memory from RSS and explain why working_set drives autoscaling decisions',
      'Ship structured container logs through the json-file, journald, and fluentd logging drivers and their trade-offs',
      'Run an OpenTelemetry collector as a sidecar to fan out traces and metrics to multiple backends',
      'Define SLO-aligned alerts on container restart rate, OOM frequency, and throttled CPU periods',
    ],
  },
  {
    slug: 'docker-cicd-pipelines',
    title: 'Docker in CI/CD Pipelines',
    description:
      'Build, test, and ship images reliably inside CI/CD systems while handling cache reuse, registry auth, and the Docker-in-Docker versus socket-mount trade-off.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 28,
    learningObjectives: [
      'Compare Docker-in-Docker, socket mounting, and rootless builders (Kaniko, Buildah) for CI security and isolation',
      'Persist and restore BuildKit cache across ephemeral runners using registry and inline cache backends',
      'Authenticate to private registries from CI using short-lived OIDC tokens instead of static credentials',
      'Gate pipelines on image vulnerability scans and produce an SBOM as a build artifact',
      'Implement immutable, traceable image tagging keyed to git SHA and promote artifacts across environments without rebuilding',
    ],
  },
  {
    slug: 'docker-runtime-architecture',
    title: 'Runtime Architecture: containerd, runc & OCI',
    description:
      'Trace a docker run from the CLI down through containerd, the OCI runtime, and shim processes to understand what actually starts a container.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 32,
    learningObjectives: [
      'Map the call path from dockerd through containerd, containerd-shim, and runc to the container PID 1',
      'Explain the OCI image and runtime specifications and how they decouple builders from runtimes',
      'Describe how the shim keeps containers alive across a containerd or daemon restart',
      'Compare runc with sandboxed runtimes gVisor and Kata Containers on the isolation-versus-overhead trade-off',
      'Configure an alternate OCI runtime via the runtime handler and verify it with a running workload',
    ],
  },
];
