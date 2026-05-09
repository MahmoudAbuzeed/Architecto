import type { TopicConfig } from './topics.config';

export const COMPUTER_NETWORKS_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'cn-osi-model',
    title: 'The OSI Model',
    description:
      'Understand the 7-layer OSI model and how it maps to real-world protocols.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Name and describe all 7 OSI layers with concrete examples',
      'Map common protocols to their OSI layer (HTTP=L7, TCP=L4, IP=L3)',
      'Explain encapsulation and how data is wrapped as it descends the stack',
      'Distinguish the OSI model from the TCP/IP model (4 layers)',
      'Use OSI layers to diagnose network issues systematically',
    ],
  },
  {
    slug: 'cn-tcp-udp',
    title: 'TCP vs UDP',
    description:
      "Understand the two core transport protocols — when to use TCP's reliability vs UDP's speed.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the TCP three-way handshake (SYN, SYN-ACK, ACK)',
      "Describe TCP's reliability mechanisms: ACKs, retransmits, flow control",
      'Explain why UDP is faster and when to use it (video, DNS, gaming)',
      'Understand TCP connection termination (four-way FIN)',
      'Use tcpdump or Wireshark to inspect TCP/UDP packets',
    ],
  },
  {
    slug: 'cn-http-https',
    title: 'HTTP, HTTPS & TLS',
    description:
      'Understand how HTTP works, what TLS adds, and how browsers and servers communicate securely.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Trace a complete HTTP request-response cycle',
      'Explain HTTP methods, status codes, and headers',
      'Describe the TLS handshake and what it establishes',
      'Compare HTTP/1.1, HTTP/2, and HTTP/3 (QUIC)',
      'Diagnose HTTP issues using browser DevTools and curl',
    ],
  },
  {
    slug: 'cn-dns',
    title: 'DNS: Domain Name System',
    description:
      'Understand how DNS resolves domain names to IP addresses — the phonebook of the internet.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the DNS resolution process: recursive and iterative lookups',
      'Describe DNS record types: A, AAAA, CNAME, MX, TXT, NS',
      'Understand TTL and DNS caching',
      'Diagnose DNS issues with dig and nslookup',
      'Explain how DNS load balancing and geo-routing work',
    ],
  },
  {
    slug: 'cn-ip-addressing',
    title: 'IP Addressing & Subnetting',
    description:
      'Master IPv4 and IPv6 addressing, CIDR notation, subnetting, and network design basics.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain IPv4 address classes and CIDR notation',
      'Calculate subnet masks, network addresses, and broadcast addresses',
      'Understand private vs public IP ranges (RFC 1918)',
      'Explain how NAT works and why it exists',
      'Understand the motivation for IPv6 and its address format',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'cn-routing',
    title: 'Routing & Switching',
    description:
      'Understand how routers and switches forward packets — ARP, routing tables, BGP basics.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how a router uses a routing table to forward packets',
      'Describe ARP (Address Resolution Protocol) and MAC addresses',
      'Understand static routes vs dynamic routing protocols (OSPF, BGP)',
      "Explain BGP's role in internet routing between autonomous systems",
      "Trace a packet's path using traceroute",
    ],
  },
  {
    slug: 'cn-load-balancing-networking',
    title: 'Load Balancers & Reverse Proxies',
    description:
      'Understand how load balancers distribute traffic at L4 and L7, and how reverse proxies work.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish L4 (transport) and L7 (application) load balancing',
      'Compare load balancing algorithms: round-robin, least connections, IP hash',
      'Configure Nginx or HAProxy as a load balancer',
      'Explain sticky sessions and when to avoid them',
      'Use health checks for automatic failover',
    ],
  },
  {
    slug: 'cn-firewalls-security',
    title: 'Firewalls, VPNs & Network Security',
    description:
      'Protect networks with firewalls, VPNs, and security groups — defense in depth for network layers.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure stateful firewalls and security group rules',
      'Explain how VPNs (IPsec, WireGuard) create secure tunnels',
      'Apply network segmentation with VLANs and subnets',
      'Understand DDoS attacks and mitigation strategies',
      'Use WAFs (Web Application Firewalls) to protect HTTP traffic',
    ],
  },
  {
    slug: 'cn-websockets-realtime',
    title: 'WebSockets & Real-Time Protocols',
    description:
      'Build real-time applications with WebSockets, SSE, and understand the protocols underneath.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how WebSocket upgrades an HTTP connection',
      'Compare WebSockets vs Server-Sent Events vs long polling',
      'Build a real-time notification system using WebSockets',
      'Handle reconnection, heartbeats, and message ordering',
      'Scale WebSocket servers with sticky load balancing or pub/sub',
    ],
  },
  {
    slug: 'cn-cdn',
    title: 'CDNs & Edge Networks',
    description:
      'Understand Content Delivery Networks — how they cache, accelerate, and protect web applications globally.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain what a CDN does and how edge caching works',
      'Configure cache-control headers for CDN optimization',
      'Use CloudFront, Cloudflare, or Fastly for static and dynamic content',
      'Apply cache invalidation strategies',
      'Use CDNs for DDoS protection and WAF capabilities',
    ],
  },
  // ADVANCED
  {
    slug: 'cn-network-performance',
    title: 'Network Performance & Optimization',
    description:
      'Diagnose and fix network performance issues — latency, bandwidth, TCP tuning, and connection pooling.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Measure and reduce network latency (RTT, time to first byte)',
      'Understand TCP congestion control (CUBIC, BBR)',
      'Optimize HTTP connections with keep-alive, pipelining, multiplexing',
      'Use HTTP/2 server push and HTTP/3 QUIC for performance',
      'Profile network performance with Chrome DevTools waterfall',
    ],
  },
  {
    slug: 'cn-service-discovery',
    title: 'Service Discovery & mTLS',
    description:
      'In microservice environments, discover services dynamically and secure communication with mTLS.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement service discovery with Consul or Kubernetes DNS',
      "Explain mutual TLS (mTLS) and why it's used in service meshes",
      'Configure mTLS with Istio or a custom certificate authority',
      'Implement zero-trust networking principles',
      'Debug service-to-service communication failures',
    ],
  },
  {
    slug: 'cn-grpc',
    title: 'gRPC & Protocol Buffers',
    description:
      'Build high-performance, strongly typed service-to-service communication with gRPC and Protocol Buffers.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define gRPC services and messages with Protocol Buffers',
      'Generate client and server code from .proto files',
      'Compare gRPC vs REST for internal service communication',
      'Implement server-streaming and bidirectional streaming RPCs',
      'Handle errors, deadlines, and retries in gRPC',
    ],
  },
];
