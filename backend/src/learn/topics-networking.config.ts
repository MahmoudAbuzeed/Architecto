import type { TopicConfig } from './topics.config';

export const NETWORKING_TOPICS: TopicConfig[] = [
  {
    slug: 'net-tcp-ip',
    title: 'TCP/IP Deep Dive',
    description:
      'Master the TCP/IP stack at a practical engineering level — handshakes, flow control, and congestion control.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Trace the TCP three-way handshake and four-way termination',
      'Explain TCP flow control with sliding window',
      'Understand TCP congestion control: slow start, AIMD',
      'Use tcpdump and Wireshark to capture TCP sessions',
      'Diagnose common TCP issues: TIME_WAIT, FIN_WAIT, retransmits',
    ],
  },
  {
    slug: 'net-dns-advanced',
    title: 'Advanced DNS',
    description:
      'Go deep on DNS — DNSSEC, split-horizon, anycast, and troubleshooting real-world DNS issues.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Trace a full DNS resolution chain with dig +trace',
      'Configure split-horizon DNS for internal/external resolution',
      'Understand DNS TTL implications for service deployments',
      'Apply DNSSEC for DNS response authentication',
      'Debug DNS-related service issues systematically',
    ],
  },
  {
    slug: 'net-http',
    title: 'HTTP/1.1, HTTP/2 & HTTP/3',
    description:
      'Understand how each HTTP version works and when to use each for performance optimization.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain HTTP/1.1 keep-alive and pipelining limitations',
      'Describe HTTP/2 multiplexing, header compression, and server push',
      "Understand HTTP/3's QUIC protocol and why it's faster on lossy networks",
      'Apply HTTP features: conditional requests, caching, content negotiation',
      'Analyze HTTP traffic with mitmproxy and Chrome DevTools',
    ],
  },
  {
    slug: 'net-load-balancing',
    title: 'Load Balancing',
    description:
      'Design and implement L4 and L7 load balancing with Nginx, HAProxy, and cloud load balancers.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure Nginx upstream for load balancing with multiple algorithms',
      'Apply sticky sessions for stateful applications',
      'Implement health checks and automatic failover',
      'Compare L4 (TCP) vs L7 (HTTP) load balancing',
      'Use AWS ALB, GCP Load Balancer, or Azure Application Gateway',
    ],
  },
  {
    slug: 'net-bgp',
    title: 'BGP & Internet Routing',
    description:
      'Understand how the internet routes packets globally with BGP — Autonomous Systems, peering, and prefix announcements.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain Autonomous Systems (ASNs) and BGP peering',
      'Understand BGP path selection and attribute manipulation',
      'Apply anycast for low-latency global service delivery',
      'Explain BGP security issues (route hijacking, RPKI)',
      'Trace route announcement with Looking Glass tools',
    ],
  },
  {
    slug: 'net-firewalls',
    title: 'Firewalls & Network Security',
    description:
      'Configure firewalls, IDS/IPS, and network segmentation for secure infrastructure.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure stateful firewalls with iptables/nftables',
      'Apply cloud security groups as stateful firewalls',
      'Implement network segmentation with VLANs and subnets',
      'Configure WAF rules for HTTP traffic protection',
      'Use Zeek or Suricata for network intrusion detection',
    ],
  },
  {
    slug: 'net-vpn',
    title: 'VPNs & Secure Tunneling',
    description:
      'Implement secure network connections with WireGuard, OpenVPN, and IPsec.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up a WireGuard VPN for secure site-to-site connectivity',
      'Configure OpenVPN for remote access',
      'Understand IPsec and IKEv2 for cloud VPN connections',
      'Compare VPN options for different use cases',
      'Troubleshoot VPN connectivity issues',
    ],
  },
  {
    slug: 'net-sdn',
    title: 'Software-Defined Networking',
    description:
      'Understand SDN and network programmability — OpenFlow, Calico, and CNI plugins for Kubernetes.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the control plane / data plane separation in SDN',
      'Use Calico for Kubernetes network policy enforcement',
      'Compare CNI plugins: Calico, Cilium, Flannel, Weave',
      'Apply eBPF for high-performance network observability and control',
      'Configure Cilium for L7 policy-aware networking',
    ],
  },
  {
    slug: 'net-performance',
    title: 'Network Performance Engineering',
    description:
      'Optimize network performance — latency, bandwidth, packet loss, and kernel networking tuning.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Measure network latency, bandwidth, and packet loss with iperf and ping',
      'Tune Linux kernel networking parameters (tcp_rmem, tcp_wmem, QUIC)',
      'Apply BBR congestion control for improved throughput',
      'Profile and reduce time to first byte (TTFB)',
      'Use DPDK for kernel-bypass high-performance networking',
    ],
  },
  {
    slug: 'net-troubleshooting',
    title: 'Network Troubleshooting',
    description:
      'Systematically diagnose and fix network problems — from DNS resolution to packet capture analysis.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the OSI model for systematic problem isolation',
      'Use tcpdump, Wireshark, and ss for packet-level debugging',
      'Diagnose intermittent connectivity issues with extended monitoring',
      'Trace network paths with traceroute, mtr, and pathping',
      'Debug microservice networking issues in Kubernetes',
    ],
  },
  {
    slug: 'net-tls-mtls',
    title: 'TLS Handshakes & Mutual TLS',
    description:
      'Understand the TLS 1.3 handshake, certificate chains, and how mutual TLS authenticates both peers in zero-trust service-to-service traffic.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Trace the TLS 1.3 handshake and contrast it with the slower 1.2 round trips',
      'Validate certificate chains, SAN matching, and trust anchors with openssl s_client',
      'Configure mutual TLS so both client and server present and verify certificates',
      'Explain session resumption, 0-RTT, and the replay risk 0-RTT introduces',
      'Diagnose failures like expired certs, hostname mismatch, and cipher mismatch',
    ],
  },
  {
    slug: 'net-service-mesh',
    title: 'Service Mesh Data & Control Planes',
    description:
      'Learn how Istio and Linkerd inject sidecar or ambient proxies to handle mTLS, retries, and traffic shifting transparently for microservices.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 32,
    learningObjectives: [
      'Distinguish the mesh control plane from the per-pod data plane proxies',
      'Configure Envoy sidecar interception of inbound and outbound pod traffic',
      'Implement traffic splitting and canary rollouts with weighted routing rules',
      'Apply automatic mTLS and per-route retry, timeout, and circuit-breaking policies',
      "Compare sidecar overhead against Istio's ambient mode and eBPF-based meshes",
    ],
  },
  {
    slug: 'net-grpc-transport',
    title: 'gRPC & Protobuf Over HTTP/2',
    description:
      'Examine how gRPC maps RPC semantics onto HTTP/2 streams, including streaming modes, deadlines, and client-side load balancing.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 28,
    learningObjectives: [
      'Map the four gRPC call types onto HTTP/2 frames and stream multiplexing',
      'Encode and decode Protobuf wire format and reason about backward compatibility',
      'Propagate deadlines, cancellation, and metadata across service boundaries',
      'Configure client-side load balancing and name resolution for gRPC channels',
      'Debug gRPC traffic with grpcurl and inspect trailers and status codes',
    ],
  },
  {
    slug: 'net-ipv6-nat',
    title: 'IPv6, NAT & Dual-Stack Networking',
    description:
      'Understand NAT and CGNAT behavior, IPv6 addressing, and the operational tradeoffs of running dual-stack production networks.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 26,
    learningObjectives: [
      'Explain how NAT and CGNAT rewrite addresses and break inbound connectivity',
      'Decompose IPv6 address structure, SLAAC, and link-local versus global scope',
      'Configure dual-stack interfaces and reason about Happy Eyeballs selection',
      'Apply NAT traversal techniques like STUN, TURN, and hole punching for P2P',
      'Diagnose dual-stack failures using ip, ss, and per-family connectivity tests',
    ],
  },
  {
    slug: 'net-realtime-transport',
    title: 'WebSockets, SSE & Realtime Transport',
    description:
      'Compare persistent transport options for realtime systems and the proxy, scaling, and backpressure failure modes each one introduces.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 28,
    learningObjectives: [
      'Trace the WebSocket HTTP upgrade handshake and framing over a single TCP connection',
      'Contrast WebSockets, Server-Sent Events, and long polling by latency and direction',
      'Configure load balancers and reverse proxies to preserve upgraded connections',
      'Design heartbeat, reconnect, and backpressure handling for unreliable clients',
      'Scale fan-out across nodes with a pub/sub backplane like Redis or NATS',
    ],
  },
];
