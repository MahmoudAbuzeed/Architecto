import type { TopicConfig } from './topics.config';

export const REALTIME_WEB_TOPICS: TopicConfig[] = [
  {
    slug: 'rt-websockets',
    title: 'WebSockets',
    description:
      'Build full-duplex communication channels between browser and server for real-time applications.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how WebSocket upgrades an HTTP connection',
      'Implement a WebSocket server with Node.js (ws library)',
      'Connect to WebSocket from the browser',
      'Handle reconnection on connection drops',
      'Implement heartbeat/ping-pong for connection health',
    ],
  },
  {
    slug: 'rt-server-sent-events',
    title: 'Server-Sent Events (SSE)',
    description:
      'Push updates from server to browser with SSE — the simpler alternative to WebSockets for one-way streaming.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the SSE protocol and its advantages over polling',
      'Implement an SSE endpoint in Node.js/Express',
      'Connect to SSE in the browser with EventSource API',
      'Handle event types, IDs, and reconnection',
      'Compare SSE vs WebSockets for different use cases',
    ],
  },
  {
    slug: 'rt-polling-long-polling',
    title: 'Polling & Long Polling',
    description:
      'Understand traditional polling and long polling — the fallback patterns when WebSockets are not available.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement short polling with setInterval',
      'Implement long polling with held HTTP responses',
      'Understand the server resource implications of long polling',
      'Compare polling, long polling, SSE, and WebSockets',
      'Choose the right approach for your browser support requirements',
    ],
  },
  {
    slug: 'rt-socketio',
    title: 'Socket.io in Production',
    description:
      'Build scalable real-time applications with Socket.io — rooms, namespaces, and Redis adapter.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Socket.io with Express/NestJS',
      'Use rooms and namespaces for message routing',
      'Implement private messaging and group chat',
      'Scale Socket.io horizontally with Redis adapter',
      'Handle reconnection and event acknowledgments',
    ],
  },
  {
    slug: 'rt-webrtc',
    title: 'WebRTC: Peer-to-Peer Communication',
    description:
      'Build video calls, voice chat, and data channels with WebRTC — signaling, ICE candidates, and media streams.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain WebRTC signaling, ICE candidates, and STUN/TURN',
      'Implement a signaling server with WebSockets',
      'Establish a peer connection with RTCPeerConnection',
      'Share camera/microphone streams between peers',
      'Handle NAT traversal with TURN servers',
    ],
  },
  {
    slug: 'rt-collaborative-editing',
    title: 'Collaborative Editing & CRDTs',
    description:
      'Build Google Docs-like real-time collaborative editing with CRDTs and operational transformation.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the challenges of conflict-free real-time collaboration',
      'Compare OT (Operational Transformation) vs CRDTs',
      'Use Yjs for CRDT-based collaborative editing',
      'Implement real-time presence (cursors, selection)',
      'Build a collaborative text editor with Yjs + Tiptap',
    ],
  },
  {
    slug: 'rt-pub-sub-architecture',
    title: 'Pub/Sub Architecture for Real-Time',
    description:
      'Use Redis Pub/Sub, Kafka, and Ably to broadcast real-time events across distributed systems.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement Redis Pub/Sub for real-time event broadcasting',
      'Use a managed service (Ably, Pusher) for scalable real-time',
      'Design event schemas for real-time systems',
      'Handle event ordering and at-least-once delivery',
      'Monitor real-time message throughput and latency',
    ],
  },
  {
    slug: 'rt-live-updates',
    title: 'Live Data: Dashboards & Feeds',
    description:
      'Build live dashboards, activity feeds, and notification systems with efficient real-time patterns.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a real-time notification system',
      'Build a live activity feed with infinite scroll + real-time updates',
      'Implement a live dashboard with WebSockets + React Query',
      'Optimize client-side rendering of high-frequency updates',
      'Handle backpressure and throttle client update rates',
    ],
  },
  {
    slug: 'rt-scaling',
    title: 'Scaling Real-Time Systems',
    description:
      'Scale WebSocket servers, manage millions of connections, and maintain low latency under load.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Scale WebSocket servers horizontally with sticky sessions',
      'Use Redis or NATS for cross-server message routing',
      'Implement connection draining for zero-downtime deploys',
      'Monitor WebSocket connection health at scale',
      'Design for 100K+ concurrent connections',
    ],
  },
  {
    slug: 'rt-edge-streaming',
    title: 'Edge Streaming with Vercel & Cloudflare',
    description:
      'Stream AI responses, data, and HTML from the edge using the Fetch API Streams and ReadableStream.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use ReadableStream and WritableStream APIs',
      'Implement streaming AI responses (LLM token streaming)',
      'Stream server rendering with React 18 renderToPipeableStream',
      'Deploy streaming edge functions to Cloudflare Workers',
      'Handle backpressure in browser-side stream consumers',
    ],
  },
  {
    slug: 'rt-testing',
    title: 'Testing Real-Time Systems',
    description:
      'Test WebSocket connections, event ordering, and real-time collaboration features reliably.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Mock WebSocket connections in Jest/Vitest tests',
      'Test Socket.io event handlers with event simulation',
      'Write integration tests for real-time features with Playwright',
      'Test reconnection and disconnection scenarios',
      'Load test WebSocket servers with artillery or k6',
    ],
  },
  {
    slug: 'rt-websocket-security',
    title: 'Securing WebSocket Connections',
    description:
      'Authenticate, authorize, and harden WebSocket and SSE endpoints against hijacking, CSWSH, and resource-exhaustion attacks.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Authenticate the WebSocket handshake using short-lived tokens passed via subprotocol or query param, and re-validate on reconnect',
      'Prevent Cross-Site WebSocket Hijacking (CSWSH) by enforcing strict Origin header allowlists since CORS does not protect the upgrade',
      'Enforce per-connection and per-message authorization checks rather than trusting the handshake alone',
      'Mitigate DoS by capping concurrent connections per user, applying per-IP rate limits, and bounding inbound frame and message size',
      'Defend against Slowloris-style and ping-flood abuse with idle timeouts, backpressure limits, and heartbeat-based dead-connection eviction',
    ],
  },
  {
    slug: 'rt-binary-protocols-compression',
    title: 'Binary Protocols & Message Compression',
    description:
      'Reduce real-time bandwidth and latency with binary serialization, WebSocket frame fragmentation, and per-message deflate trade-offs.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast text frames (JSON) with binary frames using MessagePack, Protobuf, or FlatBuffers and measure payload-size reductions',
      'Explain the WebSocket framing layer: opcodes, FIN bit, masking, and how fragmentation splits large messages across frames',
      'Configure permessage-deflate and reason about its CPU cost, context-takeover memory trade-off, and CRIME-style compression risks',
      'Design delta encoding and field-level diffing to send only changed state instead of full snapshots',
      "Profile serialization and compression overhead under load to decide when binary protocols actually beat gzipped JSON",
    ],
  },
];
