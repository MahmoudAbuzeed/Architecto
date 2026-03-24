import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import path from 'path';



import { extraTemplates } from './seed-templates-extra';

const prisma = new PrismaClient();

const templates = [
  {
    name: 'E-Commerce Platform',
    description: 'Full-featured e-commerce platform with product catalog, shopping cart, checkout, payments, and order management. Designed for millions of products and high-traffic sales events.',
    category: 'E-Commerce',
    difficulty: 'advanced',
    isFeatured: true,
    tags: ['microservices', 'payments', 'catalog', 'search'],
    designJson: {
      summary: 'A microservices-based e-commerce platform built for scale. Uses event-driven architecture for order processing, Elasticsearch for product search, and a CQRS pattern for separating read-heavy catalog browsing from write-heavy order processing.',
      components: [
        { name: 'API Gateway', type: 'gateway', description: 'Single entry point for all client requests', technology: 'Kong / AWS API Gateway', responsibilities: ['Rate limiting', 'Auth routing', 'Request transformation'], communicatesWith: ['Product Service', 'Cart Service', 'Order Service'] },
        { name: 'Product Service', type: 'service', description: 'Manages product catalog and inventory', technology: 'Node.js + Express', responsibilities: ['CRUD products', 'Inventory management', 'Search indexing'], communicatesWith: ['PostgreSQL', 'Elasticsearch', 'Redis'] },
        { name: 'Cart Service', type: 'service', description: 'Handles shopping cart operations', technology: 'Node.js + Express', responsibilities: ['Add/remove items', 'Price calculation', 'Cart persistence'], communicatesWith: ['Redis', 'Product Service'] },
        { name: 'Order Service', type: 'service', description: 'Processes orders and payments', technology: 'Node.js + Express', responsibilities: ['Order creation', 'Payment orchestration', 'Order status tracking'], communicatesWith: ['PostgreSQL', 'Stripe', 'SQS'] },
        { name: 'Search Service', type: 'search', description: 'Full-text product search', technology: 'Elasticsearch', responsibilities: ['Indexing', 'Faceted search', 'Autocomplete'], communicatesWith: ['Product Service'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Web/Mobile Client"] --> CDN["CloudFront CDN"]\n  Client --> APIGW["API Gateway"]\n  APIGW --> ProductSvc["Product Service"]\n  APIGW --> CartSvc["Cart Service"]\n  APIGW --> OrderSvc["Order Service"]\n  ProductSvc --> PG["PostgreSQL"]\n  ProductSvc --> ES["Elasticsearch"]\n  CartSvc --> Redis["Redis Cache"]\n  OrderSvc --> PG\n  OrderSvc --> Stripe["Stripe Payments"]\n  OrderSvc --> SQS["SQS Queue"]\n  SQS --> NotifWorker["Notification Worker"]',
        sequence: 'sequenceDiagram\n  participant Client\n  participant API\n  participant Cart\n  participant Order\n  participant Stripe\n  participant DB\n  Client->>API: POST /checkout\n  API->>Cart: Get cart items\n  Cart-->>API: Cart data\n  API->>Order: Create order\n  Order->>Stripe: Charge payment\n  Stripe-->>Order: Payment confirmed\n  Order->>DB: Save order\n  Order-->>API: Order confirmed\n  API-->>Client: 200 OK',
        dataFlow: 'graph LR\n  Products["Product Updates"] --> PG["PostgreSQL"]\n  PG --> Sync["Change Data Capture"]\n  Sync --> ES["Elasticsearch Index"]\n  Orders["New Orders"] --> SQS["SQS Queue"]\n  SQS --> Email["Email Service"]\n  SQS --> Analytics["Analytics Pipeline"]',
      },
      databaseDesign: {
        recommendation: 'Polyglot persistence: PostgreSQL for transactional data, Elasticsearch for search, Redis for caching and sessions.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Products, orders, users — ACID transactions for financial data', schema: 'users, products, orders, order_items, inventory, payments', scalingStrategy: 'Read replicas + connection pooling via PgBouncer' },
          { name: 'Redis', type: 'Redis', purpose: 'Cart storage, session cache, product cache', schema: 'Key-value with TTL', scalingStrategy: 'Redis Cluster with 3 shards' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/products', method: 'GET', description: 'Search and list products', service: 'Product Service', requestBody: 'Query params: q, category, page, limit', responseBody: '{ products: Product[], total: number }' },
        { endpoint: 'POST /api/v1/cart/items', method: 'POST', description: 'Add item to cart', service: 'Cart Service', requestBody: '{ productId, quantity }', responseBody: '{ cart: CartItem[] }' },
        { endpoint: 'POST /api/v1/orders', method: 'POST', description: 'Create order from cart', service: 'Order Service', requestBody: '{ shippingAddress, paymentMethodId }', responseBody: '{ orderId, status, total }' },
        { endpoint: 'GET /api/v1/orders/:id', method: 'GET', description: 'Get order status', service: 'Order Service', requestBody: 'None', responseBody: '{ order: Order }' },
      ],
      scalingNotes: { strategy: 'Horizontal scaling with auto-scaling groups per service', bottlenecks: ['Database connections during flash sales', 'Search indexing lag'], caching: 'Redis for product catalog (5min TTL), cart (24h), session (1h)', loadBalancing: 'ALB with path-based routing per service', estimatedCapacity: '10K RPS on 3 instances per service' },
      tradeoffs: [
        { decision: 'Microservices over monolith', alternatives: ['Monolith', 'Modular monolith'], reasoning: 'Independent scaling of search and order processing during flash sales', risks: 'Higher operational complexity, distributed transactions' },
        { decision: 'Elasticsearch for search', alternatives: ['PostgreSQL full-text search', 'Algolia'], reasoning: 'Faceted search, autocomplete, and custom relevance scoring needed', risks: 'Index sync lag, additional infrastructure cost' },
      ],
      techStack: { frontend: 'Next.js with React', backend: 'Node.js + Express microservices', databases: 'PostgreSQL, Redis, Elasticsearch', infrastructure: 'AWS ECS, ALB, CloudFront, S3', monitoring: 'Datadog APM + CloudWatch', reasoning: 'Node.js ecosystem consistency, AWS managed services reduce ops burden' },
    },
  },
  {
    name: 'Real-Time Chat Application',
    description: 'Scalable messaging platform with real-time delivery, read receipts, typing indicators, and message history. Supports 1:1 and group conversations.',
    category: 'Real-Time',
    difficulty: 'intermediate',
    tags: ['websocket', 'messaging', 'presence'],
    designJson: {
      summary: 'A WebSocket-based chat application using a pub/sub architecture for message delivery. Redis handles presence tracking and message fan-out to connected clients across multiple server instances.',
      components: [
        { name: 'WebSocket Gateway', type: 'gateway', description: 'Manages persistent WebSocket connections', technology: 'Node.js + Socket.IO', responsibilities: ['Connection management', 'Message routing', 'Presence tracking'], communicatesWith: ['Redis Pub/Sub', 'Message Service'] },
        { name: 'Message Service', type: 'service', description: 'Handles message persistence and history', technology: 'Node.js + Express', responsibilities: ['Store messages', 'Fetch history', 'Search messages'], communicatesWith: ['Cassandra', 'Redis'] },
        { name: 'Presence Service', type: 'service', description: 'Tracks online/offline status', technology: 'Node.js', responsibilities: ['Online status', 'Last seen', 'Typing indicators'], communicatesWith: ['Redis'] },
        { name: 'Push Notification Service', type: 'service', description: 'Sends push notifications for offline users', technology: 'Node.js', responsibilities: ['FCM/APNs integration', 'Notification preferences'], communicatesWith: ['SQS', 'FCM'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Chat Client"] --> LB["Load Balancer"]\n  LB --> WS1["WebSocket Server 1"]\n  LB --> WS2["WebSocket Server 2"]\n  WS1 --> RedisPub["Redis Pub/Sub"]\n  WS2 --> RedisPub\n  WS1 --> MsgSvc["Message Service"]\n  MsgSvc --> Cassandra["Cassandra"]\n  MsgSvc --> RedisCache["Redis Cache"]\n  WS1 --> PresenceSvc["Presence Service"]\n  PresenceSvc --> RedisCache',
        sequence: 'sequenceDiagram\n  participant Sender\n  participant WS as WebSocket Server\n  participant Redis\n  participant DB as Cassandra\n  participant Receiver\n  Sender->>WS: Send message\n  WS->>DB: Store message\n  WS->>Redis: Publish to channel\n  Redis-->>WS: Fan out to subscribers\n  WS->>Receiver: Deliver message\n  Receiver-->>WS: Read receipt\n  WS->>Sender: Delivered status',
        dataFlow: 'graph LR\n  Sender["Sender"] --> WS["WebSocket"]\n  WS --> Store["Cassandra Storage"]\n  WS --> PubSub["Redis Pub/Sub"]\n  PubSub --> Online["Online Recipients"]\n  PubSub --> Push["Push Notification Queue"]\n  Push --> Offline["Offline Recipients"]',
      },
      databaseDesign: {
        recommendation: 'Cassandra for message storage (write-heavy, time-series), Redis for caching and pub/sub.',
        databases: [
          { name: 'Cassandra', type: 'Cassandra', purpose: 'Message storage — optimized for write-heavy time-series data', schema: 'messages_by_conversation (partition key: conversation_id, clustering: timestamp)', scalingStrategy: 'Multi-node cluster with replication factor 3' },
          { name: 'Redis', type: 'Redis', purpose: 'Presence, pub/sub, recent message cache', schema: 'Key-value with sorted sets for recent messages', scalingStrategy: 'Redis Cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'WS /connect', method: 'WS', description: 'Establish WebSocket connection', service: 'WebSocket Gateway', requestBody: 'Auth token', responseBody: 'Connection established' },
        { endpoint: 'POST /api/v1/messages', method: 'POST', description: 'Send a message (REST fallback)', service: 'Message Service', requestBody: '{ conversationId, content, type }', responseBody: '{ messageId, timestamp }' },
        { endpoint: 'GET /api/v1/conversations/:id/messages', method: 'GET', description: 'Get message history', service: 'Message Service', requestBody: 'Query: before, limit', responseBody: '{ messages: Message[] }' },
      ],
      scalingNotes: { strategy: 'Horizontal WebSocket servers behind sticky-session LB, Redis pub/sub for cross-server messaging', bottlenecks: ['WebSocket connection limits per server (~65K)', 'Redis pub/sub throughput for large groups'], caching: 'Recent messages in Redis sorted sets, conversation metadata cached', loadBalancing: 'NLB with sticky sessions (connection affinity)', estimatedCapacity: '500K concurrent connections on 10 WS servers' },
      tradeoffs: [
        { decision: 'Cassandra over PostgreSQL for messages', alternatives: ['PostgreSQL', 'MongoDB'], reasoning: 'Write-heavy workload with time-series access pattern, linear horizontal scaling', risks: 'No ACID transactions, eventual consistency for message ordering' },
        { decision: 'Redis Pub/Sub over Kafka', alternatives: ['Kafka', 'RabbitMQ'], reasoning: 'Lower latency for real-time delivery, simpler operational model', risks: 'At-most-once delivery — messages can be lost if subscriber is disconnected' },
      ],
      techStack: { frontend: 'React Native (mobile) + React (web)', backend: 'Node.js + Socket.IO', databases: 'Cassandra, Redis', infrastructure: 'AWS ECS, NLB, ElastiCache', monitoring: 'Prometheus + Grafana for WebSocket metrics', reasoning: 'Node.js excels at I/O-bound WebSocket workloads, Cassandra handles write-heavy chat storage' },
    },
  },
  {
    name: 'Payment Processing System',
    description: 'PCI-DSS compliant payment system with multi-provider support, double-entry ledger, idempotent transactions, and real-time fraud detection.',
    category: 'Fintech',
    difficulty: 'advanced',
    isFeatured: true,
    tags: ['payments', 'ledger', 'compliance', 'pci-dss'],
    designJson: {
      summary: 'A financial-grade payment processing system built on double-entry bookkeeping principles. Every transaction creates balanced ledger entries ensuring audit trail integrity. Idempotency keys prevent duplicate charges.',
      components: [
        { name: 'Payment Gateway', type: 'gateway', description: 'Routes payments to providers', technology: 'Java + Spring Boot', responsibilities: ['Provider routing', 'Idempotency', 'Retry logic'], communicatesWith: ['Stripe', 'Adyen', 'Ledger Service'] },
        { name: 'Ledger Service', type: 'service', description: 'Double-entry bookkeeping engine', technology: 'Java + Spring Boot', responsibilities: ['Debit/credit entries', 'Balance calculation', 'Reconciliation'], communicatesWith: ['PostgreSQL'] },
        { name: 'Fraud Detection', type: 'service', description: 'Real-time fraud scoring', technology: 'Python + FastAPI', responsibilities: ['Rule engine', 'ML scoring', 'Velocity checks'], communicatesWith: ['Redis', 'ML Model'] },
        { name: 'Webhook Handler', type: 'service', description: 'Processes provider callbacks', technology: 'Java + Spring Boot', responsibilities: ['Signature verification', 'Status updates', 'Retry handling'], communicatesWith: ['Ledger Service', 'SQS'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Client App"] --> APIGW["API Gateway"]\n  APIGW --> PayGW["Payment Gateway"]\n  PayGW --> Fraud["Fraud Detection"]\n  PayGW --> Stripe["Stripe"]\n  PayGW --> Adyen["Adyen"]\n  PayGW --> Ledger["Ledger Service"]\n  Ledger --> PG["PostgreSQL"]\n  Fraud --> Redis["Redis"]\n  Fraud --> ML["ML Model"]\n  Stripe --> Webhook["Webhook Handler"]\n  Webhook --> Ledger',
        sequence: 'sequenceDiagram\n  participant Client\n  participant API\n  participant Fraud\n  participant PayGW\n  participant Stripe\n  participant Ledger\n  participant DB\n  Client->>API: POST /payments\n  API->>Fraud: Score transaction\n  Fraud-->>API: Score OK\n  API->>PayGW: Process payment\n  PayGW->>Stripe: Charge\n  Stripe-->>PayGW: Success\n  PayGW->>Ledger: Create entries\n  Ledger->>DB: INSERT debit + credit\n  Ledger-->>API: Confirmed\n  API-->>Client: Payment success',
        dataFlow: 'graph LR\n  Payment["Payment Request"] --> Validate["Validation"]\n  Validate --> FraudCheck["Fraud Check"]\n  FraudCheck --> Process["Provider Processing"]\n  Process --> LedgerEntry["Ledger Entries"]\n  LedgerEntry --> DB["PostgreSQL"]\n  Process --> Notify["Notifications"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL with SERIALIZABLE isolation for financial transactions. Every operation creates balanced ledger entries.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Ledger entries, transaction records, account balances — ACID critical', schema: 'accounts, ledger_entries, transactions, payment_methods', scalingStrategy: 'Primary with synchronous replica, connection pooling via PgBouncer' },
          { name: 'Redis', type: 'Redis', purpose: 'Idempotency key cache, fraud velocity counters, rate limiting', schema: 'Key-value with TTL', scalingStrategy: 'Redis Sentinel for HA' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/payments', method: 'POST', description: 'Process a payment', service: 'Payment Gateway', requestBody: '{ amount, currency, paymentMethodId, idempotencyKey }', responseBody: '{ transactionId, status, receiptUrl }' },
        { endpoint: 'GET /api/v1/payments/:id', method: 'GET', description: 'Get payment status', service: 'Payment Gateway', requestBody: 'None', responseBody: '{ transaction: Transaction }' },
        { endpoint: 'POST /api/v1/refunds', method: 'POST', description: 'Refund a payment', service: 'Payment Gateway', requestBody: '{ transactionId, amount, reason }', responseBody: '{ refundId, status }' },
        { endpoint: 'GET /api/v1/ledger/balance/:accountId', method: 'GET', description: 'Get account balance', service: 'Ledger Service', requestBody: 'None', responseBody: '{ balance, currency, asOf }' },
      ],
      scalingNotes: { strategy: 'Vertical scaling for DB (financial consistency), horizontal for stateless services', bottlenecks: ['PostgreSQL SERIALIZABLE locks under high concurrency', 'Third-party provider rate limits'], caching: 'Idempotency keys in Redis (24h TTL), balance cache (30s TTL with invalidation)', loadBalancing: 'ALB with health checks, circuit breaker per payment provider', estimatedCapacity: '5K TPS with single PostgreSQL primary' },
      tradeoffs: [
        { decision: 'Double-entry ledger over simple balance updates', alternatives: ['Direct balance column updates'], reasoning: 'Full audit trail, reconciliation capability, regulatory compliance', risks: 'Higher write amplification, more complex queries' },
        { decision: 'PostgreSQL over distributed DB', alternatives: ['CockroachDB', 'Spanner'], reasoning: 'Mature ecosystem, well-understood SERIALIZABLE behavior, team expertise', risks: 'Single-region write bottleneck, manual sharding if needed later' },
      ],
      techStack: { frontend: 'React with PCI-compliant Stripe Elements', backend: 'Java + Spring Boot (strong typing for financial logic)', databases: 'PostgreSQL, Redis', infrastructure: 'AWS ECS in private subnet, WAF, VPC endpoints', monitoring: 'Datadog + PagerDuty, custom financial reconciliation dashboard', reasoning: 'Java provides strong type safety critical for financial calculations, Spring Boot has mature transaction management' },
    },
  },
  {
    name: 'Social Media Feed',
    description: 'High-throughput social feed system with fan-out-on-write for regular users and fan-out-on-read for celebrity accounts. Supports posts, likes, comments, and sharing.',
    category: 'Social',
    difficulty: 'advanced',
    tags: ['feed', 'timeline', 'fanout', 'graph'],
    designJson: {
      summary: 'A hybrid fan-out feed system. Regular users use fan-out-on-write (push model) for fast reads. Celebrities with millions of followers use fan-out-on-read (pull model) to avoid write amplification.',
      components: [
        { name: 'Feed Service', type: 'service', description: 'Assembles and serves user feeds', technology: 'Go', responsibilities: ['Feed assembly', 'Ranking', 'Deduplication'], communicatesWith: ['Redis', 'Cassandra'] },
        { name: 'Post Service', type: 'service', description: 'Creates and manages posts', technology: 'Go', responsibilities: ['CRUD posts', 'Media handling', 'Fan-out trigger'], communicatesWith: ['PostgreSQL', 'Kafka'] },
        { name: 'Social Graph', type: 'service', description: 'Manages follower relationships', technology: 'Go', responsibilities: ['Follow/unfollow', 'Follower lists', 'Celebrity detection'], communicatesWith: ['Neo4j'] },
        { name: 'Fan-out Service', type: 'service', description: 'Distributes posts to follower feeds', technology: 'Go', responsibilities: ['Write to feed caches', 'Celebrity filtering'], communicatesWith: ['Kafka', 'Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Mobile App"] --> APIGW["API Gateway"]\n  APIGW --> FeedSvc["Feed Service"]\n  APIGW --> PostSvc["Post Service"]\n  APIGW --> GraphSvc["Social Graph"]\n  PostSvc --> PG["PostgreSQL"]\n  PostSvc --> Kafka["Kafka"]\n  Kafka --> FanOut["Fan-out Service"]\n  FanOut --> Redis["Redis Feed Cache"]\n  FeedSvc --> Redis\n  GraphSvc --> Neo4j["Neo4j"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant PostSvc\n  participant Kafka\n  participant FanOut\n  participant Redis\n  participant Follower\n  User->>PostSvc: Create post\n  PostSvc->>Kafka: Publish post event\n  Kafka->>FanOut: Process fan-out\n  FanOut->>Redis: Write to follower feeds\n  Follower->>Redis: GET my feed\n  Redis-->>Follower: Feed items',
        dataFlow: 'graph LR\n  NewPost["New Post"] --> PostDB["PostgreSQL"]\n  NewPost --> Kafka["Kafka Topic"]\n  Kafka --> FanOut["Fan-out Workers"]\n  FanOut --> FeedCache["Redis Feed Caches"]\n  FeedCache --> Readers["Feed Readers"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for posts/users, Redis for feed caches, Neo4j for social graph.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Posts, users, likes, comments — source of truth', schema: 'users, posts, likes, comments, media', scalingStrategy: 'Read replicas for feed assembly fallback' },
          { name: 'Redis', type: 'Redis', purpose: 'Pre-computed feed caches per user', schema: 'Sorted sets: user:{id}:feed with score=timestamp', scalingStrategy: 'Redis Cluster, evict oldest feed items' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/feed', method: 'GET', description: 'Get user home feed', service: 'Feed Service', requestBody: 'Query: cursor, limit', responseBody: '{ posts: Post[], nextCursor }' },
        { endpoint: 'POST /api/v1/posts', method: 'POST', description: 'Create a post', service: 'Post Service', requestBody: '{ content, mediaUrls }', responseBody: '{ postId }' },
        { endpoint: 'POST /api/v1/users/:id/follow', method: 'POST', description: 'Follow a user', service: 'Social Graph', requestBody: 'None', responseBody: '{ status: "following" }' },
      ],
      scalingNotes: { strategy: 'Hybrid fan-out: push for users with <10K followers, pull for celebrities', bottlenecks: ['Fan-out lag for popular posts', 'Redis memory for feed caches'], caching: 'Pre-computed feeds in Redis sorted sets, post content cache', loadBalancing: 'ALB with connection draining', estimatedCapacity: '100K feed reads/sec from Redis' },
      tradeoffs: [
        { decision: 'Hybrid fan-out over pure push/pull', alternatives: ['Pure fan-out-on-write', 'Pure fan-out-on-read'], reasoning: 'Balances write amplification (celebrities) with read latency (regular users)', risks: 'Complex routing logic, two code paths to maintain' },
        { decision: 'Neo4j for social graph', alternatives: ['PostgreSQL adjacency list', 'Graph table in Cassandra'], reasoning: 'Native graph traversal for friend-of-friend queries, mutual followers', risks: 'Additional operational complexity, limited horizontal scaling' },
      ],
      techStack: { frontend: 'React Native', backend: 'Go microservices', databases: 'PostgreSQL, Redis, Neo4j, Kafka', infrastructure: 'Kubernetes on AWS EKS', monitoring: 'Prometheus + Grafana + Jaeger tracing', reasoning: 'Go provides excellent concurrency for high-throughput fan-out workers' },
    },
  },
  {
    name: 'URL Shortener',
    description: 'Simple yet scalable URL shortening service with analytics, custom aliases, and expiration. Great starter architecture project.',
    category: 'SaaS',
    difficulty: 'starter',
    tags: ['redirect', 'analytics', 'caching'],
    designJson: {
      summary: 'A straightforward URL shortener using base62 encoding for short codes. Redis caches hot URLs for sub-millisecond redirects. Analytics are processed asynchronously via a message queue.',
      components: [
        { name: 'URL Service', type: 'service', description: 'Creates and resolves short URLs', technology: 'Node.js + Express', responsibilities: ['Generate short codes', 'Redirect', 'Custom aliases'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Analytics Service', type: 'service', description: 'Tracks click analytics', technology: 'Node.js', responsibilities: ['Click counting', 'Geo data', 'Referrer tracking'], communicatesWith: ['ClickHouse', 'SQS'] },
        { name: 'Redis Cache', type: 'cache', description: 'Caches popular URLs', technology: 'Redis', responsibilities: ['URL lookup cache', 'Rate limiting'], communicatesWith: ['URL Service'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Browser"] --> LB["Load Balancer"]\n  LB --> URLSvc["URL Service"]\n  URLSvc --> Redis["Redis Cache"]\n  URLSvc --> PG["PostgreSQL"]\n  URLSvc --> SQS["SQS Queue"]\n  SQS --> Analytics["Analytics Worker"]\n  Analytics --> ClickHouse["ClickHouse"]',
        sequence: 'sequenceDiagram\n  participant Browser\n  participant URLSvc\n  participant Redis\n  participant DB\n  Browser->>URLSvc: GET /abc123\n  URLSvc->>Redis: Lookup abc123\n  Redis-->>URLSvc: Cache HIT\n  URLSvc-->>Browser: 301 Redirect\n  URLSvc->>SQS: Log click async',
        dataFlow: 'graph LR\n  Create["Create Short URL"] --> PG["PostgreSQL"]\n  Create --> Cache["Redis Cache"]\n  Redirect["Redirect Click"] --> Cache\n  Redirect --> ClickLog["SQS Queue"]\n  ClickLog --> Analytics["ClickHouse Analytics"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for URL mappings, ClickHouse for analytics, Redis for caching.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'URL mappings and user accounts', schema: 'urls (short_code PK, original_url, user_id, expires_at, created_at)', scalingStrategy: 'Read replicas' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/urls', method: 'POST', description: 'Create short URL', service: 'URL Service', requestBody: '{ url, customAlias?, expiresIn? }', responseBody: '{ shortUrl, shortCode }' },
        { endpoint: 'GET /:code', method: 'GET', description: 'Redirect to original URL', service: 'URL Service', requestBody: 'None', responseBody: '301 Redirect' },
        { endpoint: 'GET /api/v1/urls/:code/stats', method: 'GET', description: 'Get click analytics', service: 'Analytics Service', requestBody: 'None', responseBody: '{ totalClicks, clicksByDay, topCountries }' },
      ],
      scalingNotes: { strategy: 'Cache-heavy architecture — most reads served from Redis', bottlenecks: ['Redis memory for billions of URLs'], caching: 'Read-through cache with 24h TTL, LRU eviction for cold URLs', loadBalancing: 'Round-robin ALB', estimatedCapacity: '50K redirects/sec from Redis' },
      tradeoffs: [
        { decision: 'Base62 encoding over random UUIDs', alternatives: ['UUID truncation', 'Hash-based'], reasoning: 'Shorter URLs (6-7 chars), human-readable, sequential generation', risks: 'Predictable — can enumerate short codes' },
      ],
      techStack: { frontend: 'React SPA', backend: 'Node.js + Express', databases: 'PostgreSQL, Redis, ClickHouse', infrastructure: 'AWS EC2 + ElastiCache', monitoring: 'CloudWatch + custom dashboard', reasoning: 'Simple stack for a simple service — complexity where it matters (caching, analytics)' },
    },
  },
  {
    name: 'Video Streaming Platform',
    description: 'Netflix-style video streaming with adaptive bitrate, transcoding pipeline, and CDN-powered delivery for millions of concurrent viewers.',
    category: 'Media',
    difficulty: 'advanced',
    isFeatured: true,
    tags: ['transcoding', 'cdn', 'adaptive-bitrate'],
    designJson: {
      summary: 'A video streaming platform with an upload-transcode-deliver pipeline. Videos are transcoded into multiple resolutions and bitrates, then served via CDN with adaptive bitrate streaming (HLS/DASH).',
      components: [
        { name: 'Upload Service', type: 'service', description: 'Handles video uploads', technology: 'Go', responsibilities: ['Chunked upload', 'Validation', 'S3 storage'], communicatesWith: ['S3', 'SQS'] },
        { name: 'Transcoding Pipeline', type: 'service', description: 'Converts videos to multiple formats', technology: 'FFmpeg workers on EC2', responsibilities: ['Resolution variants', 'HLS packaging', 'Thumbnail generation'], communicatesWith: ['SQS', 'S3'] },
        { name: 'Catalog Service', type: 'service', description: 'Video metadata and catalog', technology: 'Go', responsibilities: ['CRUD videos', 'Categories', 'Recommendations'], communicatesWith: ['PostgreSQL', 'Elasticsearch'] },
        { name: 'Streaming Service', type: 'service', description: 'Serves video manifests and segments', technology: 'Go', responsibilities: ['HLS manifest generation', 'DRM', 'Playback tracking'], communicatesWith: ['CDN', 'S3'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Creator["Content Creator"] --> Upload["Upload Service"]\n  Upload --> S3["S3 Raw Storage"]\n  Upload --> SQS["SQS Queue"]\n  SQS --> Transcode["Transcoding Workers"]\n  Transcode --> S3Out["S3 Transcoded"]\n  Viewer["Viewer"] --> CDN["CloudFront CDN"]\n  CDN --> S3Out\n  Viewer --> StreamSvc["Streaming Service"]\n  StreamSvc --> Catalog["Catalog Service"]\n  Catalog --> PG["PostgreSQL"]',
        sequence: 'sequenceDiagram\n  participant Creator\n  participant Upload\n  participant S3\n  participant SQS\n  participant Transcoder\n  Creator->>Upload: Upload video\n  Upload->>S3: Store raw file\n  Upload->>SQS: Queue transcode job\n  SQS->>Transcoder: Process video\n  Transcoder->>S3: Store HLS segments\n  Transcoder->>Upload: Mark complete',
        dataFlow: 'graph LR\n  Raw["Raw Upload"] --> S3Raw["S3 Raw"]\n  S3Raw --> Transcode["FFmpeg Workers"]\n  Transcode --> S3HLS["S3 HLS Segments"]\n  S3HLS --> CDN["CloudFront CDN"]\n  CDN --> Viewers["Viewers Worldwide"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for metadata, S3 for video storage, Elasticsearch for content discovery.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Video metadata, users, playlists, watch history', schema: 'videos, users, playlists, watch_history, subscriptions', scalingStrategy: 'Read replicas for catalog queries' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/videos/upload', method: 'POST', description: 'Initialize video upload', service: 'Upload Service', requestBody: '{ title, description, file }', responseBody: '{ uploadId, presignedUrl }' },
        { endpoint: 'GET /api/v1/videos/:id/manifest', method: 'GET', description: 'Get HLS manifest', service: 'Streaming Service', requestBody: 'None', responseBody: 'HLS manifest (.m3u8)' },
        { endpoint: 'GET /api/v1/catalog', method: 'GET', description: 'Browse video catalog', service: 'Catalog Service', requestBody: 'Query: genre, sort, page', responseBody: '{ videos: Video[] }' },
      ],
      scalingNotes: { strategy: 'CDN handles 95%+ of video delivery, transcoding scales with SQS + auto-scaling workers', bottlenecks: ['Transcoding queue depth during bulk uploads', 'CDN origin pulls for cold content'], caching: 'CDN edge caching for video segments (1 year TTL), catalog API cache (5min)', loadBalancing: 'CloudFront for content delivery, ALB for API', estimatedCapacity: '1M concurrent viewers via CDN, 100 transcoding workers' },
      tradeoffs: [
        { decision: 'HLS over DASH', alternatives: ['MPEG-DASH', 'Progressive download'], reasoning: 'Universal iOS support, good Android support, simple CDN caching', risks: 'Slightly higher latency than low-latency DASH' },
        { decision: 'EC2 transcoding over managed service', alternatives: ['AWS MediaConvert', 'Mux'], reasoning: 'Full control over FFmpeg parameters, cost-effective at scale', risks: 'Operational burden of managing transcoding fleet' },
      ],
      techStack: { frontend: 'React + Video.js player', backend: 'Go microservices', databases: 'PostgreSQL, S3, Elasticsearch', infrastructure: 'AWS EC2, CloudFront, S3, SQS', monitoring: 'CloudWatch + custom quality-of-experience metrics', reasoning: 'Go for high-throughput API servers, FFmpeg for industry-standard transcoding' },
    },
  },
  {
    name: 'IoT Data Pipeline',
    description: 'Scalable IoT data ingestion pipeline handling millions of device telemetry events per second with real-time alerting and time-series analytics.',
    category: 'IoT',
    difficulty: 'intermediate',
    tags: ['timeseries', 'ingestion', 'mqtt'],
    designJson: {
      summary: 'An IoT data pipeline using MQTT for device communication, Kafka for event streaming, and TimescaleDB for time-series storage. Real-time alerting rules trigger when sensor values exceed thresholds.',
      components: [
        { name: 'MQTT Broker', type: 'gateway', description: 'Handles device connections and telemetry', technology: 'EMQX', responsibilities: ['Device auth', 'Topic routing', 'QoS management'], communicatesWith: ['Kafka', 'Device Registry'] },
        { name: 'Stream Processor', type: 'service', description: 'Processes and enriches telemetry', technology: 'Apache Flink', responsibilities: ['Data enrichment', 'Aggregation', 'Alert evaluation'], communicatesWith: ['Kafka', 'TimescaleDB'] },
        { name: 'Device Registry', type: 'service', description: 'Manages device metadata', technology: 'Node.js', responsibilities: ['Device provisioning', 'Firmware versions', 'Configuration'], communicatesWith: ['PostgreSQL'] },
        { name: 'Alert Service', type: 'service', description: 'Evaluates rules and sends alerts', technology: 'Node.js', responsibilities: ['Threshold rules', 'Anomaly detection', 'Notification routing'], communicatesWith: ['Redis', 'SQS'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Devices["IoT Devices"] --> MQTT["MQTT Broker"]\n  MQTT --> Kafka["Kafka"]\n  Kafka --> Flink["Stream Processor"]\n  Flink --> TSDB["TimescaleDB"]\n  Flink --> Alerts["Alert Service"]\n  Alerts --> Redis["Redis"]\n  Alerts --> SNS["SNS Notifications"]\n  Devices --> Registry["Device Registry"]\n  Registry --> PG["PostgreSQL"]',
        sequence: 'sequenceDiagram\n  participant Device\n  participant MQTT\n  participant Kafka\n  participant Flink\n  participant TSDB\n  participant Alerts\n  Device->>MQTT: Publish telemetry\n  MQTT->>Kafka: Forward event\n  Kafka->>Flink: Process stream\n  Flink->>TSDB: Store time-series\n  Flink->>Alerts: Evaluate rules\n  Alerts-->>SNS: Send alert',
        dataFlow: 'graph LR\n  Sensors["Device Sensors"] --> MQTT["MQTT"]\n  MQTT --> Kafka["Kafka Topics"]\n  Kafka --> Enrich["Enrich + Aggregate"]\n  Enrich --> Store["TimescaleDB"]\n  Enrich --> RealTime["Real-time Dashboard"]\n  Enrich --> AlertEng["Alert Engine"]',
      },
      databaseDesign: {
        recommendation: 'TimescaleDB for time-series telemetry, PostgreSQL for device metadata.',
        databases: [
          { name: 'TimescaleDB', type: 'TimescaleDB', purpose: 'Time-series telemetry data with automatic partitioning', schema: 'telemetry (device_id, timestamp, metric, value) hypertable partitioned by time', scalingStrategy: 'Continuous aggregates + retention policies, multi-node for high cardinality' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Device registry, users, alert rules', schema: 'devices, users, alert_rules, firmware_versions', scalingStrategy: 'Standard replication' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/devices', method: 'POST', description: 'Register new device', service: 'Device Registry', requestBody: '{ serialNumber, type, location }', responseBody: '{ deviceId, mqttCredentials }' },
        { endpoint: 'GET /api/v1/telemetry/:deviceId', method: 'GET', description: 'Query device telemetry', service: 'Stream Processor', requestBody: 'Query: from, to, metric, interval', responseBody: '{ dataPoints: TimeSeriesPoint[] }' },
        { endpoint: 'POST /api/v1/alerts/rules', method: 'POST', description: 'Create alert rule', service: 'Alert Service', requestBody: '{ deviceId, metric, operator, threshold }', responseBody: '{ ruleId }' },
      ],
      scalingNotes: { strategy: 'Kafka partitioning by device_id for ordered processing, Flink parallelism matches partition count', bottlenecks: ['MQTT broker connection limits', 'TimescaleDB write throughput for high-cardinality metrics'], caching: 'Device metadata cached in Redis, aggregated metrics cached for dashboard', loadBalancing: 'MQTT broker cluster with shared subscriptions', estimatedCapacity: '1M messages/sec through Kafka, 100K writes/sec to TimescaleDB' },
      tradeoffs: [
        { decision: 'TimescaleDB over InfluxDB', alternatives: ['InfluxDB', 'Prometheus'], reasoning: 'SQL query interface, PostgreSQL compatibility, better for complex analytics', risks: 'Less mature clustering than InfluxDB Enterprise' },
        { decision: 'Kafka over direct MQTT-to-DB', alternatives: ['Direct write to TimescaleDB'], reasoning: 'Decouples ingestion from processing, enables replay, handles backpressure', risks: 'Additional operational complexity and latency' },
      ],
      techStack: { frontend: 'React + Grafana dashboards', backend: 'Node.js + Apache Flink', databases: 'TimescaleDB, PostgreSQL, Redis, Kafka', infrastructure: 'AWS ECS + MSK (managed Kafka)', monitoring: 'Prometheus + Grafana + custom IoT metrics', reasoning: 'Flink for stateful stream processing, TimescaleDB for SQL-compatible time-series' },
    },
  },
  {
    name: 'Multi-Tenant SaaS Platform',
    description: 'B2B SaaS platform with tenant isolation, per-tenant billing, custom domains, and role-based access control. Designed for hundreds of enterprise tenants.',
    category: 'SaaS',
    difficulty: 'advanced',
    isFeatured: true,
    tags: ['multi-tenancy', 'isolation', 'billing'],
    designJson: {
      summary: 'A multi-tenant SaaS platform using shared database with row-level security for data isolation. Each tenant has configurable features, custom branding, and usage-based billing tracked via Stripe.',
      components: [
        { name: 'API Gateway', type: 'gateway', description: 'Tenant-aware request routing', technology: 'Kong', responsibilities: ['Tenant identification', 'Rate limiting per tenant', 'API key validation'], communicatesWith: ['App Service', 'Auth Service'] },
        { name: 'App Service', type: 'service', description: 'Core application logic', technology: 'Node.js + NestJS', responsibilities: ['Business logic', 'Tenant context injection', 'Feature flags'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Auth Service', type: 'service', description: 'Authentication and authorization', technology: 'Node.js + NestJS', responsibilities: ['SSO/SAML', 'RBAC', 'API key management'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Billing Service', type: 'service', description: 'Usage tracking and subscription management', technology: 'Node.js', responsibilities: ['Usage metering', 'Stripe integration', 'Invoice generation'], communicatesWith: ['PostgreSQL', 'Stripe'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Tenant["Tenant Users"] --> APIGW["API Gateway"]\n  APIGW --> AppSvc["App Service"]\n  APIGW --> AuthSvc["Auth Service"]\n  AppSvc --> PG["PostgreSQL with RLS"]\n  AppSvc --> Redis["Redis Cache"]\n  AuthSvc --> PG\n  BillingSvc["Billing Service"] --> PG\n  BillingSvc --> Stripe["Stripe"]\n  AppSvc --> S3["S3 per-tenant storage"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant Gateway\n  participant Auth\n  participant App\n  participant DB\n  User->>Gateway: API request + API key\n  Gateway->>Auth: Validate key + extract tenant\n  Auth-->>Gateway: Tenant context\n  Gateway->>App: Request + tenant_id\n  App->>DB: Query with RLS policy\n  DB-->>App: Tenant-scoped data\n  App-->>User: Response',
        dataFlow: 'graph LR\n  Request["API Request"] --> TenantID["Extract Tenant ID"]\n  TenantID --> RLS["Row-Level Security"]\n  RLS --> Query["Scoped Query"]\n  Query --> Response["Tenant Data Only"]',
      },
      databaseDesign: {
        recommendation: 'Shared PostgreSQL with row-level security policies. Each table has a tenant_id column.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'All application data with tenant isolation via RLS', schema: 'tenants, users, resources (all with tenant_id), subscriptions, usage_events', scalingStrategy: 'Shared DB for <500 tenants, schema-per-tenant for enterprise, dedicated DB for largest tenants' },
          { name: 'Redis', type: 'Redis', purpose: 'Session cache, feature flag cache, rate limiting counters per tenant', schema: 'Key-value namespaced by tenant_id', scalingStrategy: 'Redis Cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/tenants', method: 'POST', description: 'Create new tenant', service: 'App Service', requestBody: '{ name, plan, adminEmail }', responseBody: '{ tenantId, apiKey }' },
        { endpoint: 'GET /api/v1/resources', method: 'GET', description: 'List tenant resources', service: 'App Service', requestBody: 'None (tenant from auth context)', responseBody: '{ resources: Resource[] }' },
        { endpoint: 'GET /api/v1/billing/usage', method: 'GET', description: 'Get current usage', service: 'Billing Service', requestBody: 'Query: from, to', responseBody: '{ usage: UsageMetric[], estimatedCost }' },
      ],
      scalingNotes: { strategy: 'Noisy-neighbor isolation via per-tenant rate limiting and connection pooling', bottlenecks: ['Large tenant queries affecting shared DB performance', 'RLS policy overhead on complex queries'], caching: 'Feature flags cached per tenant (1min TTL), tenant config cached in Redis', loadBalancing: 'ALB with tenant-aware routing for dedicated instances', estimatedCapacity: '500 tenants on shared infra, dedicated DB for 10+ enterprise tenants' },
      tradeoffs: [
        { decision: 'Shared DB with RLS over schema-per-tenant', alternatives: ['Schema per tenant', 'Database per tenant'], reasoning: 'Simpler operations at scale, efficient resource usage for most tenants', risks: 'Noisy neighbor risk, migration complexity, RLS performance overhead' },
        { decision: 'Usage-based billing over flat-rate', alternatives: ['Flat monthly pricing', 'Per-seat pricing'], reasoning: 'Aligns cost with value, easier land-and-expand', risks: 'Unpredictable revenue, customers may optimize usage to reduce bills' },
      ],
      techStack: { frontend: 'Next.js with tenant-aware theming', backend: 'Node.js + NestJS', databases: 'PostgreSQL, Redis', infrastructure: 'AWS ECS, RDS, ElastiCache', monitoring: 'Datadog with per-tenant dashboards', reasoning: 'NestJS provides excellent DI for tenant context injection, PostgreSQL RLS is battle-tested' },
    },
  },
  {
    name: 'Ride-Sharing Platform',
    description: 'Real-time ride matching platform with geospatial queries, dynamic pricing, ETA calculation, and driver tracking for millions of rides per day.',
    category: 'Marketplace',
    difficulty: 'advanced',
    tags: ['matching', 'geospatial', 'real-time'],
    designJson: {
      summary: 'A real-time ride-sharing platform using geospatial indexing for driver matching. Dynamic pricing adjusts based on supply/demand ratios per geographic cell. WebSockets provide real-time driver location updates.',
      components: [
        { name: 'Matching Service', type: 'service', description: 'Pairs riders with nearby drivers', technology: 'Go', responsibilities: ['Geospatial search', 'Driver ranking', 'Dispatch'], communicatesWith: ['Redis GEO', 'Pricing Service'] },
        { name: 'Location Service', type: 'service', description: 'Tracks real-time driver locations', technology: 'Go', responsibilities: ['GPS ingestion', 'Location broadcast', 'ETA calculation'], communicatesWith: ['Redis GEO', 'Kafka'] },
        { name: 'Pricing Service', type: 'service', description: 'Dynamic surge pricing', technology: 'Python', responsibilities: ['Supply/demand calculation', 'Surge multiplier', 'Fare estimation'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Trip Service', type: 'service', description: 'Manages trip lifecycle', technology: 'Go', responsibilities: ['Trip state machine', 'Payment trigger', 'Rating'], communicatesWith: ['PostgreSQL', 'Kafka'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Rider["Rider App"] --> APIGW["API Gateway"]\n  Driver["Driver App"] --> APIGW\n  APIGW --> MatchSvc["Matching Service"]\n  APIGW --> LocSvc["Location Service"]\n  APIGW --> TripSvc["Trip Service"]\n  MatchSvc --> RedisGeo["Redis GEO"]\n  MatchSvc --> PriceSvc["Pricing Service"]\n  LocSvc --> RedisGeo\n  LocSvc --> Kafka["Kafka"]\n  TripSvc --> PG["PostgreSQL"]\n  PriceSvc --> Redis["Redis"]',
        sequence: 'sequenceDiagram\n  participant Rider\n  participant Match\n  participant Location\n  participant Pricing\n  participant Driver\n  Rider->>Match: Request ride\n  Match->>Location: Find nearby drivers\n  Location-->>Match: 5 drivers within 2km\n  Match->>Pricing: Get surge multiplier\n  Pricing-->>Match: 1.5x surge\n  Match->>Driver: Dispatch request\n  Driver-->>Match: Accept\n  Match-->>Rider: Driver assigned',
        dataFlow: 'graph LR\n  GPS["Driver GPS"] --> LocSvc["Location Service"]\n  LocSvc --> RedisGeo["Redis GEOADD"]\n  RideReq["Ride Request"] --> Match["Matching"]\n  Match --> GeoSearch["GEORADIUS Search"]\n  GeoSearch --> Dispatch["Dispatch to Driver"]',
      },
      databaseDesign: {
        recommendation: 'Redis GEO for real-time geospatial queries, PostgreSQL for trip records and user data.',
        databases: [
          { name: 'Redis GEO', type: 'Redis', purpose: 'Real-time driver locations using GEOADD/GEORADIUS', schema: 'drivers:active GEO set with driver_id as member', scalingStrategy: 'Redis Cluster partitioned by geographic region' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Trips, users, payments, ratings', schema: 'users, drivers, trips, payments, ratings, pricing_zones', scalingStrategy: 'Read replicas for analytics, partitioned by date for trips' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/rides/request', method: 'POST', description: 'Request a ride', service: 'Matching Service', requestBody: '{ pickupLat, pickupLng, destLat, destLng }', responseBody: '{ rideId, estimatedFare, eta, surgeMultiplier }' },
        { endpoint: 'PUT /api/v1/drivers/location', method: 'PUT', description: 'Update driver location', service: 'Location Service', requestBody: '{ lat, lng, heading, speed }', responseBody: '{ status: "ok" }' },
        { endpoint: 'GET /api/v1/rides/:id', method: 'GET', description: 'Get ride status', service: 'Trip Service', requestBody: 'None', responseBody: '{ ride: Ride, driverLocation: LatLng }' },
      ],
      scalingNotes: { strategy: 'Geographically partitioned services — each city/region has dedicated matching capacity', bottlenecks: ['Redis GEO operations at peak demand', 'Matching latency during surge events'], caching: 'Surge pricing cached per zone (30s TTL), driver profiles cached', loadBalancing: 'Regional ALB with geo-routing', estimatedCapacity: '100K concurrent rides, 500K location updates/sec' },
      tradeoffs: [
        { decision: 'Redis GEO over PostGIS', alternatives: ['PostGIS', 'Elasticsearch geo'], reasoning: 'Sub-millisecond GEORADIUS queries, no disk I/O for real-time matching', risks: 'Data loss on Redis failure (drivers re-register within seconds)' },
        { decision: 'Go over Java for matching', alternatives: ['Java', 'Rust'], reasoning: 'Low GC latency critical for real-time matching, excellent concurrency primitives', risks: 'Smaller talent pool than Java for hiring' },
      ],
      techStack: { frontend: 'React Native with MapboxGL', backend: 'Go microservices + Python for pricing ML', databases: 'PostgreSQL, Redis, Kafka', infrastructure: 'AWS ECS with multi-region deployment', monitoring: 'Datadog + custom ride SLA dashboard', reasoning: 'Go for latency-sensitive matching, Python for data science pricing models' },
    },
  },
  {
    name: 'Content Management System',
    description: 'Headless CMS with content modeling, versioning, localization, and a powerful content delivery API. Great for blogs, marketing sites, and documentation.',
    category: 'SaaS',
    difficulty: 'starter',
    tags: ['cms', 'headless', 'content-delivery'],
    designJson: {
      summary: 'A headless CMS that separates content management from presentation. Content is modeled as flexible schemas, versioned automatically, and delivered via a fast REST/GraphQL API with CDN caching.',
      components: [
        { name: 'Content API', type: 'service', description: 'Delivers content to frontends', technology: 'Node.js + Express', responsibilities: ['REST + GraphQL endpoints', 'Content filtering', 'Localization'], communicatesWith: ['PostgreSQL', 'Redis', 'CDN'] },
        { name: 'Management API', type: 'service', description: 'Content authoring and publishing', technology: 'Node.js + Express', responsibilities: ['Content CRUD', 'Schema management', 'Publishing workflow'], communicatesWith: ['PostgreSQL', 'S3'] },
        { name: 'Media Service', type: 'service', description: 'Image and file management', technology: 'Node.js', responsibilities: ['Upload', 'Image transforms', 'CDN invalidation'], communicatesWith: ['S3', 'CloudFront'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Authors["Content Authors"] --> MgmtAPI["Management API"]\n  MgmtAPI --> PG["PostgreSQL"]\n  MgmtAPI --> S3["S3 Media"]\n  Frontends["Web/Mobile Apps"] --> CDN["CloudFront CDN"]\n  CDN --> ContentAPI["Content Delivery API"]\n  ContentAPI --> PG\n  ContentAPI --> Redis["Redis Cache"]',
        sequence: 'sequenceDiagram\n  participant Author\n  participant MgmtAPI\n  participant DB\n  participant CDN\n  participant Frontend\n  Author->>MgmtAPI: Create content\n  MgmtAPI->>DB: Save draft\n  Author->>MgmtAPI: Publish\n  MgmtAPI->>DB: Mark published\n  MgmtAPI->>CDN: Invalidate cache\n  Frontend->>CDN: GET content\n  CDN-->>Frontend: Cached content',
        dataFlow: 'graph LR\n  Draft["Draft Content"] --> Review["Review"]\n  Review --> Publish["Publish"]\n  Publish --> Cache["CDN Cache"]\n  Cache --> Consumers["Frontends"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL with JSONB for flexible content schemas.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Content entries, schemas, users, versions', schema: 'content_types, entries (JSONB fields), entry_versions, users, media', scalingStrategy: 'Read replicas for content delivery API' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/content/:type', method: 'GET', description: 'List content entries', service: 'Content API', requestBody: 'Query: locale, fields, filter, limit', responseBody: '{ items: Entry[], total }' },
        { endpoint: 'POST /api/v1/manage/entries', method: 'POST', description: 'Create content entry', service: 'Management API', requestBody: '{ contentType, fields, locale }', responseBody: '{ entryId, version }' },
        { endpoint: 'POST /api/v1/manage/entries/:id/publish', method: 'POST', description: 'Publish entry', service: 'Management API', requestBody: 'None', responseBody: '{ status: "published" }' },
      ],
      scalingNotes: { strategy: 'CDN-first architecture — most reads never hit the origin', bottlenecks: ['Cache invalidation propagation delay'], caching: 'CDN edge cache (1h TTL), Redis API cache (5min), stale-while-revalidate', loadBalancing: 'CloudFront for delivery, ALB for management', estimatedCapacity: '100K content reads/sec via CDN' },
      tradeoffs: [
        { decision: 'Headless over traditional CMS', alternatives: ['WordPress', 'Monolithic CMS'], reasoning: 'Frontend flexibility, omnichannel delivery, better developer experience', risks: 'Authors need a separate UI, more moving parts' },
      ],
      techStack: { frontend: 'React admin dashboard + any consumer frontend', backend: 'Node.js + Express', databases: 'PostgreSQL, Redis, S3', infrastructure: 'AWS ECS + CloudFront', monitoring: 'CloudWatch + Sentry', reasoning: 'Simple, proven stack — complexity is in the content model, not the infrastructure' },
    },
  },
  {
    name: 'Notification Service',
    description: 'Multi-channel notification service supporting email, SMS, push notifications, and webhooks with template management, delivery tracking, and rate limiting.',
    category: 'Infrastructure',
    difficulty: 'intermediate',
    tags: ['push', 'email', 'sms', 'webhooks'],
    designJson: {
      summary: 'A centralized notification service that other services call to send notifications. Supports multiple channels (email, SMS, push, webhook), template rendering, user preference management, and delivery tracking.',
      components: [
        { name: 'Notification API', type: 'service', description: 'Accepts notification requests', technology: 'Node.js + NestJS', responsibilities: ['Request validation', 'Template rendering', 'Channel routing'], communicatesWith: ['SQS', 'PostgreSQL'] },
        { name: 'Email Worker', type: 'service', description: 'Sends emails', technology: 'Node.js', responsibilities: ['SES integration', 'Retry logic', 'Bounce handling'], communicatesWith: ['SQS', 'AWS SES'] },
        { name: 'Push Worker', type: 'service', description: 'Sends mobile push notifications', technology: 'Node.js', responsibilities: ['FCM/APNs integration', 'Token management', 'Badge counting'], communicatesWith: ['SQS', 'FCM'] },
        { name: 'Webhook Worker', type: 'service', description: 'Delivers webhook events', technology: 'Node.js', responsibilities: ['HTTP delivery', 'Retry with backoff', 'Signature generation'], communicatesWith: ['SQS', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Services["Internal Services"] --> NotifAPI["Notification API"]\n  NotifAPI --> SQS["SQS Queues"]\n  SQS --> EmailWorker["Email Worker"]\n  SQS --> PushWorker["Push Worker"]\n  SQS --> WebhookWorker["Webhook Worker"]\n  EmailWorker --> SES["AWS SES"]\n  PushWorker --> FCM["Firebase FCM"]\n  WebhookWorker --> Endpoints["Customer Endpoints"]\n  NotifAPI --> PG["PostgreSQL"]\n  NotifAPI --> Redis["Redis"]',
        sequence: 'sequenceDiagram\n  participant Service\n  participant API as Notification API\n  participant SQS\n  participant Worker\n  participant Provider\n  Service->>API: Send notification\n  API->>API: Render template\n  API->>SQS: Queue per channel\n  SQS->>Worker: Process delivery\n  Worker->>Provider: Send\n  Provider-->>Worker: Delivered\n  Worker->>API: Update status',
        dataFlow: 'graph LR\n  Trigger["Service Trigger"] --> Template["Template Render"]\n  Template --> Route["Channel Router"]\n  Route --> EmailQ["Email Queue"]\n  Route --> PushQ["Push Queue"]\n  Route --> WebhookQ["Webhook Queue"]\n  EmailQ --> SES["AWS SES"]\n  PushQ --> FCM["FCM/APNs"]\n  WebhookQ --> HTTP["HTTP Delivery"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for notification logs and templates, Redis for rate limiting and deduplication.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Notification logs, templates, user preferences, webhook endpoints', schema: 'notifications, templates, user_preferences, webhook_endpoints, delivery_logs', scalingStrategy: 'Partition notification_logs by date, archive after 90 days' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/notifications/send', method: 'POST', description: 'Send a notification', service: 'Notification API', requestBody: '{ userId, templateId, channel, data }', responseBody: '{ notificationId, status }' },
        { endpoint: 'GET /api/v1/notifications/:id', method: 'GET', description: 'Get delivery status', service: 'Notification API', requestBody: 'None', responseBody: '{ notification: Notification, deliveryLog }' },
        { endpoint: 'PUT /api/v1/preferences', method: 'PUT', description: 'Update user preferences', service: 'Notification API', requestBody: '{ channels: { email, push, sms } }', responseBody: '{ preferences }' },
      ],
      scalingNotes: { strategy: 'SQS-based fan-out with independent scaling per channel', bottlenecks: ['SES sending rate limits', 'Webhook endpoint timeouts'], caching: 'Templates cached in Redis (10min TTL), user preferences cached', loadBalancing: 'ALB for API, SQS handles worker distribution', estimatedCapacity: '10K notifications/sec across all channels' },
      tradeoffs: [
        { decision: 'SQS over Kafka for job queues', alternatives: ['Kafka', 'RabbitMQ'], reasoning: 'Managed service, built-in retry/DLQ, per-channel queue isolation', risks: 'No message replay capability, limited ordering guarantees' },
        { decision: 'Template rendering on API vs worker', alternatives: ['Render on worker'], reasoning: 'Fail fast on template errors before queuing, simpler worker logic', risks: 'Larger queue messages, API latency includes rendering' },
      ],
      techStack: { frontend: 'React admin for template management', backend: 'Node.js + NestJS', databases: 'PostgreSQL, Redis, SQS', infrastructure: 'AWS ECS + SQS + SES', monitoring: 'CloudWatch + custom delivery rate dashboard', reasoning: 'NestJS for structured API, SQS for reliable async delivery' },
    },
  },
  {
    name: 'ML Model Serving Pipeline',
    description: 'Production ML inference pipeline with model registry, A/B testing, feature store, and auto-scaling GPU instances for real-time predictions.',
    category: 'ML/AI',
    difficulty: 'advanced',
    tags: ['inference', 'model-registry', 'feature-store'],
    designJson: {
      summary: 'A production ML serving pipeline that manages the full lifecycle from model training to serving. Features a model registry for versioning, a feature store for consistent features, and auto-scaling inference endpoints.',
      components: [
        { name: 'Prediction API', type: 'gateway', description: 'HTTP endpoint for predictions', technology: 'Python + FastAPI', responsibilities: ['Request routing', 'A/B traffic splitting', 'Response formatting'], communicatesWith: ['Model Server', 'Feature Store'] },
        { name: 'Model Server', type: 'service', description: 'Runs model inference', technology: 'TorchServe / TF Serving', responsibilities: ['Model loading', 'Batch inference', 'GPU management'], communicatesWith: ['Model Registry', 'S3'] },
        { name: 'Feature Store', type: 'service', description: 'Serves pre-computed features', technology: 'Feast + Redis', responsibilities: ['Online feature serving', 'Feature versioning', 'Point-in-time joins'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Model Registry', type: 'service', description: 'Version and track models', technology: 'MLflow', responsibilities: ['Model versioning', 'Metadata tracking', 'Promotion workflow'], communicatesWith: ['S3', 'PostgreSQL'] },
        { name: 'Training Pipeline', type: 'service', description: 'Trains and evaluates models', technology: 'Python + Airflow', responsibilities: ['Data preprocessing', 'Model training', 'Evaluation'], communicatesWith: ['S3', 'Model Registry'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Application"] --> PredAPI["Prediction API"]\n  PredAPI --> FeatureStore["Feature Store"]\n  PredAPI --> ModelSvr["Model Server"]\n  ModelSvr --> S3Models["S3 Model Artifacts"]\n  FeatureStore --> Redis["Redis Online Store"]\n  MLflow["Model Registry"] --> S3Models\n  Airflow["Training Pipeline"] --> MLflow\n  Airflow --> S3Data["S3 Training Data"]',
        sequence: 'sequenceDiagram\n  participant App\n  participant API\n  participant Features\n  participant Model\n  App->>API: POST /predict\n  API->>Features: Get user features\n  Features-->>API: Feature vector\n  API->>Model: Run inference\n  Model-->>API: Prediction\n  API-->>App: Result + confidence',
        dataFlow: 'graph LR\n  RawData["Raw Data"] --> ETL["Feature Engineering"]\n  ETL --> OfflineStore["Offline Store"]\n  ETL --> OnlineStore["Online Store"]\n  OnlineStore --> Inference["Real-time Inference"]\n  OfflineStore --> Training["Model Training"]\n  Training --> Registry["Model Registry"]\n  Registry --> Serving["Model Serving"]',
      },
      databaseDesign: {
        recommendation: 'Redis for online feature serving, S3 for model artifacts, PostgreSQL for metadata.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Online feature store — sub-ms feature retrieval at prediction time', schema: 'Feature groups keyed by entity_id', scalingStrategy: 'Redis Cluster for high-throughput feature serving' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Model metadata, experiment tracking, feature definitions', schema: 'models, experiments, features, deployments', scalingStrategy: 'Standard replication' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/predict', method: 'POST', description: 'Get prediction', service: 'Prediction API', requestBody: '{ modelId, features: {} }', responseBody: '{ prediction, confidence, modelVersion }' },
        { endpoint: 'POST /api/v1/models/deploy', method: 'POST', description: 'Deploy model version', service: 'Model Registry', requestBody: '{ modelId, version, trafficPercent }', responseBody: '{ deploymentId, status }' },
        { endpoint: 'GET /api/v1/models/:id/metrics', method: 'GET', description: 'Get model performance metrics', service: 'Model Registry', requestBody: 'Query: from, to', responseBody: '{ accuracy, latencyP99, throughput }' },
      ],
      scalingNotes: { strategy: 'GPU auto-scaling based on inference queue depth, horizontal API scaling', bottlenecks: ['GPU instance startup time (minutes)', 'Feature store latency for large feature vectors'], caching: 'Model weights cached in GPU memory, features cached in Redis', loadBalancing: 'ALB with weighted routing for A/B model testing', estimatedCapacity: '10K predictions/sec on 4 GPU instances' },
      tradeoffs: [
        { decision: 'Real-time serving over batch prediction', alternatives: ['Batch prediction', 'Lambda-based inference'], reasoning: 'Application needs sub-100ms predictions for user-facing features', risks: 'Higher infrastructure cost, cold-start latency on scale-up' },
        { decision: 'Dedicated feature store over inline computation', alternatives: ['Compute features at prediction time'], reasoning: 'Consistent features between training and serving, lower prediction latency', risks: 'Feature freshness lag, additional infrastructure to maintain' },
      ],
      techStack: { frontend: 'React dashboard for model metrics', backend: 'Python + FastAPI for API, TorchServe for inference', databases: 'Redis, PostgreSQL, S3', infrastructure: 'AWS ECS with GPU instances, SageMaker for training', monitoring: 'Prometheus + Grafana + MLflow experiment tracking', reasoning: 'Python ecosystem dominance in ML, FastAPI for async high-throughput API, GPU instances for inference' },
    },
  },
];

async function main() {
  console.log('Seeding templates...');

  // Templates have no unique slug, so we match by name + null authorId (system templates).
  // User-created templates (authorId set) are never touched.
  const allTemplates = [...templates, ...extraTemplates];
  for (const template of allTemplates) {
    const existing = await prisma.template.findFirst({
      where: { name: template.name, authorId: null },
    });
    if (existing) {
      await prisma.template.update({
        where: { id: existing.id },
        data: {
          description: template.description,
          category: template.category,
          difficulty: template.difficulty,
          isFeatured: template.isFeatured ?? false,
          tags: template.tags,
          designJson: template.designJson,
        },
      });
    } else {
      await prisma.template.create({ data: template });
    }
  }

  console.log(`Seeded ${allTemplates.length} templates successfully.`);

  // Seed interview questions and learn topics (same DB, run after templates)
  const root = path.resolve(__dirname, '..');
  const tsNodeCmd = 'npx ts-node -P tsconfig.seed.json';
  try {
    execSync(`${tsNodeCmd} prisma/seed-questions.ts`, { stdio: 'inherit', cwd: root });
  } catch (e) {
    console.warn('seed-questions failed (non-fatal):', e);
  }
  try {
    execSync(`${tsNodeCmd} prisma/seed-topics.ts`, { stdio: 'inherit', cwd: root });
  } catch (e) {
    console.warn('seed-topics failed (non-fatal):', e);
  }
  try {
    execSync(`${tsNodeCmd} prisma/seed-coding-questions.ts`, { stdio: 'inherit', cwd: root });
  } catch (e) {
    console.warn('seed-coding-questions failed (non-fatal):', e);
  }
  try {
    execSync(`${tsNodeCmd} prisma/seed-gamification.ts`, { stdio: 'inherit', cwd: root });
  } catch (e) {
    console.warn('seed-gamification failed (non-fatal):', e);
  }
}

async function seedFeatureFlags() {
  const flags = [
    { key: 'learn', label: 'Learning Module', category: 'modules', enabled: true },
    { key: 'interview', label: 'Interview Mode', category: 'modules', enabled: true },
    { key: 'gallery', label: 'Public Gallery', category: 'modules', enabled: true },
    { key: 'teams', label: 'Team Collaboration', category: 'modules', enabled: true },
    { key: 'analyze', label: 'Architecture Analysis', category: 'modules', enabled: true },
    { key: 'cicd', label: 'CI/CD Integration', category: 'modules', enabled: false },
    { key: 'analytics', label: 'Analytics Features', category: 'modules', enabled: false },
    { key: 'career_paths', label: 'Career Paths', category: 'features', enabled: true },
    { key: 'leaderboard', label: 'Leaderboard', category: 'features', enabled: true },
    { key: 'referrals', label: 'Referral System', category: 'features', enabled: true },
    { key: 'templates', label: 'Template Gallery', category: 'features', enabled: true },
    { key: 'whiteboard', label: 'Team Whiteboard', category: 'features', enabled: true },
    { key: 'daily_challenges', label: 'Daily Challenges', category: 'features', enabled: true },
    { key: 'certificates', label: 'Certificate Generation', category: 'features', enabled: true },
    { key: 'voice_input', label: 'Voice Input (Speech-to-Text)', category: 'features', enabled: true },
    { key: 'voice_listen', label: 'Voice Listen (Text-to-Speech)', category: 'features', enabled: true },
    { key: 'enterprise_dashboard', label: 'Enterprise Dashboard', category: 'enterprise', enabled: true },
    { key: 'company_prep', label: 'Company-Specific Interview Prep', category: 'features', enabled: true },
    { key: 'candidate_screening', label: 'AI Candidate Screening', category: 'enterprise', enabled: true },
    { key: 'kpi_dashboard', label: 'Team KPI Dashboard', category: 'enterprise', enabled: true },
  ];

  for (const flag of flags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: {
        key: flag.key,
        label: flag.label,
        description: `Controls the ${flag.label.toLowerCase()} feature`,
        enabled: flag.enabled,
        category: flag.category,
      },
    });
  }
  console.log(`Seeded ${flags.length} feature flags`);
}

seedFeatureFlags()
  .then(() => main())
  .catch(console.error)
  .finally(() => prisma.$disconnect());
