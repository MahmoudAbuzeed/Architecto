import type { TopicConfig } from './topics.config';

export const SERVICE_MESH_TOPICS: TopicConfig[] = [
  {
    slug: 'sm-fundamentals',
    title: 'Service Mesh Fundamentals',
    description:
      'Understand what a service mesh is, what problems it solves, and the sidecar proxy pattern.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the service mesh concept and the sidecar proxy pattern',
      'Identify problems solved by a mesh: mTLS, observability, traffic management',
      'Distinguish the data plane from the control plane',
      'Compare service mesh options: Istio, Linkerd, Consul Connect',
      'Understand the latency overhead trade-off of a service mesh',
    ],
  },
  {
    slug: 'sm-istio-setup',
    title: 'Istio Installation & Architecture',
    description:
      "Install and understand Istio's architecture — istiod control plane, Envoy sidecar, and observability integrations.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Install Istio on a Kubernetes cluster with istioctl',
      'Enable sidecar injection with namespace labels',
      "Understand istiod's role: certificate authority + config distribution",
      'Inspect Envoy sidecar configuration with istioctl proxy-config',
      'Connect Istio to Prometheus, Grafana, and Jaeger',
    ],
  },
  {
    slug: 'sm-mtls',
    title: 'Mutual TLS (mTLS)',
    description:
      'Secure service-to-service communication with automatic mTLS certificate management.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Enable STRICT mTLS mode for a namespace',
      'Inspect mTLS certificates with istioctl authn tls-check',
      'Configure PeerAuthentication for per-workload mTLS policy',
      "Rotate certificates automatically with Istio's CA",
      'Debug mTLS handshake failures in Envoy logs',
    ],
  },
  {
    slug: 'sm-traffic-management',
    title: 'Traffic Management',
    description:
      'Control service traffic with VirtualServices, DestinationRules, and Gateway resources.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define VirtualService for HTTP traffic routing rules',
      'Apply DestinationRule for load balancing and circuit breaking',
      'Configure traffic splitting for canary deployments (10%/90%)',
      'Use header-based routing for A/B testing',
      'Implement retry and timeout policies',
    ],
  },
  {
    slug: 'sm-canary-deployments',
    title: 'Canary & Progressive Deployments',
    description:
      'Implement progressive delivery with Istio traffic splitting and Argo Rollouts.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a canary deployment with Istio traffic weights',
      'Use Argo Rollouts for automated canary analysis',
      'Define analysis templates based on Prometheus metrics',
      'Implement blue/green deployments with Istio',
      'Automate rollback on metric threshold violations',
    ],
  },
  {
    slug: 'sm-observability',
    title: 'Service Mesh Observability',
    description:
      'Gain full visibility into service-to-service traffic with Kiali, Jaeger, and Grafana.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Kiali for service topology visualization',
      'Trace requests with Jaeger distributed tracing through the mesh',
      'Build Grafana dashboards from Istio metrics',
      'Configure custom Prometheus metrics from Envoy telemetry',
      'Identify and debug latency hotspots in the service graph',
    ],
  },
  {
    slug: 'sm-circuit-breaking',
    title: 'Circuit Breaking & Outlier Detection',
    description:
      'Implement circuit breaking and outlier detection to protect services from cascading failures.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure connection pool limits in DestinationRule',
      'Apply outlier detection to eject unhealthy endpoints',
      'Simulate circuit breaking with fault injection',
      'Monitor circuit breaker state in Envoy metrics',
      'Design circuit breaker thresholds for production services',
    ],
  },
  {
    slug: 'sm-linkerd',
    title: 'Linkerd: A Simpler Service Mesh',
    description:
      'Deploy Linkerd as a lightweight, operator-friendly alternative to Istio.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Install Linkerd with the Linkerd CLI',
      'Inject the Linkerd proxy with annotation-based injection',
      'Observe traffic with the linkerd viz extension',
      'Apply traffic policies for retries and timeouts',
      'Compare Linkerd vs Istio operational complexity',
    ],
  },
  {
    slug: 'sm-multi-cluster',
    title: 'Multi-Cluster Service Mesh',
    description:
      'Connect services across multiple Kubernetes clusters with Istio multi-cluster federation.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure Istio multi-primary or primary-remote topology',
      'Federate service discovery across clusters',
      'Apply cross-cluster traffic management',
      'Manage certificates across clusters with cert-manager',
      'Test cross-cluster failover scenarios',
    ],
  },
  {
    slug: 'sm-ambient-mesh',
    title: 'Ambient Mesh & Sidecarless Architecture',
    description:
      "Explore Istio's Ambient Mesh — the next evolution that removes the sidecar proxy overhead.",
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the sidecar overhead problem and why Ambient Mesh solves it',
      'Understand the ztunnel node-level proxy architecture',
      'Install Istio Ambient Mesh on a cluster',
      'Apply Waypoint proxies for L7 policy enforcement',
      'Compare Ambient Mesh performance vs sidecar mesh',
    ],
  },
  {
    slug: 'sm-authorization-policies',
    title: 'L7 Authorization Policies & RBAC',
    description:
      'Enforce fine-grained service-to-service access control with Istio AuthorizationPolicy resources operating on workload identity, HTTP methods, and paths.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 28,
    learningObjectives: [
      'Write ALLOW and DENY AuthorizationPolicy rules scoped to namespace, workload, and path',
      'Bind policies to mTLS-derived SPIFFE principals rather than IP addresses',
      'Model deny-by-default posture and reason about rule evaluation precedence',
      "Validate enforcement against Envoy's RBAC filter using istioctl and access logs",
      'Diagnose common failure modes: missing mTLS, principal mismatch, and ordering bugs',
    ],
  },
  {
    slug: 'sm-egress-control',
    title: 'Egress Traffic Control & External Services',
    description:
      'Govern outbound traffic leaving the mesh using ServiceEntry, egress gateways, and registry-only outbound policy to enforce allow-lists and observability for third-party calls.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Register external dependencies with ServiceEntry and resolve DNS vs static endpoints',
      'Route outbound traffic through a dedicated egress gateway for centralized policy',
      'Switch outboundTrafficPolicy to REGISTRY_ONLY to block undeclared egress',
      'Apply TLS origination at the egress gateway to offload mTLS to external endpoints',
      'Trade off egress gateway latency and SPOF risk against audit and firewall requirements',
    ],
  },
  {
    slug: 'sm-fault-injection',
    title: 'Fault Injection & Resilience Testing',
    description:
      'Use Istio fault injection to inject latency and aborts, then validate retry, timeout, and circuit-breaking behavior under controlled failure as part of chaos engineering.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 26,
    learningObjectives: [
      'Inject HTTP abort and delay faults via VirtualService with percentage targeting',
      'Verify retry budgets and per-try timeouts interact correctly under injected latency',
      'Distinguish client-side retries from server overload and avoid retry-storm amplification',
      'Integrate mesh fault injection into chaos experiments with tools like Litmus or Chaos Mesh',
      'Measure steady-state SLOs and error budgets before and after fault scenarios',
    ],
  },
  {
    slug: 'sm-rate-limiting',
    title: 'Rate Limiting with Envoy',
    description:
      'Implement local (token-bucket) and global (Envoy RLS) rate limiting in the mesh to protect upstreams, enforce tenant quotas, and shed load gracefully.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure local rate limiting with EnvoyFilter using a token-bucket per sidecar',
      'Deploy a global rate limit service backed by Redis for cross-replica quota enforcement',
      'Define rate limit descriptors keyed on headers, path, and source identity',
      'Compare local vs global limiting on accuracy, latency, and shared-state cost',
      'Return RFC-compliant 429 responses with Retry-After and surface limit metrics',
    ],
  },
  {
    slug: 'sm-spiffe-spire',
    title: 'Workload Identity with SPIFFE & SPIRE',
    description:
      'Understand how SPIFFE IDs and SPIRE issue short-lived, attested workload identities that underpin mesh mTLS and enable cross-mesh and non-Kubernetes trust federation.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 32,
    learningObjectives: [
      'Explain the SPIFFE ID URI scheme and how SVIDs encode workload identity in X.509 certs',
      'Describe SPIRE server and agent roles, node attestation, and workload attestation',
      'Integrate SPIRE as the mesh CA to replace istiod-issued identities',
      'Federate trust domains across clusters and meshes using SPIFFE bundle endpoints',
      'Contrast short-lived attested SVIDs with long-lived static credentials on rotation and blast radius',
    ],
  },
];
