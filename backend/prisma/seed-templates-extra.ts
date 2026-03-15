// Extra templates to reach 5+ per category
// Imported by seed.ts

export const extraTemplates = [
  // ─── E-Commerce (need 4 more) ──────────────────────────────────
  {
    name: 'Grocery Delivery Platform',
    description: 'On-demand grocery delivery with real-time inventory sync, delivery slot management, and route optimization for drivers.',
    category: 'E-Commerce',
    difficulty: 'advanced',
    tags: ['delivery', 'inventory', 'routing', 'real-time'],
    designJson: {
      summary: 'Event-driven grocery delivery platform with real-time inventory synchronization between stores and the app. Uses a routing engine for driver assignment and delivery optimization.',
      components: [
        { name: 'API Gateway', type: 'gateway', description: 'Entry point for mobile and web clients', technology: 'Kong', responsibilities: ['Auth', 'Rate limiting', 'Routing'], communicatesWith: ['Catalog Service', 'Order Service', 'Delivery Service'] },
        { name: 'Catalog Service', type: 'service', description: 'Product catalog with store-level inventory', technology: 'Node.js + Express', responsibilities: ['Product search', 'Real-time stock levels', 'Price management'], communicatesWith: ['PostgreSQL', 'Elasticsearch', 'Redis'] },
        { name: 'Order Service', type: 'service', description: 'Order lifecycle management', technology: 'Node.js + Express', responsibilities: ['Cart checkout', 'Payment processing', 'Order status'], communicatesWith: ['PostgreSQL', 'Stripe', 'Kafka'] },
        { name: 'Delivery Service', type: 'service', description: 'Driver matching and route optimization', technology: 'Python + FastAPI', responsibilities: ['Driver assignment', 'Route optimization', 'ETA calculation'], communicatesWith: ['Redis', 'Google Maps API', 'Kafka'] },
        { name: 'Inventory Sync', type: 'service', description: 'Syncs inventory between stores and platform', technology: 'Node.js', responsibilities: ['Stock updates', 'Low-stock alerts', 'Batch sync'], communicatesWith: ['Kafka', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  App["Mobile App"] --> GW["API Gateway"]\n  GW --> Catalog["Catalog Service"]\n  GW --> Orders["Order Service"]\n  GW --> Delivery["Delivery Service"]\n  Catalog --> PG["PostgreSQL"]\n  Catalog --> ES["Elasticsearch"]\n  Orders --> PG\n  Orders --> Stripe["Stripe"]\n  Orders --> Kafka["Kafka"]\n  Delivery --> Redis["Redis"]\n  Delivery --> Maps["Google Maps"]\n  Kafka --> InvSync["Inventory Sync"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant API\n  participant Order\n  participant Delivery\n  participant Driver\n  User->>API: Place order\n  API->>Order: Create order\n  Order->>Delivery: Request driver\n  Delivery->>Driver: Assign nearest\n  Driver-->>Delivery: Accept\n  Delivery-->>User: ETA update',
        dataFlow: 'graph LR\n  Stores["Store POS"] --> Kafka["Kafka"]\n  Kafka --> Sync["Inventory Sync"]\n  Sync --> DB["PostgreSQL"]\n  Sync --> Cache["Redis Cache"]\n  Cache --> App["User App"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for orders and products, Redis for real-time inventory and driver locations, Elasticsearch for product search.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Orders, products, users, stores', schema: 'stores, products, inventory, orders, order_items, delivery_slots', scalingStrategy: 'Read replicas + connection pooling' },
          { name: 'Redis', type: 'Redis', purpose: 'Live inventory counts, driver locations, cart sessions', schema: 'Key-value with geospatial indexes', scalingStrategy: 'Redis Cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/stores/:id/products', method: 'GET', description: 'Get products for a store with live inventory', service: 'Catalog Service', requestBody: 'Query: q, category, page', responseBody: '{ products: Product[], total }' },
        { endpoint: 'POST /api/v1/orders', method: 'POST', description: 'Place an order', service: 'Order Service', requestBody: '{ storeId, items, deliverySlot, paymentMethodId }', responseBody: '{ orderId, estimatedDelivery }' },
        { endpoint: 'GET /api/v1/delivery/:orderId/track', method: 'GET', description: 'Track delivery in real-time', service: 'Delivery Service', requestBody: 'None', responseBody: '{ driverLocation, eta, status }' },
      ],
      scalingNotes: { strategy: 'Microservices with Kafka for async communication, Redis for real-time data', bottlenecks: ['Inventory sync lag during peak hours', 'Driver matching in dense areas'], caching: 'Product catalog 5min TTL, inventory counts real-time via Redis', loadBalancing: 'ALB with path-based routing', estimatedCapacity: '5K orders/hour on 3 instances per service' },
      tradeoffs: [
        { decision: 'Event-driven inventory over synchronous updates', alternatives: ['Direct DB writes', 'Polling'], reasoning: 'Decouples store POS from platform, handles burst updates', risks: 'Eventual consistency — brief stock discrepancies' },
        { decision: 'Python routing engine over Node.js', alternatives: ['Node.js routing', 'Third-party routing API'], reasoning: 'Python has better geospatial and optimization libraries (scipy, or-tools)', risks: 'Two-language codebase increases operational complexity' },
      ],
      techStack: { frontend: 'React Native (mobile) + Next.js (web)', backend: 'Node.js + Express, Python + FastAPI', databases: 'PostgreSQL, Redis, Elasticsearch', infrastructure: 'AWS ECS, Kafka (MSK), ElastiCache', monitoring: 'Datadog APM + PagerDuty', reasoning: 'Node.js for CRUD services, Python for routing/optimization, Kafka for event-driven architecture' },
    },
  },
  {
    name: 'Subscription Box Service',
    description: 'Recurring subscription commerce platform with personalization, box curation, billing management, and shipment tracking.',
    category: 'E-Commerce',
    difficulty: 'intermediate',
    tags: ['subscription', 'billing', 'personalization', 'shipping'],
    designJson: {
      summary: 'A subscription box service with AI-driven personalization for box contents. Uses Stripe for recurring billing, and integrates with shipping providers for fulfillment tracking.',
      components: [
        { name: 'API Server', type: 'service', description: 'Core application server', technology: 'Node.js + Express', responsibilities: ['User management', 'Subscription CRUD', 'Box preferences'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Billing Service', type: 'service', description: 'Handles recurring payments', technology: 'Node.js', responsibilities: ['Stripe integration', 'Invoice generation', 'Retry logic'], communicatesWith: ['Stripe', 'PostgreSQL'] },
        { name: 'Curation Engine', type: 'service', description: 'Personalizes box contents based on preferences', technology: 'Python + FastAPI', responsibilities: ['Preference analysis', 'Product matching', 'Variety scoring'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Fulfillment Service', type: 'service', description: 'Manages warehouse picking and shipping', technology: 'Node.js', responsibilities: ['Pick lists', 'Shipment creation', 'Tracking sync'], communicatesWith: ['ShipStation API', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Web["Web App"] --> API["API Server"]\n  API --> PG["PostgreSQL"]\n  API --> Redis["Redis"]\n  API --> Billing["Billing Service"]\n  Billing --> Stripe["Stripe"]\n  API --> Curation["Curation Engine"]\n  API --> Fulfill["Fulfillment Service"]\n  Fulfill --> Ship["ShipStation"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant API\n  participant Billing\n  participant Curation\n  participant Fulfill\n  User->>API: Subscribe\n  API->>Billing: Create subscription\n  Billing->>Stripe: Setup recurring\n  Note over Curation: Monthly cron\n  Curation->>API: Generate box contents\n  API->>Fulfill: Create shipment\n  Fulfill-->>User: Tracking email',
        dataFlow: 'graph LR\n  Prefs["User Preferences"] --> Curation["Curation Engine"]\n  Curation --> Box["Box Contents"]\n  Box --> Fulfill["Fulfillment"]\n  Fulfill --> Tracking["Shipping Tracker"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for all transactional data.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Users, subscriptions, products, shipments, preferences', schema: 'users, subscriptions, products, box_contents, shipments, preferences', scalingStrategy: 'Single instance with read replicas' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/subscriptions', method: 'POST', description: 'Create a new subscription', service: 'API Server', requestBody: '{ planId, preferences, paymentMethodId }', responseBody: '{ subscriptionId, nextBoxDate }' },
        { endpoint: 'GET /api/v1/boxes/upcoming', method: 'GET', description: 'Preview next box contents', service: 'Curation Engine', requestBody: 'None', responseBody: '{ items: Product[], shipsOn }' },
        { endpoint: 'GET /api/v1/shipments/:id/track', method: 'GET', description: 'Track a shipment', service: 'Fulfillment Service', requestBody: 'None', responseBody: '{ carrier, trackingNumber, status, eta }' },
      ],
      scalingNotes: { strategy: 'Monolithic API with separate curation and fulfillment workers', bottlenecks: ['Curation batch processing at billing cycle', 'Shipping API rate limits'], caching: 'Product catalog in Redis, preferences cached per user', loadBalancing: 'Single ALB', estimatedCapacity: '50K active subscriptions' },
      tradeoffs: [
        { decision: 'Batch curation over real-time', alternatives: ['Real-time personalization'], reasoning: 'Subscriptions are monthly — batch is simpler and cheaper', risks: 'No last-minute preference changes' },
      ],
      techStack: { frontend: 'Next.js', backend: 'Node.js + Express, Python for curation', databases: 'PostgreSQL, Redis', infrastructure: 'AWS EC2, SQS for async jobs', monitoring: 'Sentry + CloudWatch', reasoning: 'Simple stack for a subscription business, Python for personalization logic' },
    },
  },
  {
    name: 'Flash Sale Engine',
    description: 'High-concurrency flash sale system handling millions of simultaneous requests with inventory protection and queue-based ordering.',
    category: 'E-Commerce',
    difficulty: 'advanced',
    tags: ['concurrency', 'queue', 'flash-sale', 'rate-limiting'],
    designJson: {
      summary: 'A flash sale system designed to handle millions of concurrent users competing for limited inventory. Uses a virtual queue to manage demand, Redis for atomic inventory decrement, and optimistic locking to prevent overselling.',
      components: [
        { name: 'CDN + Static', type: 'cdn', description: 'Serves sale page assets to reduce origin load', technology: 'CloudFront + S3', responsibilities: ['Static assets', 'Edge caching', 'DDoS absorption'], communicatesWith: ['Sale API'] },
        { name: 'Queue Manager', type: 'service', description: 'Virtual waiting room for fair access', technology: 'Node.js + Redis', responsibilities: ['Queue position', 'Token issuance', 'Rate control'], communicatesWith: ['Redis'] },
        { name: 'Sale API', type: 'service', description: 'Handles purchase attempts', technology: 'Go', responsibilities: ['Validate tokens', 'Reserve inventory', 'Process payment'], communicatesWith: ['Redis', 'PostgreSQL', 'Stripe'] },
        { name: 'Inventory Lock', type: 'cache', description: 'Atomic inventory counter', technology: 'Redis', responsibilities: ['DECR operations', 'Reservation TTL', 'Sold-out detection'], communicatesWith: ['Sale API'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Users["Millions of Users"] --> CDN["CloudFront CDN"]\n  CDN --> Queue["Queue Manager"]\n  Queue --> Redis["Redis (Queue)"]\n  Queue --> Sale["Sale API"]\n  Sale --> InvRedis["Redis (Inventory)"]\n  Sale --> PG["PostgreSQL"]\n  Sale --> Stripe["Stripe"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant Queue\n  participant Redis\n  participant Sale\n  participant DB\n  User->>Queue: Enter sale\n  Queue->>Redis: Assign position\n  Queue-->>User: Position #4521\n  Note over Queue: When turn comes\n  Queue-->>User: Purchase token\n  User->>Sale: Buy with token\n  Sale->>Redis: DECR inventory\n  Redis-->>Sale: Remaining: 42\n  Sale->>DB: Create order\n  Sale-->>User: Order confirmed',
        dataFlow: 'graph LR\n  Traffic["User Traffic"] --> CDN["CDN"]\n  CDN --> Queue["Virtual Queue"]\n  Queue --> Purchase["Purchase Flow"]\n  Purchase --> Inventory["Redis Inventory"]\n  Purchase --> Orders["PostgreSQL Orders"]',
      },
      databaseDesign: {
        recommendation: 'Redis for real-time inventory and queue state, PostgreSQL for durable order records.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Inventory counters, queue positions, purchase tokens', schema: 'Atomic counters, sorted sets for queue', scalingStrategy: 'Redis Cluster with 6 shards' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Orders, users, sale configuration', schema: 'sales, orders, payments', scalingStrategy: 'Primary + read replicas' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/sale/:id/join', method: 'POST', description: 'Enter the virtual queue', service: 'Queue Manager', requestBody: '{ userId }', responseBody: '{ queuePosition, estimatedWait }' },
        { endpoint: 'POST /api/v1/sale/:id/purchase', method: 'POST', description: 'Purchase with queue token', service: 'Sale API', requestBody: '{ token, paymentMethodId }', responseBody: '{ orderId, status }' },
      ],
      scalingNotes: { strategy: 'CDN absorbs read traffic, virtual queue controls write pressure, Go for high-throughput purchase API', bottlenecks: ['Redis DECR contention at sale start', 'Stripe payment throughput'], caching: 'Sale page fully cached at CDN, queue state in Redis', loadBalancing: 'NLB with auto-scaling Sale API instances', estimatedCapacity: '1M concurrent queue participants, 10K purchases/sec' },
      tradeoffs: [
        { decision: 'Virtual queue over first-come-first-served', alternatives: ['Direct purchase attempts', 'Lottery system'], reasoning: 'Fair access, prevents server overload, better user experience', risks: 'Users may abandon if wait is too long' },
        { decision: 'Go over Node.js for Sale API', alternatives: ['Node.js', 'Rust'], reasoning: 'Go goroutines handle massive concurrency efficiently with low memory', risks: 'Different language from rest of stack' },
      ],
      techStack: { frontend: 'Static HTML/JS served from CDN', backend: 'Go (Sale API), Node.js (Queue Manager)', databases: 'Redis, PostgreSQL', infrastructure: 'AWS CloudFront, ECS, ElastiCache', monitoring: 'Grafana real-time dashboard, PagerDuty alerts', reasoning: 'Go for high-concurrency purchase path, CDN-first for read traffic' },
    },
  },
  {
    name: 'Product Review & Rating System',
    description: 'Scalable review platform with sentiment analysis, spam detection, helpful vote ranking, and review aggregation for e-commerce products.',
    category: 'E-Commerce',
    difficulty: 'intermediate',
    tags: ['reviews', 'sentiment', 'spam-detection', 'ratings'],
    designJson: {
      summary: 'A review system with ML-powered spam detection and sentiment analysis. Reviews are moderated asynchronously, and aggregate ratings are pre-computed for fast retrieval.',
      components: [
        { name: 'Review API', type: 'service', description: 'CRUD for reviews and ratings', technology: 'Node.js + Express', responsibilities: ['Submit reviews', 'Fetch reviews', 'Vote helpful'], communicatesWith: ['PostgreSQL', 'Redis', 'SQS'] },
        { name: 'Moderation Worker', type: 'service', description: 'Async spam detection and sentiment analysis', technology: 'Python', responsibilities: ['Spam classification', 'Sentiment scoring', 'Toxicity detection'], communicatesWith: ['SQS', 'PostgreSQL'] },
        { name: 'Aggregation Service', type: 'service', description: 'Pre-computes rating aggregates', technology: 'Node.js', responsibilities: ['Average rating', 'Rating distribution', 'Helpful ranking'], communicatesWith: ['PostgreSQL', 'Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Client"] --> API["Review API"]\n  API --> PG["PostgreSQL"]\n  API --> Redis["Redis Cache"]\n  API --> SQS["SQS"]\n  SQS --> Mod["Moderation Worker"]\n  Mod --> PG\n  SQS --> Agg["Aggregation Service"]\n  Agg --> Redis',
        sequence: 'sequenceDiagram\n  participant User\n  participant API\n  participant SQS\n  participant Mod\n  User->>API: Submit review\n  API->>SQS: Queue for moderation\n  API-->>User: Review pending\n  SQS->>Mod: Process review\n  Mod->>Mod: Spam check + sentiment\n  Mod-->>API: Approved/Rejected',
        dataFlow: 'graph LR\n  Submit["New Review"] --> Queue["SQS"]\n  Queue --> Spam["Spam Filter"]\n  Queue --> Sentiment["Sentiment Analysis"]\n  Spam --> DB["PostgreSQL"]\n  Sentiment --> DB\n  DB --> Agg["Aggregation"] --> Cache["Redis"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for reviews with materialized views for aggregates.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Reviews, ratings, moderation logs', schema: 'reviews, ratings, moderation_results, helpful_votes', scalingStrategy: 'Read replicas, partitioned by product_id' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/products/:id/reviews', method: 'POST', description: 'Submit a review', service: 'Review API', requestBody: '{ rating, title, body, images? }', responseBody: '{ reviewId, status: "pending" }' },
        { endpoint: 'GET /api/v1/products/:id/reviews', method: 'GET', description: 'Get product reviews', service: 'Review API', requestBody: 'Query: sort, page', responseBody: '{ reviews[], avgRating, distribution }' },
      ],
      scalingNotes: { strategy: 'Async moderation pipeline, pre-computed aggregates cached in Redis', bottlenecks: ['ML moderation throughput', 'Aggregate recomputation after batch reviews'], caching: 'Rating aggregates cached per product (1min TTL)', loadBalancing: 'ALB', estimatedCapacity: '10K reviews/day' },
      tradeoffs: [
        { decision: 'Async moderation over synchronous', alternatives: ['Block until moderated', 'Post-publish moderation'], reasoning: 'Better UX — user gets instant feedback, moderation happens in background', risks: 'Brief window where spam reviews might be visible' },
      ],
      techStack: { frontend: 'React components', backend: 'Node.js + Express, Python for ML', databases: 'PostgreSQL, Redis', infrastructure: 'AWS ECS, SQS', monitoring: 'CloudWatch + spam rate dashboards', reasoning: 'Python for NLP/ML tasks, Node.js for API layer' },
    },
  },

  // ─── Fintech (need 4 more) ─────────────────────────────────────
  {
    name: 'Digital Wallet System',
    description: 'Mobile-first digital wallet with P2P transfers, QR payments, transaction history, and multi-currency support.',
    category: 'Fintech',
    difficulty: 'advanced',
    tags: ['wallet', 'p2p', 'payments', 'ledger'],
    designJson: {
      summary: 'Double-entry ledger-based digital wallet with real-time P2P transfers. Uses event sourcing for transaction history and supports multi-currency with exchange rate management.',
      components: [
        { name: 'API Gateway', type: 'gateway', description: 'Secures all client requests', technology: 'Kong', responsibilities: ['Auth', 'Rate limiting', 'Request validation'], communicatesWith: ['Wallet Service', 'Transfer Service'] },
        { name: 'Wallet Service', type: 'service', description: 'Manages wallet balances', technology: 'Java + Spring Boot', responsibilities: ['Balance queries', 'Top-up', 'Withdrawal'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Transfer Service', type: 'service', description: 'Handles P2P and merchant transfers', technology: 'Java + Spring Boot', responsibilities: ['Transfer execution', 'Double-entry ledger', 'Idempotency'], communicatesWith: ['PostgreSQL', 'Kafka'] },
        { name: 'Fraud Detection', type: 'service', description: 'Real-time fraud scoring', technology: 'Python + FastAPI', responsibilities: ['Transaction scoring', 'Velocity checks', 'Pattern detection'], communicatesWith: ['Redis', 'Kafka'] },
        { name: 'Notification Service', type: 'service', description: 'Transaction notifications', technology: 'Node.js', responsibilities: ['Push notifications', 'SMS', 'Email'], communicatesWith: ['Kafka', 'FCM'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  App["Mobile App"] --> GW["API Gateway"]\n  GW --> Wallet["Wallet Service"]\n  GW --> Transfer["Transfer Service"]\n  Wallet --> PG["PostgreSQL"]\n  Transfer --> PG\n  Transfer --> Kafka["Kafka"]\n  Kafka --> Fraud["Fraud Detection"]\n  Kafka --> Notif["Notifications"]\n  Fraud --> Redis["Redis"]',
        sequence: 'sequenceDiagram\n  participant Sender\n  participant API\n  participant Transfer\n  participant Fraud\n  participant Ledger\n  Sender->>API: Send $50 to Bob\n  API->>Fraud: Score transaction\n  Fraud-->>API: Score: 0.1 (safe)\n  API->>Transfer: Execute transfer\n  Transfer->>Ledger: Debit sender, Credit receiver\n  Transfer-->>Sender: Transfer complete',
        dataFlow: 'graph LR\n  Transfer["Transfer Request"] --> Fraud["Fraud Check"]\n  Fraud --> Ledger["Double-Entry Ledger"]\n  Ledger --> Events["Kafka Events"]\n  Events --> Notify["Notifications"]\n  Events --> Analytics["Analytics"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL with serializable isolation for ledger entries, Redis for balance caching and fraud velocity counters.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Ledger entries, wallets, users, transactions', schema: 'wallets, ledger_entries, transactions, users', scalingStrategy: 'Serializable isolation, no read replicas for ledger' },
          { name: 'Redis', type: 'Redis', purpose: 'Balance cache, fraud velocity counters, session tokens', schema: 'Key-value with TTL', scalingStrategy: 'Redis Sentinel' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/transfers', method: 'POST', description: 'Send money to another user', service: 'Transfer Service', requestBody: '{ recipientId, amount, currency, idempotencyKey }', responseBody: '{ transferId, status, newBalance }' },
        { endpoint: 'GET /api/v1/wallet/balance', method: 'GET', description: 'Get wallet balance', service: 'Wallet Service', requestBody: 'None', responseBody: '{ balances: { currency: amount }[] }' },
        { endpoint: 'GET /api/v1/transactions', method: 'GET', description: 'Transaction history', service: 'Wallet Service', requestBody: 'Query: page, limit, type', responseBody: '{ transactions[], total }' },
      ],
      scalingNotes: { strategy: 'Ledger is append-only with strict consistency, reads served from cache', bottlenecks: ['Serializable transactions limit write throughput', 'Fraud scoring latency'], caching: 'Balance cached in Redis, invalidated on every transaction', loadBalancing: 'ALB with sticky sessions for transfer idempotency', estimatedCapacity: '2K transfers/sec' },
      tradeoffs: [
        { decision: 'Double-entry ledger over simple balance updates', alternatives: ['Direct balance increment/decrement'], reasoning: 'Audit trail, reconciliation, regulatory compliance', risks: 'More complex queries, higher write amplification' },
        { decision: 'Synchronous fraud check over async', alternatives: ['Post-transaction fraud detection'], reasoning: 'Prevents fraudulent transfers before they execute', risks: 'Adds 50-100ms latency to every transfer' },
      ],
      techStack: { frontend: 'React Native', backend: 'Java + Spring Boot, Python for fraud', databases: 'PostgreSQL, Redis', infrastructure: 'AWS ECS, Kafka (MSK)', monitoring: 'Datadog + PagerDuty + compliance audit logs', reasoning: 'Java for financial transaction reliability, Python for ML fraud detection' },
    },
  },
  {
    name: 'Stock Trading Platform',
    description: 'Real-time stock trading with order matching engine, market data streaming, portfolio management, and regulatory compliance.',
    category: 'Fintech',
    difficulty: 'advanced',
    isFeatured: true,
    tags: ['trading', 'market-data', 'order-matching', 'websocket'],
    designJson: {
      summary: 'A trading platform with a high-performance order matching engine, real-time market data via WebSocket, and portfolio tracking. Designed for sub-millisecond order execution.',
      components: [
        { name: 'Market Data Gateway', type: 'gateway', description: 'Streams real-time market data to clients', technology: 'Node.js + WebSocket', responsibilities: ['Price streaming', 'Order book updates', 'Ticker data'], communicatesWith: ['Redis Pub/Sub', 'Exchange APIs'] },
        { name: 'Order Service', type: 'service', description: 'Accepts and validates trade orders', technology: 'Go', responsibilities: ['Order validation', 'Risk checks', 'Order routing'], communicatesWith: ['Matching Engine', 'PostgreSQL'] },
        { name: 'Matching Engine', type: 'service', description: 'Matches buy and sell orders', technology: 'C++ / Rust', responsibilities: ['Price-time priority matching', 'Partial fills', 'Order book management'], communicatesWith: ['Redis', 'Kafka'] },
        { name: 'Portfolio Service', type: 'service', description: 'Tracks user positions and P&L', technology: 'Node.js + Express', responsibilities: ['Position tracking', 'P&L calculation', 'Holdings history'], communicatesWith: ['PostgreSQL', 'Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Trader["Trader App"] --> WS["WebSocket Gateway"]\n  Trader --> API["Order Service"]\n  WS --> RedisPub["Redis Pub/Sub"]\n  API --> Matching["Matching Engine"]\n  Matching --> Kafka["Kafka"]\n  Kafka --> Portfolio["Portfolio Service"]\n  Portfolio --> PG["PostgreSQL"]\n  Matching --> Redis["Redis Order Book"]',
        sequence: 'sequenceDiagram\n  participant Trader\n  participant Order\n  participant Matching\n  participant Portfolio\n  Trader->>Order: Place buy order\n  Order->>Matching: Submit order\n  Matching->>Matching: Match with sell\n  Matching-->>Order: Fill confirmed\n  Matching->>Portfolio: Update positions\n  Order-->>Trader: Order filled',
        dataFlow: 'graph LR\n  Exchange["Exchange Feed"] --> Gateway["Market Data Gateway"]\n  Gateway --> Redis["Redis Pub/Sub"]\n  Redis --> Clients["Trader Apps"]\n  Orders["Trade Orders"] --> Matching["Matching Engine"]\n  Matching --> Fills["Kafka Fills"]\n  Fills --> Portfolio["Portfolio Updates"]',
      },
      databaseDesign: {
        recommendation: 'Redis for in-memory order book, PostgreSQL for trade history and portfolios, TimescaleDB for market data.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Order book state, real-time prices, pub/sub', schema: 'Sorted sets for order book, pub/sub channels per symbol', scalingStrategy: 'Redis Cluster sharded by symbol' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Trade history, positions, user accounts', schema: 'trades, orders, positions, accounts', scalingStrategy: 'Read replicas for portfolio queries' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/orders', method: 'POST', description: 'Place a trade order', service: 'Order Service', requestBody: '{ symbol, side, type, quantity, price? }', responseBody: '{ orderId, status }' },
        { endpoint: 'WS /market-data', method: 'WS', description: 'Real-time market data stream', service: 'Market Data Gateway', requestBody: '{ subscribe: ["AAPL", "GOOG"] }', responseBody: 'Stream of { symbol, price, volume, timestamp }' },
        { endpoint: 'GET /api/v1/portfolio', method: 'GET', description: 'Get portfolio positions', service: 'Portfolio Service', requestBody: 'None', responseBody: '{ positions[], totalValue, dayPnL }' },
      ],
      scalingNotes: { strategy: 'Matching engine is single-threaded per symbol for consistency, market data fan-out via Redis pub/sub', bottlenecks: ['Matching engine throughput per symbol', 'WebSocket connection limits'], caching: 'Order book in Redis, latest prices cached', loadBalancing: 'Symbol-based sharding for matching engine', estimatedCapacity: '100K orders/sec across all symbols' },
      tradeoffs: [
        { decision: 'Single-threaded matching per symbol', alternatives: ['Multi-threaded matching', 'Distributed matching'], reasoning: 'Guarantees price-time priority ordering, eliminates race conditions', risks: 'Single symbol throughput limited to one core' },
      ],
      techStack: { frontend: 'React + TradingView charts', backend: 'Go (orders), C++/Rust (matching), Node.js (portfolio)', databases: 'Redis, PostgreSQL, TimescaleDB', infrastructure: 'Bare metal for matching engine, AWS for services', monitoring: 'Prometheus + Grafana + trade surveillance', reasoning: 'Performance-critical matching in C++/Rust, Go for low-latency API' },
    },
  },
  {
    name: 'Invoice & Billing Platform',
    description: 'B2B invoicing system with automated billing, tax calculation, multi-currency support, and accounting integration.',
    category: 'Fintech',
    difficulty: 'intermediate',
    tags: ['invoicing', 'billing', 'tax', 'accounting'],
    designJson: {
      summary: 'An invoicing platform that automates billing workflows, calculates taxes based on jurisdiction, and integrates with accounting software like QuickBooks and Xero.',
      components: [
        { name: 'Invoice Service', type: 'service', description: 'Creates and manages invoices', technology: 'Node.js + Express', responsibilities: ['Invoice CRUD', 'PDF generation', 'Email delivery'], communicatesWith: ['PostgreSQL', 'S3', 'SendGrid'] },
        { name: 'Tax Engine', type: 'service', description: 'Calculates taxes by jurisdiction', technology: 'Node.js', responsibilities: ['Tax rate lookup', 'Tax calculation', 'Compliance rules'], communicatesWith: ['Tax rate DB', 'Redis'] },
        { name: 'Payment Processor', type: 'service', description: 'Processes invoice payments', technology: 'Node.js', responsibilities: ['Payment links', 'Stripe/ACH integration', 'Reconciliation'], communicatesWith: ['Stripe', 'PostgreSQL'] },
        { name: 'Accounting Sync', type: 'service', description: 'Syncs with external accounting systems', technology: 'Node.js', responsibilities: ['QuickBooks sync', 'Xero sync', 'GL entries'], communicatesWith: ['QuickBooks API', 'Xero API', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Web["Web App"] --> API["Invoice Service"]\n  API --> PG["PostgreSQL"]\n  API --> Tax["Tax Engine"]\n  API --> Payment["Payment Processor"]\n  Payment --> Stripe["Stripe"]\n  API --> S3["S3 (PDF Storage)"]\n  API --> Sync["Accounting Sync"]\n  Sync --> QB["QuickBooks"]\n  Sync --> Xero["Xero"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant Invoice\n  participant Tax\n  participant Payment\n  User->>Invoice: Create invoice\n  Invoice->>Tax: Calculate tax\n  Tax-->>Invoice: Tax amount\n  Invoice->>Invoice: Generate PDF\n  Invoice-->>User: Invoice sent\n  Note over Payment: Client pays\n  Payment->>Invoice: Mark paid',
        dataFlow: 'graph LR\n  Create["Create Invoice"] --> Tax["Tax Calculation"]\n  Tax --> PDF["PDF Generation"]\n  PDF --> Email["Email Delivery"]\n  Payment["Payment Received"] --> Reconcile["Reconciliation"]\n  Reconcile --> Sync["Accounting Sync"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for all financial data with strict ACID compliance.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Invoices, line items, payments, tax records, clients', schema: 'invoices, line_items, payments, tax_records, clients, organizations', scalingStrategy: 'Single primary, read replicas for reporting' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/invoices', method: 'POST', description: 'Create an invoice', service: 'Invoice Service', requestBody: '{ clientId, lineItems, currency, dueDate }', responseBody: '{ invoiceId, total, taxAmount, pdfUrl }' },
        { endpoint: 'POST /api/v1/invoices/:id/send', method: 'POST', description: 'Send invoice to client', service: 'Invoice Service', requestBody: 'None', responseBody: '{ sent: true }' },
        { endpoint: 'GET /api/v1/invoices', method: 'GET', description: 'List invoices', service: 'Invoice Service', requestBody: 'Query: status, client, dateRange', responseBody: '{ invoices[], total, summary }' },
      ],
      scalingNotes: { strategy: 'Monolithic with async workers for PDF generation and email', bottlenecks: ['PDF generation CPU usage', 'Tax API rate limits'], caching: 'Tax rates cached in Redis (24h TTL)', loadBalancing: 'ALB', estimatedCapacity: '100K invoices/month' },
      tradeoffs: [
        { decision: 'Server-side PDF generation over client-side', alternatives: ['Client-side PDF', 'Third-party PDF service'], reasoning: 'Consistent formatting, archival quality, works for email delivery', risks: 'CPU-intensive, needs dedicated worker pool' },
      ],
      techStack: { frontend: 'React + Tailwind', backend: 'Node.js + Express', databases: 'PostgreSQL, Redis', infrastructure: 'AWS ECS, S3, SES', monitoring: 'CloudWatch + Sentry', reasoning: 'Standard Node.js stack, S3 for PDF storage, SES for email delivery' },
    },
  },
  {
    name: 'Expense Management System',
    description: 'Corporate expense tracking with receipt scanning, approval workflows, policy enforcement, and ERP integration.',
    category: 'Fintech',
    difficulty: 'intermediate',
    tags: ['expense', 'ocr', 'approval-workflow', 'compliance'],
    designJson: {
      summary: 'An expense management system with OCR-based receipt scanning, configurable approval workflows, and automatic policy enforcement. Integrates with ERP systems for reimbursement.',
      components: [
        { name: 'Expense API', type: 'service', description: 'Core expense management', technology: 'Node.js + Express', responsibilities: ['Expense CRUD', 'Category management', 'Report generation'], communicatesWith: ['PostgreSQL', 'S3'] },
        { name: 'OCR Service', type: 'service', description: 'Extracts data from receipt photos', technology: 'Python + FastAPI', responsibilities: ['Receipt scanning', 'Amount extraction', 'Merchant detection'], communicatesWith: ['AWS Textract', 'SQS'] },
        { name: 'Workflow Engine', type: 'service', description: 'Manages approval chains', technology: 'Node.js', responsibilities: ['Approval routing', 'Escalation', 'Policy checks'], communicatesWith: ['PostgreSQL', 'Email Service'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  App["Mobile App"] --> API["Expense API"]\n  API --> PG["PostgreSQL"]\n  API --> S3["S3 (Receipts)"]\n  API --> OCR["OCR Service"]\n  OCR --> Textract["AWS Textract"]\n  API --> Workflow["Workflow Engine"]\n  Workflow --> Email["Email Service"]',
        sequence: 'sequenceDiagram\n  participant Employee\n  participant API\n  participant OCR\n  participant Workflow\n  participant Manager\n  Employee->>API: Upload receipt\n  API->>OCR: Extract data\n  OCR-->>API: Amount, merchant, date\n  API->>Workflow: Submit for approval\n  Workflow->>Manager: Approval request\n  Manager->>Workflow: Approve\n  Workflow-->>Employee: Approved',
        dataFlow: 'graph LR\n  Receipt["Receipt Photo"] --> OCR["OCR Extraction"]\n  OCR --> Expense["Expense Record"]\n  Expense --> Approval["Approval Workflow"]\n  Approval --> Reimbursement["ERP Reimbursement"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for expenses and workflows, S3 for receipt images.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Expenses, approvals, policies, users', schema: 'expenses, receipts, approval_chains, policies, categories', scalingStrategy: 'Single instance' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/expenses', method: 'POST', description: 'Submit an expense', service: 'Expense API', requestBody: '{ amount, category, receipt, description }', responseBody: '{ expenseId, ocrData, status }' },
        { endpoint: 'POST /api/v1/expenses/:id/approve', method: 'POST', description: 'Approve an expense', service: 'Workflow Engine', requestBody: '{ action: "approve"|"reject", comment? }', responseBody: '{ status, nextApprover? }' },
      ],
      scalingNotes: { strategy: 'Standard web app with async OCR processing', bottlenecks: ['OCR processing time (2-5 seconds per receipt)', 'Approval email delivery delays'], caching: 'Policy rules cached in memory', loadBalancing: 'ALB', estimatedCapacity: '10K expenses/month' },
      tradeoffs: [
        { decision: 'AWS Textract over custom OCR model', alternatives: ['Google Vision', 'Custom ML model'], reasoning: 'Managed service, no ML infrastructure needed, good accuracy for receipts', risks: 'Per-page cost, AWS vendor lock-in' },
      ],
      techStack: { frontend: 'React Native (mobile) + React (web)', backend: 'Node.js + Express, Python for OCR', databases: 'PostgreSQL', infrastructure: 'AWS ECS, S3, Textract, SES', monitoring: 'CloudWatch', reasoning: 'Mobile-first for receipt capture, Textract for managed OCR' },
    },
  },

  // ─── Real-Time (need 4 more) ──────────────────────────────────
  {
    name: 'Collaborative Document Editor',
    description: 'Google Docs-like real-time collaborative editor with operational transformation, presence awareness, and version history.',
    category: 'Real-Time',
    difficulty: 'advanced',
    tags: ['collaboration', 'ot', 'crdt', 'websocket'],
    designJson: {
      summary: 'A real-time collaborative editor using Operational Transformation (OT) for conflict-free concurrent editing. WebSocket connections maintain presence and sync document changes across all connected users.',
      components: [
        { name: 'WebSocket Server', type: 'gateway', description: 'Manages editor connections and syncs changes', technology: 'Node.js + Socket.IO', responsibilities: ['Connection management', 'OT transformation', 'Broadcast changes'], communicatesWith: ['Redis Pub/Sub', 'Document Service'] },
        { name: 'Document Service', type: 'service', description: 'Document CRUD and version history', technology: 'Node.js + Express', responsibilities: ['Create/load documents', 'Version snapshots', 'Permission checks'], communicatesWith: ['PostgreSQL', 'S3'] },
        { name: 'Presence Service', type: 'service', description: 'Tracks who is viewing/editing', technology: 'Node.js', responsibilities: ['Cursor positions', 'User avatars', 'Active users list'], communicatesWith: ['Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Users["Multiple Users"] --> WS["WebSocket Server"]\n  WS --> Redis["Redis Pub/Sub"]\n  WS --> DocSvc["Document Service"]\n  DocSvc --> PG["PostgreSQL"]\n  DocSvc --> S3["S3 (Snapshots)"]\n  WS --> Presence["Presence Service"]\n  Presence --> Redis',
        sequence: 'sequenceDiagram\n  participant UserA\n  participant WS\n  participant OT\n  participant UserB\n  UserA->>WS: Type "Hello"\n  WS->>OT: Transform operation\n  OT-->>WS: Transformed op\n  WS->>UserB: Apply operation\n  UserB->>WS: Type "World"\n  WS->>OT: Transform against pending\n  WS->>UserA: Apply operation',
        dataFlow: 'graph LR\n  Edit["User Edit"] --> OT["OT Transform"]\n  OT --> Broadcast["Redis Pub/Sub"]\n  Broadcast --> Clients["All Clients"]\n  OT --> Snapshot["Periodic Snapshot"]\n  Snapshot --> S3["S3 Storage"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for document metadata, S3 for content snapshots, Redis for real-time state.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Document metadata, permissions, version history', schema: 'documents, versions, permissions, collaborators', scalingStrategy: 'Read replicas' },
          { name: 'Redis', type: 'Redis', purpose: 'Active document state, presence, pub/sub for cross-server sync', schema: 'Document operations buffer, cursor positions', scalingStrategy: 'Redis Cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'WS /doc/:id', method: 'WS', description: 'Join document editing session', service: 'WebSocket Server', requestBody: 'Auth token', responseBody: 'Stream of operations and presence updates' },
        { endpoint: 'GET /api/v1/documents', method: 'GET', description: 'List user documents', service: 'Document Service', requestBody: 'Query: page, search', responseBody: '{ documents[], total }' },
        { endpoint: 'GET /api/v1/documents/:id/versions', method: 'GET', description: 'Get version history', service: 'Document Service', requestBody: 'None', responseBody: '{ versions[] }' },
      ],
      scalingNotes: { strategy: 'Multiple WS servers synced via Redis pub/sub, periodic snapshot persistence', bottlenecks: ['OT computation for large documents', 'Redis pub/sub throughput with many editors'], caching: 'Active document state in Redis, cold documents loaded from S3', loadBalancing: 'Sticky sessions for WebSocket connections', estimatedCapacity: '10K concurrent documents, 50 editors per document' },
      tradeoffs: [
        { decision: 'OT over CRDT', alternatives: ['CRDT (Yjs/Automerge)', 'Last-write-wins'], reasoning: 'Better for text editing — preserves user intent, smaller payloads', risks: 'Server-dependent — requires central transformation server' },
      ],
      techStack: { frontend: 'React + ProseMirror/TipTap', backend: 'Node.js + Socket.IO', databases: 'PostgreSQL, Redis, S3', infrastructure: 'AWS ECS, ElastiCache, S3', monitoring: 'Datadog + custom latency dashboards', reasoning: 'ProseMirror for rich text OT, Socket.IO for reliable WebSocket with fallback' },
    },
  },
  {
    name: 'Live Sports Scoreboard',
    description: 'Real-time sports scores and statistics platform with live updates, push notifications, and historical data analytics.',
    category: 'Real-Time',
    difficulty: 'intermediate',
    tags: ['sports', 'live-updates', 'push-notifications', 'streaming'],
    designJson: {
      summary: 'A live sports scoreboard that ingests data from official feeds, processes it in real-time, and pushes updates to millions of connected clients via WebSocket and push notifications.',
      components: [
        { name: 'Data Ingestion', type: 'service', description: 'Consumes official sports data feeds', technology: 'Node.js', responsibilities: ['Feed parsing', 'Data normalization', 'Event detection'], communicatesWith: ['Sports APIs', 'Kafka'] },
        { name: 'Score Engine', type: 'service', description: 'Processes and enriches score data', technology: 'Node.js', responsibilities: ['Score calculation', 'Stats aggregation', 'Highlight detection'], communicatesWith: ['Kafka', 'Redis', 'PostgreSQL'] },
        { name: 'WebSocket Gateway', type: 'gateway', description: 'Pushes live updates to clients', technology: 'Node.js + Socket.IO', responsibilities: ['Client connections', 'Topic subscriptions', 'Score broadcasting'], communicatesWith: ['Redis Pub/Sub'] },
        { name: 'Push Service', type: 'service', description: 'Sends mobile push notifications for goals/events', technology: 'Node.js', responsibilities: ['FCM/APNs', 'User preferences', 'Batching'], communicatesWith: ['Kafka', 'FCM'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Feed["Sports Data Feed"] --> Ingest["Data Ingestion"]\n  Ingest --> Kafka["Kafka"]\n  Kafka --> Engine["Score Engine"]\n  Engine --> Redis["Redis"]\n  Engine --> PG["PostgreSQL"]\n  Redis --> WS["WebSocket Gateway"]\n  Kafka --> Push["Push Service"]\n  WS --> Clients["Mobile/Web Clients"]',
        sequence: 'sequenceDiagram\n  participant Feed\n  participant Ingest\n  participant Engine\n  participant WS\n  participant Client\n  Feed->>Ingest: Goal scored\n  Ingest->>Engine: Process event\n  Engine->>Redis: Update score\n  Redis->>WS: Pub/Sub\n  WS->>Client: Score update',
        dataFlow: 'graph LR\n  Feeds["Official Feeds"] --> Ingest["Ingestion"]\n  Ingest --> Stream["Kafka Stream"]\n  Stream --> Process["Score Engine"]\n  Process --> Live["Redis Live State"]\n  Process --> Archive["PostgreSQL Archive"]',
      },
      databaseDesign: {
        recommendation: 'Redis for live game state, PostgreSQL for historical data and statistics.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Live scores, game state, pub/sub for broadcasting', schema: 'Hash per game, pub/sub channels per sport/league', scalingStrategy: 'Redis Cluster' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Historical scores, player stats, schedules', schema: 'games, events, players, teams, stats', scalingStrategy: 'Read replicas for stats queries' },
        ],
      },
      apiContracts: [
        { endpoint: 'WS /live', method: 'WS', description: 'Subscribe to live score updates', service: 'WebSocket Gateway', requestBody: '{ sports: ["football", "basketball"] }', responseBody: 'Stream of score updates' },
        { endpoint: 'GET /api/v1/games/live', method: 'GET', description: 'Get all live games', service: 'Score Engine', requestBody: 'Query: sport', responseBody: '{ games[] }' },
        { endpoint: 'GET /api/v1/games/:id/stats', method: 'GET', description: 'Get game statistics', service: 'Score Engine', requestBody: 'None', responseBody: '{ stats, timeline, players }' },
      ],
      scalingNotes: { strategy: 'Kafka for reliable event streaming, Redis pub/sub for client fan-out', bottlenecks: ['Simultaneous game updates during peak hours', 'Push notification throughput'], caching: 'All live game state in Redis, historical queries from PostgreSQL read replicas', loadBalancing: 'NLB for WebSocket, ALB for REST', estimatedCapacity: '5M concurrent WebSocket connections' },
      tradeoffs: [
        { decision: 'Kafka over direct WebSocket broadcast', alternatives: ['Direct pub/sub', 'Polling'], reasoning: 'Decouples ingestion from delivery, enables replay and multiple consumers', risks: 'Added latency (10-50ms) vs direct broadcast' },
      ],
      techStack: { frontend: 'React Native + React Web', backend: 'Node.js + Socket.IO', databases: 'Redis, PostgreSQL', infrastructure: 'AWS ECS, MSK (Kafka), ElastiCache', monitoring: 'Grafana latency dashboards + PagerDuty', reasoning: 'Node.js event loop ideal for I/O-heavy broadcasting, Kafka for reliable event processing' },
    },
  },
  {
    name: 'Multiplayer Game Server',
    description: 'Real-time multiplayer game backend with matchmaking, game state synchronization, leaderboards, and anti-cheat.',
    category: 'Real-Time',
    difficulty: 'advanced',
    tags: ['gaming', 'matchmaking', 'game-state', 'anti-cheat'],
    designJson: {
      summary: 'A multiplayer game backend with ELO-based matchmaking, authoritative game state on the server, tick-based synchronization, and client-side prediction with server reconciliation.',
      components: [
        { name: 'Game Server', type: 'service', description: 'Authoritative game state and tick processing', technology: 'Go', responsibilities: ['Physics simulation', 'Input processing', 'State broadcast'], communicatesWith: ['Redis', 'Clients via UDP/WebSocket'] },
        { name: 'Matchmaking Service', type: 'service', description: 'Finds balanced matches for players', technology: 'Node.js', responsibilities: ['ELO matching', 'Queue management', 'Server allocation'], communicatesWith: ['Redis', 'Game Server'] },
        { name: 'Profile Service', type: 'service', description: 'Player profiles and progression', technology: 'Node.js + Express', responsibilities: ['Stats tracking', 'Leaderboards', 'Achievements'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Anti-Cheat', type: 'service', description: 'Server-side cheat detection', technology: 'Go', responsibilities: ['Movement validation', 'Speed checks', 'Pattern detection'], communicatesWith: ['Game Server', 'Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Players["Players"] --> MM["Matchmaking"]\n  MM --> GS["Game Server"]\n  Players --> GS\n  GS --> Redis["Redis"]\n  GS --> AC["Anti-Cheat"]\n  GS --> Profile["Profile Service"]\n  Profile --> PG["PostgreSQL"]\n  Profile --> LB["Leaderboard (Redis)"]',
        sequence: 'sequenceDiagram\n  participant Player\n  participant Match\n  participant Server\n  Player->>Match: Find game\n  Match->>Match: ELO matching\n  Match-->>Player: Game found\n  Player->>Server: Connect\n  Server->>Server: Game loop (60 tick/s)\n  Server->>Player: State update\n  Player->>Server: Input',
        dataFlow: 'graph LR\n  Input["Player Input"] --> Server["Game Server"]\n  Server --> Physics["Physics Tick"]\n  Physics --> State["State Snapshot"]\n  State --> Broadcast["All Players"]\n  State --> AntiCheat["Cheat Detection"]',
      },
      databaseDesign: {
        recommendation: 'Redis for real-time game state and matchmaking queues, PostgreSQL for persistent player data.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Game state, matchmaking queues, leaderboards, session data', schema: 'Hashes for game state, sorted sets for leaderboards and matchmaking', scalingStrategy: 'Redis Cluster sharded by game instance' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Player profiles, match history, stats', schema: 'players, matches, match_players, stats, achievements', scalingStrategy: 'Read replicas for leaderboard queries' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/matchmaking/join', method: 'POST', description: 'Join matchmaking queue', service: 'Matchmaking Service', requestBody: '{ gameMode, region }', responseBody: '{ queueId, estimatedWait }' },
        { endpoint: 'GET /api/v1/leaderboard', method: 'GET', description: 'Get global leaderboard', service: 'Profile Service', requestBody: 'Query: mode, page', responseBody: '{ players[], userRank }' },
      ],
      scalingNotes: { strategy: 'Dedicated game server instances per match, horizontally scaled matchmaking', bottlenecks: ['Game server tick rate under high player count', 'Matchmaking queue processing at peak'], caching: 'Player ELO cached in Redis, leaderboard sorted sets', loadBalancing: 'Direct connection to assigned game server', estimatedCapacity: '100 concurrent game instances per server, 60 tick/sec' },
      tradeoffs: [
        { decision: 'Authoritative server over peer-to-peer', alternatives: ['P2P with host migration', 'Relay server'], reasoning: 'Prevents cheating, consistent game state, fair for all players', risks: 'Higher server cost, added input latency' },
      ],
      techStack: { frontend: 'Unity / Unreal Engine', backend: 'Go (game server), Node.js (matchmaking, profiles)', databases: 'Redis, PostgreSQL', infrastructure: 'Bare metal or GPU instances for game servers, AWS for services', monitoring: 'Prometheus + Grafana tick rate monitoring', reasoning: 'Go for efficient concurrent connections and low-latency game loops' },
    },
  },
  {
    name: 'Live Auction Platform',
    description: 'Real-time bidding platform with countdown timers, bid validation, anti-sniping protection, and payment escrow.',
    category: 'Real-Time',
    difficulty: 'intermediate',
    tags: ['auction', 'bidding', 'real-time', 'escrow'],
    designJson: {
      summary: 'A live auction platform where users place bids in real-time. Uses WebSocket for instant bid updates, Redis for atomic bid validation, and anti-sniping rules that extend auctions when last-second bids are placed.',
      components: [
        { name: 'Auction API', type: 'service', description: 'Manages auctions and items', technology: 'Node.js + Express', responsibilities: ['Auction CRUD', 'Item listing', 'Seller management'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Bid Engine', type: 'service', description: 'Processes and validates bids in real-time', technology: 'Node.js', responsibilities: ['Bid validation', 'Anti-sniping', 'Winner determination'], communicatesWith: ['Redis', 'PostgreSQL', 'WebSocket'] },
        { name: 'WebSocket Server', type: 'gateway', description: 'Broadcasts bid updates to watchers', technology: 'Node.js + Socket.IO', responsibilities: ['Bid streaming', 'Timer sync', 'Participant count'], communicatesWith: ['Redis Pub/Sub'] },
        { name: 'Payment Escrow', type: 'service', description: 'Holds and releases payments', technology: 'Node.js', responsibilities: ['Deposit holding', 'Winner charge', 'Loser refund'], communicatesWith: ['Stripe', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Bidders["Bidders"] --> WS["WebSocket Server"]\n  Bidders --> API["Auction API"]\n  API --> PG["PostgreSQL"]\n  API --> Bid["Bid Engine"]\n  Bid --> Redis["Redis"]\n  Redis --> WS\n  Bid --> Escrow["Payment Escrow"]\n  Escrow --> Stripe["Stripe"]',
        sequence: 'sequenceDiagram\n  participant Bidder\n  participant Bid\n  participant Redis\n  participant WS\n  participant Others\n  Bidder->>Bid: Place bid $150\n  Bid->>Redis: Check current high bid\n  Redis-->>Bid: Current: $140\n  Bid->>Redis: Set new high: $150\n  Bid->>WS: Broadcast new bid\n  WS->>Others: New high bid: $150',
        dataFlow: 'graph LR\n  Bid["New Bid"] --> Validate["Validation"]\n  Validate --> Redis["Redis State"]\n  Redis --> Broadcast["WebSocket Broadcast"]\n  Timer["Auction End"] --> Winner["Winner Detection"]\n  Winner --> Escrow["Payment Escrow"]',
      },
      databaseDesign: {
        recommendation: 'Redis for live auction state and atomic bid operations, PostgreSQL for auction history.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Current high bids, auction timers, bid history buffer', schema: 'Hash per auction, sorted sets for bid history', scalingStrategy: 'Redis Sentinel' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Auctions, items, users, completed bid history', schema: 'auctions, items, bids, users, payments', scalingStrategy: 'Read replicas' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/auctions/:id/bid', method: 'POST', description: 'Place a bid', service: 'Bid Engine', requestBody: '{ amount }', responseBody: '{ accepted, currentHigh, timeRemaining }' },
        { endpoint: 'WS /auction/:id', method: 'WS', description: 'Watch auction live', service: 'WebSocket Server', requestBody: 'Auth token', responseBody: 'Stream of bids and timer updates' },
        { endpoint: 'GET /api/v1/auctions', method: 'GET', description: 'Browse auctions', service: 'Auction API', requestBody: 'Query: category, status, sort', responseBody: '{ auctions[], total }' },
      ],
      scalingNotes: { strategy: 'Redis atomic operations for bid consistency, WebSocket fan-out for live updates', bottlenecks: ['Bid processing during auction final seconds', 'Anti-sniping timer extensions under load'], caching: 'Active auction state in Redis, catalog in PostgreSQL with Redis cache', loadBalancing: 'Sticky sessions for WebSocket', estimatedCapacity: '10K concurrent auctions, 1K bids/sec peak' },
      tradeoffs: [
        { decision: 'Anti-sniping extension over hard close', alternatives: ['Hard close time', 'Soft close with proxy bidding'], reasoning: 'Fairer for all bidders, prevents last-second sniping strategies', risks: 'Auctions can extend indefinitely in theory' },
      ],
      techStack: { frontend: 'React + WebSocket client', backend: 'Node.js + Socket.IO', databases: 'Redis, PostgreSQL', infrastructure: 'AWS ECS, ElastiCache', monitoring: 'Custom bid latency dashboards', reasoning: 'Node.js event loop handles concurrent WebSocket connections efficiently, Redis for atomic bid operations' },
    },
  },

  // ─── Social (need 4 more) ─────────────────────────────────────
  {
    name: 'Activity Feed System',
    description: 'Twitter/Instagram-style activity feed with fan-out-on-write, timeline generation, and infinite scroll pagination.',
    category: 'Social',
    difficulty: 'advanced',
    tags: ['feed', 'fan-out', 'timeline', 'social-graph'],
    designJson: {
      summary: 'A fan-out-on-write feed system where new posts are pushed to all follower timelines. Uses a hybrid approach: fan-out for normal users, pull-based for celebrity accounts with millions of followers.',
      components: [
        { name: 'Post Service', type: 'service', description: 'Creates and stores posts', technology: 'Node.js + Express', responsibilities: ['Post CRUD', 'Media attachments', 'Hashtag extraction'], communicatesWith: ['PostgreSQL', 'S3', 'Kafka'] },
        { name: 'Fan-out Service', type: 'service', description: 'Distributes posts to follower timelines', technology: 'Go', responsibilities: ['Fan-out-on-write', 'Celebrity detection', 'Timeline insertion'], communicatesWith: ['Kafka', 'Redis', 'Social Graph'] },
        { name: 'Timeline Service', type: 'service', description: 'Serves user timelines', technology: 'Node.js + Express', responsibilities: ['Timeline assembly', 'Celebrity merge', 'Cursor pagination'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Social Graph', type: 'service', description: 'Manages follow relationships', technology: 'Node.js', responsibilities: ['Follow/unfollow', 'Follower lists', 'Mutual detection'], communicatesWith: ['PostgreSQL', 'Redis'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  User["User"] --> Post["Post Service"]\n  Post --> PG["PostgreSQL"]\n  Post --> Kafka["Kafka"]\n  Kafka --> Fanout["Fan-out Service"]\n  Fanout --> Redis["Redis Timelines"]\n  Fanout --> Graph["Social Graph"]\n  User --> Timeline["Timeline Service"]\n  Timeline --> Redis',
        sequence: 'sequenceDiagram\n  participant Author\n  participant Post\n  participant Fanout\n  participant Redis\n  participant Follower\n  Author->>Post: Create post\n  Post->>Kafka: Publish post event\n  Kafka->>Fanout: Fan-out to followers\n  Fanout->>Redis: Insert into 1000 timelines\n  Follower->>Redis: Get my timeline\n  Redis-->>Follower: Latest posts',
        dataFlow: 'graph LR\n  Post["New Post"] --> Kafka["Kafka"]\n  Kafka --> Fanout["Fan-out"]\n  Fanout --> Timelines["Redis Timelines"]\n  Celebrity["Celebrity Post"] --> Pull["Pull at Read Time"]\n  Pull --> Merge["Merge with Timeline"]',
      },
      databaseDesign: {
        recommendation: 'Redis for timelines (sorted sets), PostgreSQL for posts and social graph.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'User timelines, notification feeds, follower caches', schema: 'Sorted sets per user timeline, capped at 1000 posts', scalingStrategy: 'Redis Cluster sharded by user ID' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Posts, users, follows, likes, comments', schema: 'posts, users, follows, likes, comments, hashtags', scalingStrategy: 'Read replicas, partitioned follows table' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/timeline', method: 'GET', description: 'Get user home timeline', service: 'Timeline Service', requestBody: 'Query: cursor, limit', responseBody: '{ posts[], nextCursor }' },
        { endpoint: 'POST /api/v1/posts', method: 'POST', description: 'Create a post', service: 'Post Service', requestBody: '{ content, media? }', responseBody: '{ postId, createdAt }' },
        { endpoint: 'POST /api/v1/users/:id/follow', method: 'POST', description: 'Follow a user', service: 'Social Graph', requestBody: 'None', responseBody: '{ following: true }' },
      ],
      scalingNotes: { strategy: 'Hybrid fan-out: push for normal users (<10K followers), pull for celebrities', bottlenecks: ['Fan-out lag for popular users', 'Redis memory for millions of timelines'], caching: 'Timelines are the cache — Redis is the primary read store', loadBalancing: 'ALB with user-sharded Redis', estimatedCapacity: '100K posts/min fan-out, 1M timeline reads/min' },
      tradeoffs: [
        { decision: 'Hybrid fan-out over pure push or pull', alternatives: ['Fan-out-on-write only', 'Fan-out-on-read only'], reasoning: 'Pure push breaks for celebrities (millions of writes), pure pull is too slow for normal users', risks: 'Complex merging logic for celebrity posts at read time' },
      ],
      techStack: { frontend: 'React Native + React Web', backend: 'Node.js (API), Go (fan-out worker)', databases: 'Redis, PostgreSQL', infrastructure: 'AWS ECS, MSK (Kafka), ElastiCache', monitoring: 'Fan-out latency dashboards, Redis memory alerts', reasoning: 'Go for high-throughput fan-out worker, Node.js for API serving' },
    },
  },
  {
    name: 'Community Forum Platform',
    description: 'Reddit-like forum with threaded discussions, voting, moderation tools, user reputation, and content discovery.',
    category: 'Social',
    difficulty: 'intermediate',
    tags: ['forum', 'voting', 'moderation', 'threads'],
    designJson: {
      summary: 'A community forum with threaded discussions, upvote/downvote ranking, user reputation scoring, and AI-assisted content moderation. Uses hot ranking algorithm for content discovery.',
      components: [
        { name: 'Forum API', type: 'service', description: 'Core forum functionality', technology: 'Node.js + Express', responsibilities: ['Post CRUD', 'Comment threads', 'Voting', 'Search'], communicatesWith: ['PostgreSQL', 'Elasticsearch', 'Redis'] },
        { name: 'Ranking Engine', type: 'service', description: 'Calculates hot/top rankings', technology: 'Node.js', responsibilities: ['Hot score calculation', 'Trending detection', 'Personalized feed'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Moderation Service', type: 'service', description: 'Content moderation and user management', technology: 'Python', responsibilities: ['Toxicity detection', 'Spam filtering', 'Report handling'], communicatesWith: ['SQS', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Users["Users"] --> API["Forum API"]\n  API --> PG["PostgreSQL"]\n  API --> ES["Elasticsearch"]\n  API --> Redis["Redis"]\n  API --> SQS["SQS"]\n  SQS --> Mod["Moderation Service"]\n  Redis --> Ranking["Ranking Engine"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant API\n  participant DB\n  participant Ranking\n  User->>API: Create post\n  API->>DB: Store post\n  API->>Ranking: Calculate initial score\n  User->>API: Upvote post\n  API->>DB: Record vote\n  API->>Ranking: Recalculate score\n  Ranking->>Redis: Update hot ranking',
        dataFlow: 'graph LR\n  Posts["New Posts"] --> Score["Hot Score"]\n  Votes["Votes"] --> Score\n  Score --> Rankings["Redis Rankings"]\n  Posts --> Mod["Moderation Queue"]\n  Mod --> Approved["Approved/Removed"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for posts and comments with materialized views for rankings, Elasticsearch for search.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Posts, comments, votes, users, communities', schema: 'communities, posts, comments, votes, users, reports', scalingStrategy: 'Read replicas, partitioned by community' },
          { name: 'Redis', type: 'Redis', purpose: 'Hot rankings, user sessions, rate limiting', schema: 'Sorted sets for rankings per community', scalingStrategy: 'Redis Sentinel' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/communities/:slug/posts', method: 'GET', description: 'Get posts for a community', service: 'Forum API', requestBody: 'Query: sort (hot|top|new), page', responseBody: '{ posts[], total }' },
        { endpoint: 'POST /api/v1/posts', method: 'POST', description: 'Create a post', service: 'Forum API', requestBody: '{ communityId, title, body, type }', responseBody: '{ postId }' },
        { endpoint: 'POST /api/v1/posts/:id/vote', method: 'POST', description: 'Vote on a post', service: 'Forum API', requestBody: '{ direction: 1|-1|0 }', responseBody: '{ score, userVote }' },
      ],
      scalingNotes: { strategy: 'Pre-computed rankings in Redis, read replicas for comment threads', bottlenecks: ['Deep comment thread rendering', 'Hot score recalculation frequency'], caching: 'Hot posts cached in Redis, user profiles cached', loadBalancing: 'ALB', estimatedCapacity: '1M posts/day, 10M votes/day' },
      tradeoffs: [
        { decision: 'Server-computed hot ranking over client-side sorting', alternatives: ['Client-side ranking', 'Simple chronological'], reasoning: 'Consistent ranking across all users, enables trending detection', risks: 'Score recalculation lag — new posts may not appear instantly in hot' },
      ],
      techStack: { frontend: 'Next.js with SSR', backend: 'Node.js + Express, Python for moderation', databases: 'PostgreSQL, Redis, Elasticsearch', infrastructure: 'AWS ECS, ElastiCache, OpenSearch', monitoring: 'CloudWatch + content moderation dashboards', reasoning: 'Next.js SSR for SEO, Elasticsearch for full-text search, Python for NLP moderation' },
    },
  },

  // ─── SaaS (need 2 more to reach 5) ────────────────────────────
  {
    name: 'Project Management Tool',
    description: 'Jira-like project management with boards, sprints, epics, time tracking, and team workload visualization.',
    category: 'SaaS',
    difficulty: 'intermediate',
    tags: ['kanban', 'sprints', 'boards', 'collaboration'],
    designJson: {
      summary: 'A project management tool with Kanban boards, sprint planning, epic tracking, and real-time collaboration. Uses WebSocket for live board updates and a flexible permission system.',
      components: [
        { name: 'Project API', type: 'service', description: 'Core project management', technology: 'Node.js + Express', responsibilities: ['Project CRUD', 'Issue management', 'Sprint planning'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Board Service', type: 'service', description: 'Real-time board state management', technology: 'Node.js + Socket.IO', responsibilities: ['Drag-and-drop sync', 'Column management', 'WIP limits'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Search Service', type: 'search', description: 'Full-text issue search', technology: 'Elasticsearch', responsibilities: ['Issue indexing', 'Advanced queries', 'Saved filters'], communicatesWith: ['Project API'] },
        { name: 'Notification Service', type: 'service', description: 'Activity notifications', technology: 'Node.js', responsibilities: ['Mention alerts', 'Status changes', 'Due date reminders'], communicatesWith: ['SQS', 'Email', 'Slack API'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Web["Web App"] --> API["Project API"]\n  Web --> Board["Board Service (WS)"]\n  API --> PG["PostgreSQL"]\n  API --> Redis["Redis"]\n  Board --> Redis\n  API --> ES["Elasticsearch"]\n  API --> SQS["SQS"]\n  SQS --> Notif["Notification Service"]',
        sequence: 'sequenceDiagram\n  participant User\n  participant Board\n  participant API\n  participant DB\n  User->>Board: Drag issue to "Done"\n  Board->>API: Update status\n  API->>DB: Save change\n  Board->>Board: Broadcast to team\n  API->>SQS: Trigger notification',
        dataFlow: 'graph LR\n  Changes["Issue Changes"] --> DB["PostgreSQL"]\n  Changes --> Search["Elasticsearch Index"]\n  Changes --> Notify["Notification Queue"]\n  Changes --> Board["Live Board Update"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for all project data, Elasticsearch for search, Redis for board state.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Projects, issues, sprints, users, permissions', schema: 'projects, issues, sprints, epics, comments, time_logs, labels', scalingStrategy: 'Read replicas' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/projects/:id/board', method: 'GET', description: 'Get board with columns and issues', service: 'Board Service', requestBody: 'Query: sprint?', responseBody: '{ columns: { name, issues[] }[] }' },
        { endpoint: 'PATCH /api/v1/issues/:id', method: 'PATCH', description: 'Update an issue', service: 'Project API', requestBody: '{ status?, assignee?, priority?, labels? }', responseBody: '{ issue }' },
        { endpoint: 'POST /api/v1/projects/:id/sprints', method: 'POST', description: 'Create a sprint', service: 'Project API', requestBody: '{ name, startDate, endDate, issueIds }', responseBody: '{ sprint }' },
      ],
      scalingNotes: { strategy: 'Standard web app with WebSocket for live boards', bottlenecks: ['Board rendering with 500+ issues', 'Search index sync delay'], caching: 'Board state in Redis, project metadata cached', loadBalancing: 'ALB with sticky sessions for WebSocket', estimatedCapacity: '10K concurrent board users' },
      tradeoffs: [
        { decision: 'WebSocket for live board updates over polling', alternatives: ['Long polling', 'Server-Sent Events'], reasoning: 'Bidirectional — supports drag-and-drop sync and cursor presence', risks: 'More complex infrastructure, sticky session requirement' },
      ],
      techStack: { frontend: 'React + react-beautiful-dnd', backend: 'Node.js + Express + Socket.IO', databases: 'PostgreSQL, Redis, Elasticsearch', infrastructure: 'AWS ECS, ElastiCache, OpenSearch', monitoring: 'Datadog + Sentry', reasoning: 'Node.js for consistent stack, react-beautiful-dnd for smooth drag-and-drop' },
    },
  },
  {
    name: 'Customer Support Helpdesk',
    description: 'Zendesk-like helpdesk with ticket management, live chat, knowledge base, SLA tracking, and AI-powered auto-responses.',
    category: 'SaaS',
    difficulty: 'intermediate',
    tags: ['helpdesk', 'ticketing', 'live-chat', 'knowledge-base'],
    designJson: {
      summary: 'A customer support platform with multi-channel ticket intake (email, chat, API), SLA management, a searchable knowledge base, and AI-powered suggested responses for agents.',
      components: [
        { name: 'Ticket Service', type: 'service', description: 'Core ticket management', technology: 'Node.js + Express', responsibilities: ['Ticket CRUD', 'Assignment', 'SLA tracking', 'Tagging'], communicatesWith: ['PostgreSQL', 'Redis', 'Elasticsearch'] },
        { name: 'Live Chat Gateway', type: 'gateway', description: 'Real-time customer-agent chat', technology: 'Node.js + Socket.IO', responsibilities: ['Chat routing', 'Agent availability', 'Chat history'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Knowledge Base', type: 'service', description: 'Self-service help articles', technology: 'Node.js + Express', responsibilities: ['Article CRUD', 'Full-text search', 'View analytics'], communicatesWith: ['PostgreSQL', 'Elasticsearch'] },
        { name: 'AI Assistant', type: 'service', description: 'Suggests responses and articles to agents', technology: 'Python + FastAPI', responsibilities: ['Response suggestion', 'Article recommendation', 'Sentiment analysis'], communicatesWith: ['OpenAI API', 'Elasticsearch'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Customer["Customer"] --> Chat["Live Chat"]\n  Customer --> Email["Email Intake"]\n  Chat --> Ticket["Ticket Service"]\n  Email --> Ticket\n  Ticket --> PG["PostgreSQL"]\n  Ticket --> ES["Elasticsearch"]\n  Agent["Agent"] --> Ticket\n  Agent --> AI["AI Assistant"]\n  Customer --> KB["Knowledge Base"]\n  KB --> ES',
        sequence: 'sequenceDiagram\n  participant Customer\n  participant Chat\n  participant Ticket\n  participant AI\n  participant Agent\n  Customer->>Chat: Start chat\n  Chat->>Ticket: Create ticket\n  Ticket->>AI: Get suggested response\n  AI-->>Agent: Suggested reply\n  Agent->>Customer: Respond',
        dataFlow: 'graph LR\n  Channels["Email/Chat/API"] --> Ticket["Ticket Created"]\n  Ticket --> Assign["Auto-Assignment"]\n  Assign --> Agent["Agent Queue"]\n  Agent --> AI["AI Suggestions"]\n  Resolution["Resolution"] --> KB["Knowledge Base"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for tickets and chat history, Elasticsearch for knowledge base search.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Tickets, messages, agents, customers, SLAs', schema: 'tickets, messages, agents, customers, sla_policies, tags, articles', scalingStrategy: 'Read replicas for reporting' },
          { name: 'Elasticsearch', type: 'Elasticsearch', purpose: 'Article search, ticket full-text search', schema: 'articles index, tickets index', scalingStrategy: '3-node cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/tickets', method: 'POST', description: 'Create a support ticket', service: 'Ticket Service', requestBody: '{ subject, description, priority, channel }', responseBody: '{ ticketId, assignedTo, sla }' },
        { endpoint: 'GET /api/v1/kb/search', method: 'GET', description: 'Search knowledge base', service: 'Knowledge Base', requestBody: 'Query: q, category', responseBody: '{ articles[], total }' },
        { endpoint: 'WS /chat/:ticketId', method: 'WS', description: 'Live chat for a ticket', service: 'Live Chat Gateway', requestBody: 'Auth token', responseBody: 'Stream of messages' },
      ],
      scalingNotes: { strategy: 'Standard multi-service architecture with WebSocket for live chat', bottlenecks: ['AI response suggestion latency', 'Chat connection limits during peak support hours'], caching: 'KB articles cached in Redis, agent availability in Redis', loadBalancing: 'ALB with sticky sessions for chat', estimatedCapacity: '50K tickets/month, 500 concurrent chats' },
      tradeoffs: [
        { decision: 'AI-suggested responses over auto-response', alternatives: ['Fully automated chatbot', 'No AI assistance'], reasoning: 'Agent stays in control — AI assists but doesn\'t replace human judgment', risks: 'Suggestion quality depends on training data' },
      ],
      techStack: { frontend: 'React (agent dashboard) + embeddable chat widget', backend: 'Node.js + Express + Socket.IO, Python for AI', databases: 'PostgreSQL, Elasticsearch, Redis', infrastructure: 'AWS ECS, OpenSearch, ElastiCache', monitoring: 'Datadog + SLA breach alerts', reasoning: 'Node.js for consistent stack, Python for AI/NLP integration' },
    },
  },

  // ─── IoT (need 4 more) ────────────────────────────────────────
  {
    name: 'Smart Home Hub',
    description: 'Central smart home platform managing devices, automation rules, voice commands, and energy monitoring across multiple protocols.',
    category: 'IoT',
    difficulty: 'advanced',
    tags: ['smart-home', 'automation', 'mqtt', 'zigbee'],
    designJson: {
      summary: 'A smart home hub that aggregates devices across multiple protocols (Zigbee, Z-Wave, WiFi, Bluetooth), supports automation rules, and provides voice control integration.',
      components: [
        { name: 'Device Gateway', type: 'gateway', description: 'Protocol translation layer', technology: 'Go', responsibilities: ['MQTT broker', 'Zigbee bridge', 'Device discovery'], communicatesWith: ['MQTT', 'Redis', 'Device Registry'] },
        { name: 'Device Registry', type: 'service', description: 'Manages device state and metadata', technology: 'Node.js + Express', responsibilities: ['Device CRUD', 'State management', 'Grouping'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Automation Engine', type: 'service', description: 'Executes automation rules', technology: 'Node.js', responsibilities: ['Rule evaluation', 'Scene execution', 'Schedule triggers'], communicatesWith: ['Redis', 'Device Gateway'] },
        { name: 'Voice Adapter', type: 'service', description: 'Integrates with Alexa/Google Home', technology: 'Node.js', responsibilities: ['Alexa skills', 'Google Actions', 'Command parsing'], communicatesWith: ['Device Registry', 'Automation Engine'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Devices["IoT Devices"] --> GW["Device Gateway"]\n  GW --> MQTT["MQTT Broker"]\n  GW --> Registry["Device Registry"]\n  Registry --> PG["PostgreSQL"]\n  Registry --> Redis["Redis State"]\n  MQTT --> Auto["Automation Engine"]\n  Voice["Alexa/Google"] --> Adapter["Voice Adapter"]\n  Adapter --> Registry',
        sequence: 'sequenceDiagram\n  participant Sensor\n  participant Gateway\n  participant Auto\n  participant Light\n  Sensor->>Gateway: Motion detected\n  Gateway->>Auto: Trigger event\n  Auto->>Auto: Evaluate rules\n  Auto->>Gateway: Turn on light\n  Gateway->>Light: ON command',
        dataFlow: 'graph LR\n  Devices["Devices"] --> MQTT["MQTT"]\n  MQTT --> State["Redis State"]\n  MQTT --> Rules["Automation Rules"]\n  Rules --> Commands["Device Commands"]\n  State --> Dashboard["User Dashboard"]',
      },
      databaseDesign: {
        recommendation: 'Redis for real-time device state, PostgreSQL for device metadata and automation rules, InfluxDB for sensor history.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Current device states, pub/sub for state changes', schema: 'Hash per device with current state', scalingStrategy: 'Single instance (home-scale)' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Devices, rooms, automations, users', schema: 'devices, rooms, automations, rules, scenes, users', scalingStrategy: 'Single instance' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/devices', method: 'GET', description: 'List all devices with current state', service: 'Device Registry', requestBody: 'Query: room?, type?', responseBody: '{ devices[] }' },
        { endpoint: 'POST /api/v1/devices/:id/command', method: 'POST', description: 'Send command to device', service: 'Device Gateway', requestBody: '{ action: "on"|"off"|"set", value? }', responseBody: '{ success, newState }' },
        { endpoint: 'POST /api/v1/automations', method: 'POST', description: 'Create automation rule', service: 'Automation Engine', requestBody: '{ trigger, conditions, actions }', responseBody: '{ automationId }' },
      ],
      scalingNotes: { strategy: 'Single hub instance — designed for home-scale (100-500 devices)', bottlenecks: ['MQTT message throughput with many sensors', 'Zigbee mesh limitations'], caching: 'All device state in Redis for instant dashboard rendering', loadBalancing: 'N/A — single hub', estimatedCapacity: '500 devices, 10K MQTT messages/min' },
      tradeoffs: [
        { decision: 'Local processing over cloud-dependent', alternatives: ['Cloud-only processing', 'Hybrid'], reasoning: 'Works without internet, lower latency for automations, privacy', risks: 'No remote access without port forwarding or tunnel' },
      ],
      techStack: { frontend: 'React Progressive Web App', backend: 'Go (gateway), Node.js (services)', databases: 'PostgreSQL, Redis, InfluxDB', infrastructure: 'Raspberry Pi or local server', monitoring: 'Local Grafana dashboards', reasoning: 'Go for low-level protocol handling, Node.js for API and automation logic' },
    },
  },
  {
    name: 'Fleet Management System',
    description: 'Vehicle fleet tracking with real-time GPS, route optimization, driver behavior analytics, and maintenance scheduling.',
    category: 'IoT',
    difficulty: 'advanced',
    tags: ['fleet', 'gps', 'tracking', 'telematics'],
    designJson: {
      summary: 'A fleet management platform that ingests real-time GPS and telematics data from vehicles, provides live tracking dashboards, optimizes routes, and monitors driver behavior.',
      components: [
        { name: 'Telemetry Ingestion', type: 'service', description: 'Receives data from vehicle OBD devices', technology: 'Go', responsibilities: ['TCP/UDP listener', 'Protocol parsing', 'Data normalization'], communicatesWith: ['Kafka', 'Redis'] },
        { name: 'Tracking Service', type: 'service', description: 'Real-time vehicle positions', technology: 'Node.js + Express', responsibilities: ['Live positions', 'Geofence alerts', 'Trip history'], communicatesWith: ['Redis', 'TimescaleDB'] },
        { name: 'Route Optimizer', type: 'service', description: 'Optimizes multi-stop routes', technology: 'Python', responsibilities: ['Route calculation', 'Traffic integration', 'ETA estimation'], communicatesWith: ['Google Maps API', 'PostgreSQL'] },
        { name: 'Analytics Service', type: 'service', description: 'Driver behavior and fleet analytics', technology: 'Python', responsibilities: ['Speed analysis', 'Fuel efficiency', 'Safety scoring'], communicatesWith: ['TimescaleDB', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Vehicles["Vehicle OBD Devices"] --> Ingest["Telemetry Ingestion"]\n  Ingest --> Kafka["Kafka"]\n  Kafka --> Track["Tracking Service"]\n  Track --> Redis["Redis (Live Positions)"]\n  Track --> TSDB["TimescaleDB"]\n  Kafka --> Analytics["Analytics Service"]\n  Dashboard["Web Dashboard"] --> Track\n  Dashboard --> Route["Route Optimizer"]',
        sequence: 'sequenceDiagram\n  participant Vehicle\n  participant Ingest\n  participant Track\n  participant Dashboard\n  Vehicle->>Ingest: GPS + OBD data\n  Ingest->>Track: Position update\n  Track->>Redis: Update live position\n  Track->>Dashboard: WebSocket push\n  Dashboard->>Dashboard: Update map marker',
        dataFlow: 'graph LR\n  OBD["Vehicle OBD"] --> Ingest["Telemetry"]\n  Ingest --> Stream["Kafka"]\n  Stream --> Live["Redis Live State"]\n  Stream --> History["TimescaleDB History"]\n  History --> Analytics["Analytics Engine"]',
      },
      databaseDesign: {
        recommendation: 'TimescaleDB for time-series telemetry data, Redis for live positions, PostgreSQL for fleet metadata.',
        databases: [
          { name: 'TimescaleDB', type: 'TimescaleDB', purpose: 'GPS positions, speed, fuel, engine data — time-series', schema: 'telemetry hypertable partitioned by time and vehicle_id', scalingStrategy: 'Continuous aggregates, retention policies' },
          { name: 'Redis', type: 'Redis', purpose: 'Live vehicle positions, geofence state', schema: 'Geospatial indexes for vehicle positions', scalingStrategy: 'Redis Sentinel' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/fleet/live', method: 'GET', description: 'Get all live vehicle positions', service: 'Tracking Service', requestBody: 'None', responseBody: '{ vehicles: { id, lat, lng, speed, heading }[] }' },
        { endpoint: 'GET /api/v1/vehicles/:id/trips', method: 'GET', description: 'Get vehicle trip history', service: 'Tracking Service', requestBody: 'Query: from, to', responseBody: '{ trips[] }' },
        { endpoint: 'POST /api/v1/routes/optimize', method: 'POST', description: 'Optimize a multi-stop route', service: 'Route Optimizer', requestBody: '{ stops: { lat, lng }[], vehicleId }', responseBody: '{ optimizedOrder, totalDistance, eta }' },
      ],
      scalingNotes: { strategy: 'Kafka for reliable telemetry ingestion, TimescaleDB for efficient time-series queries', bottlenecks: ['High-frequency GPS updates (every 5 seconds per vehicle)', 'Route optimization computation time'], caching: 'Live positions in Redis with geospatial indexes', loadBalancing: 'NLB for telemetry ingestion, ALB for API', estimatedCapacity: '10K vehicles reporting every 5 seconds' },
      tradeoffs: [
        { decision: 'TimescaleDB over plain PostgreSQL for telemetry', alternatives: ['InfluxDB', 'Plain PostgreSQL'], reasoning: 'SQL-compatible, hypertable partitioning, continuous aggregates for dashboards', risks: 'Additional operational complexity over plain PostgreSQL' },
      ],
      techStack: { frontend: 'React + Mapbox GL', backend: 'Go (ingestion), Node.js (API), Python (analytics/routing)', databases: 'TimescaleDB, Redis, PostgreSQL', infrastructure: 'AWS ECS, MSK (Kafka), ElastiCache', monitoring: 'Grafana + PagerDuty for vehicle alerts', reasoning: 'Go for high-throughput telemetry, Python for analytics/optimization, Mapbox for maps' },
    },
  },

  // ─── Media (need 4 more) ──────────────────────────────────────
  {
    name: 'Podcast Hosting Platform',
    description: 'Podcast hosting with RSS feed generation, audio transcoding, analytics, monetization, and distribution to Apple/Spotify.',
    category: 'Media',
    difficulty: 'intermediate',
    tags: ['podcast', 'audio', 'rss', 'streaming'],
    designJson: {
      summary: 'A podcast hosting platform that handles audio upload, transcoding to multiple formats, RSS feed generation for distribution, and detailed listener analytics.',
      components: [
        { name: 'Podcast API', type: 'service', description: 'Core podcast management', technology: 'Node.js + Express', responsibilities: ['Show/episode CRUD', 'RSS generation', 'Embed player'], communicatesWith: ['PostgreSQL', 'S3'] },
        { name: 'Transcoding Worker', type: 'service', description: 'Converts audio to multiple formats', technology: 'Node.js + FFmpeg', responsibilities: ['MP3/AAC encoding', 'Bitrate variants', 'Waveform generation'], communicatesWith: ['SQS', 'S3'] },
        { name: 'Analytics Service', type: 'service', description: 'Tracks downloads and listeners', technology: 'Node.js', responsibilities: ['Download counting', 'Geo analytics', 'Listener retention'], communicatesWith: ['ClickHouse', 'Redis'] },
        { name: 'CDN', type: 'cdn', description: 'Serves audio files globally', technology: 'CloudFront', responsibilities: ['Edge caching', 'Range requests', 'Signed URLs'], communicatesWith: ['S3'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Creator["Podcaster"] --> API["Podcast API"]\n  API --> PG["PostgreSQL"]\n  API --> S3["S3 (Audio)"]\n  API --> SQS["SQS"]\n  SQS --> Transcode["Transcoding Worker"]\n  Transcode --> S3\n  Listener["Listener"] --> CDN["CloudFront CDN"]\n  CDN --> S3\n  CDN --> Analytics["Analytics Service"]\n  Analytics --> CH["ClickHouse"]',
        sequence: 'sequenceDiagram\n  participant Creator\n  participant API\n  participant S3\n  participant Transcode\n  Creator->>API: Upload episode\n  API->>S3: Store original\n  API->>SQS: Queue transcoding\n  SQS->>Transcode: Process audio\n  Transcode->>S3: Store MP3 + AAC\n  Transcode-->>API: Transcoding complete\n  API->>API: Update RSS feed',
        dataFlow: 'graph LR\n  Upload["Audio Upload"] --> S3["S3 Storage"]\n  S3 --> Transcode["Transcoding"]\n  Transcode --> CDN["CDN Distribution"]\n  Downloads["Listener Downloads"] --> Analytics["ClickHouse Analytics"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for podcast metadata, S3 for audio files, ClickHouse for download analytics.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Shows, episodes, users, subscriptions', schema: 'shows, episodes, users, subscriptions, rss_feeds', scalingStrategy: 'Single instance with read replica' },
          { name: 'ClickHouse', type: 'ClickHouse', purpose: 'Download analytics — billions of download events', schema: 'downloads (episode_id, timestamp, country, client, duration)', scalingStrategy: 'MergeTree engine with monthly partitions' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/episodes', method: 'POST', description: 'Upload a new episode', service: 'Podcast API', requestBody: 'multipart: audio file, title, description, show_notes', responseBody: '{ episodeId, status: "transcoding" }' },
        { endpoint: 'GET /feed/:showSlug', method: 'GET', description: 'Get RSS feed for distribution', service: 'Podcast API', requestBody: 'None', responseBody: 'XML RSS 2.0 feed' },
        { endpoint: 'GET /api/v1/shows/:id/analytics', method: 'GET', description: 'Get show analytics', service: 'Analytics Service', requestBody: 'Query: period', responseBody: '{ downloads, listeners, topEpisodes, geoBreakdown }' },
      ],
      scalingNotes: { strategy: 'CDN-heavy — audio served from edge, API handles metadata only', bottlenecks: ['Transcoding queue during batch uploads', 'Analytics ingestion during popular episode launches'], caching: 'RSS feeds cached at CDN (5min TTL), audio files cached indefinitely', loadBalancing: 'ALB for API, CloudFront for audio', estimatedCapacity: '100K episodes hosted, 10M downloads/month' },
      tradeoffs: [
        { decision: 'Server-side transcoding over requiring specific upload format', alternatives: ['Require MP3 upload', 'Client-side transcoding'], reasoning: 'Better creator experience — upload any format, server handles the rest', risks: 'Transcoding costs and queue delays' },
      ],
      techStack: { frontend: 'Next.js (creator dashboard) + embeddable player widget', backend: 'Node.js + Express, FFmpeg for transcoding', databases: 'PostgreSQL, ClickHouse, S3', infrastructure: 'AWS ECS, CloudFront, S3, SQS', monitoring: 'CloudWatch + download rate dashboards', reasoning: 'Standard Node.js stack, FFmpeg for reliable audio transcoding, ClickHouse for analytics at scale' },
    },
  },

  // ─── Marketplace (need 4 more) ────────────────────────────────
  {
    name: 'Freelancer Marketplace',
    description: 'Upwork-like platform connecting freelancers with clients. Job posting, bidding, escrow payments, and review system.',
    category: 'Marketplace',
    difficulty: 'advanced',
    tags: ['freelance', 'bidding', 'escrow', 'marketplace'],
    designJson: {
      summary: 'A two-sided marketplace for freelancers and clients with job posting, proposal bidding, milestone-based escrow payments, and a reputation system.',
      components: [
        { name: 'Job Service', type: 'service', description: 'Job posting and search', technology: 'Node.js + Express', responsibilities: ['Job CRUD', 'Category management', 'Search/filter'], communicatesWith: ['PostgreSQL', 'Elasticsearch'] },
        { name: 'Proposal Service', type: 'service', description: 'Manages freelancer proposals and bidding', technology: 'Node.js + Express', responsibilities: ['Proposal submission', 'Bid management', 'Shortlisting'], communicatesWith: ['PostgreSQL', 'Notification Service'] },
        { name: 'Escrow Service', type: 'service', description: 'Milestone-based payment escrow', technology: 'Node.js', responsibilities: ['Fund holding', 'Milestone release', 'Dispute handling'], communicatesWith: ['Stripe Connect', 'PostgreSQL'] },
        { name: 'Review Service', type: 'service', description: 'Two-way review and reputation', technology: 'Node.js', responsibilities: ['Review submission', 'Rating calculation', 'Reputation scoring'], communicatesWith: ['PostgreSQL'] },
        { name: 'Messaging', type: 'service', description: 'Client-freelancer communication', technology: 'Node.js + Socket.IO', responsibilities: ['Direct messaging', 'File sharing', 'Message history'], communicatesWith: ['Redis', 'PostgreSQL'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Client["Client"] --> API["API Gateway"]\n  Freelancer["Freelancer"] --> API\n  API --> Jobs["Job Service"]\n  API --> Proposals["Proposal Service"]\n  API --> Escrow["Escrow Service"]\n  API --> Reviews["Review Service"]\n  API --> Chat["Messaging"]\n  Jobs --> PG["PostgreSQL"]\n  Jobs --> ES["Elasticsearch"]\n  Escrow --> Stripe["Stripe Connect"]\n  Chat --> Redis["Redis"]',
        sequence: 'sequenceDiagram\n  participant Client\n  participant Job\n  participant Freelancer\n  participant Escrow\n  Client->>Job: Post job\n  Freelancer->>Job: Submit proposal\n  Client->>Freelancer: Accept proposal\n  Client->>Escrow: Fund milestone\n  Freelancer->>Escrow: Submit work\n  Client->>Escrow: Approve & release',
        dataFlow: 'graph LR\n  Post["Job Posted"] --> Search["Elasticsearch"]\n  Search --> Match["Freelancer Match"]\n  Match --> Proposal["Proposals"]\n  Proposal --> Hire["Contract"]\n  Hire --> Escrow["Payment Escrow"]\n  Escrow --> Release["Payment Release"]',
      },
      databaseDesign: {
        recommendation: 'PostgreSQL for all transactional data, Elasticsearch for job search.',
        databases: [
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Jobs, proposals, contracts, payments, reviews, users', schema: 'jobs, proposals, contracts, milestones, payments, reviews, users, skills', scalingStrategy: 'Read replicas' },
          { name: 'Elasticsearch', type: 'Elasticsearch', purpose: 'Job search with skill matching and filters', schema: 'jobs index with skills, budget, category facets', scalingStrategy: '3-node cluster' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /api/v1/jobs', method: 'POST', description: 'Post a job', service: 'Job Service', requestBody: '{ title, description, skills, budget, type }', responseBody: '{ jobId }' },
        { endpoint: 'POST /api/v1/jobs/:id/proposals', method: 'POST', description: 'Submit a proposal', service: 'Proposal Service', requestBody: '{ coverLetter, bid, timeline }', responseBody: '{ proposalId }' },
        { endpoint: 'POST /api/v1/escrow/fund', method: 'POST', description: 'Fund a milestone', service: 'Escrow Service', requestBody: '{ contractId, milestoneId, amount }', responseBody: '{ escrowId, status }' },
      ],
      scalingNotes: { strategy: 'Standard web app with search optimization', bottlenecks: ['Elasticsearch indexing for new jobs', 'Escrow reconciliation during payouts'], caching: 'Job listings cached in Redis (1min TTL), user profiles cached', loadBalancing: 'ALB', estimatedCapacity: '100K active jobs, 500K users' },
      tradeoffs: [
        { decision: 'Stripe Connect for marketplace payments', alternatives: ['Custom payment split', 'PayPal'], reasoning: 'Handles KYC, tax forms, multi-party payouts out of the box', risks: 'Higher fees (2.9% + 30¢), Stripe dependency' },
      ],
      techStack: { frontend: 'Next.js', backend: 'Node.js + Express', databases: 'PostgreSQL, Elasticsearch, Redis', infrastructure: 'AWS ECS, OpenSearch', monitoring: 'Datadog + Sentry', reasoning: 'Standard Node.js stack, Stripe Connect for marketplace payments' },
    },
  },

  // ─── Infrastructure (need 4 more) ─────────────────────────────
  {
    name: 'API Gateway & Rate Limiter',
    description: 'Custom API gateway with request routing, rate limiting, API key management, usage analytics, and developer portal.',
    category: 'Infrastructure',
    difficulty: 'intermediate',
    tags: ['api-gateway', 'rate-limiting', 'api-keys', 'proxy'],
    designJson: {
      summary: 'A custom API gateway that handles authentication, rate limiting, request routing, and usage tracking. Includes a developer portal for API key management.',
      components: [
        { name: 'Gateway Proxy', type: 'gateway', description: 'Reverse proxy for all API traffic', technology: 'Go', responsibilities: ['Request routing', 'Auth validation', 'Rate limiting', 'Request/response transformation'], communicatesWith: ['Redis', 'Upstream Services'] },
        { name: 'Admin API', type: 'service', description: 'Gateway configuration management', technology: 'Node.js + Express', responsibilities: ['Route management', 'API key CRUD', 'Rate limit configuration'], communicatesWith: ['PostgreSQL', 'Redis'] },
        { name: 'Analytics Collector', type: 'service', description: 'Collects API usage metrics', technology: 'Go', responsibilities: ['Request logging', 'Usage aggregation', 'Billing data'], communicatesWith: ['Kafka', 'ClickHouse'] },
        { name: 'Developer Portal', type: 'service', description: 'Self-service portal for API consumers', technology: 'Next.js', responsibilities: ['API documentation', 'Key management', 'Usage dashboard'], communicatesWith: ['Admin API'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  Clients["API Clients"] --> GW["Gateway Proxy"]\n  GW --> Redis["Redis (Rate Limits)"]\n  GW --> Upstream["Upstream Services"]\n  GW --> Kafka["Kafka"]\n  Kafka --> Analytics["Analytics Collector"]\n  Analytics --> CH["ClickHouse"]\n  Admin["Admin API"] --> PG["PostgreSQL"]\n  Admin --> Redis\n  Portal["Dev Portal"] --> Admin',
        sequence: 'sequenceDiagram\n  participant Client\n  participant Gateway\n  participant Redis\n  participant Upstream\n  Client->>Gateway: GET /api/users (API key)\n  Gateway->>Redis: Check rate limit\n  Redis-->>Gateway: 42/100 remaining\n  Gateway->>Upstream: Forward request\n  Upstream-->>Gateway: Response\n  Gateway-->>Client: 200 OK\n  Gateway->>Kafka: Log request async',
        dataFlow: 'graph LR\n  Request["API Request"] --> Auth["Auth Check"]\n  Auth --> Rate["Rate Limit"]\n  Rate --> Route["Route to Upstream"]\n  Route --> Log["Kafka Log"]\n  Log --> Analytics["ClickHouse Analytics"]',
      },
      databaseDesign: {
        recommendation: 'Redis for rate limiting counters, PostgreSQL for configuration, ClickHouse for analytics.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'Rate limit counters, API key cache, route cache', schema: 'Sliding window counters per API key', scalingStrategy: 'Redis Cluster' },
          { name: 'PostgreSQL', type: 'PostgreSQL', purpose: 'Routes, API keys, consumers, rate limit policies', schema: 'routes, api_keys, consumers, policies', scalingStrategy: 'Single instance' },
        ],
      },
      apiContracts: [
        { endpoint: 'POST /admin/routes', method: 'POST', description: 'Create a route', service: 'Admin API', requestBody: '{ path, upstream, methods, rateLimit }', responseBody: '{ routeId }' },
        { endpoint: 'POST /admin/keys', method: 'POST', description: 'Generate API key', service: 'Admin API', requestBody: '{ name, consumerId, rateLimit }', responseBody: '{ apiKey, keyId }' },
        { endpoint: 'GET /admin/analytics', method: 'GET', description: 'Usage analytics', service: 'Analytics Collector', requestBody: 'Query: period, consumerId', responseBody: '{ totalRequests, byEndpoint, byStatus }' },
      ],
      scalingNotes: { strategy: 'Go gateway for maximum throughput, Redis sliding window for rate limiting', bottlenecks: ['Redis latency under high RPS', 'Analytics pipeline lag'], caching: 'Route config cached in gateway memory (refresh every 30s from Redis)', loadBalancing: 'NLB in front of gateway instances', estimatedCapacity: '100K RPS per gateway instance' },
      tradeoffs: [
        { decision: 'Custom gateway over Kong/AWS API Gateway', alternatives: ['Kong', 'AWS API Gateway', 'Envoy'], reasoning: 'Full control over routing logic, custom rate limiting algorithms, no per-request cost', risks: 'More maintenance, must handle edge cases (WebSocket, gRPC, streaming)' },
      ],
      techStack: { frontend: 'Next.js (developer portal)', backend: 'Go (proxy), Node.js (admin API)', databases: 'Redis, PostgreSQL, ClickHouse', infrastructure: 'Bare metal or EC2 for low latency', monitoring: 'Prometheus + Grafana with per-route latency dashboards', reasoning: 'Go for high-performance proxy, ClickHouse for high-cardinality analytics' },
    },
  },

  // ─── ML/AI (need 4 more) ──────────────────────────────────────
  {
    name: 'Recommendation Engine',
    description: 'Content recommendation system with collaborative filtering, content-based filtering, real-time personalization, and A/B testing.',
    category: 'ML/AI',
    difficulty: 'advanced',
    tags: ['recommendations', 'collaborative-filtering', 'personalization', 'ml'],
    designJson: {
      summary: 'A hybrid recommendation engine combining collaborative filtering (user behavior) and content-based filtering (item features). Serves real-time personalized recommendations with A/B testing for model comparison.',
      components: [
        { name: 'Recommendation API', type: 'service', description: 'Serves recommendations to clients', technology: 'Python + FastAPI', responsibilities: ['Real-time scoring', 'Candidate generation', 'Re-ranking'], communicatesWith: ['Feature Store', 'Model Server', 'Redis'] },
        { name: 'Model Training Pipeline', type: 'service', description: 'Trains recommendation models', technology: 'Python + Spark', responsibilities: ['Data processing', 'Model training', 'Model evaluation'], communicatesWith: ['S3', 'MLflow'] },
        { name: 'Feature Store', type: 'service', description: 'Serves pre-computed features', technology: 'Redis + PostgreSQL', responsibilities: ['User features', 'Item features', 'Interaction features'], communicatesWith: ['Redis', 'PostgreSQL'] },
        { name: 'Event Collector', type: 'service', description: 'Collects user interaction events', technology: 'Go', responsibilities: ['Click tracking', 'View tracking', 'Purchase events'], communicatesWith: ['Kafka', 'ClickHouse'] },
        { name: 'A/B Testing', type: 'service', description: 'Routes users to model variants', technology: 'Node.js', responsibilities: ['Experiment assignment', 'Metric collection', 'Statistical analysis'], communicatesWith: ['Redis', 'ClickHouse'] },
      ],
      diagrams: {
        architecture: 'graph TD\n  App["App"] --> API["Recommendation API"]\n  API --> Features["Feature Store"]\n  API --> Model["Model Server"]\n  API --> AB["A/B Testing"]\n  Features --> Redis["Redis"]\n  App --> Events["Event Collector"]\n  Events --> Kafka["Kafka"]\n  Kafka --> Training["Training Pipeline"]\n  Training --> S3["S3 (Models)"]\n  Training --> MLflow["MLflow"]',
        sequence: 'sequenceDiagram\n  participant App\n  participant API\n  participant AB\n  participant Features\n  participant Model\n  App->>API: Get recommendations\n  API->>AB: Get experiment variant\n  AB-->>API: Model B\n  API->>Features: Get user features\n  API->>Model: Score candidates\n  Model-->>API: Ranked items\n  API-->>App: Top 20 recommendations',
        dataFlow: 'graph LR\n  Interactions["User Interactions"] --> Kafka["Kafka"]\n  Kafka --> Features["Feature Computation"]\n  Kafka --> Training["Model Training"]\n  Training --> Deploy["Model Deployment"]\n  Deploy --> Serve["Real-time Serving"]',
      },
      databaseDesign: {
        recommendation: 'Redis for real-time feature serving, ClickHouse for interaction analytics, S3 for model artifacts.',
        databases: [
          { name: 'Redis', type: 'Redis', purpose: 'User feature vectors, item embeddings, cached recommendations', schema: 'Hash per user/item with feature vectors', scalingStrategy: 'Redis Cluster' },
          { name: 'ClickHouse', type: 'ClickHouse', purpose: 'Interaction events for training and analytics', schema: 'interactions (user_id, item_id, event_type, timestamp)', scalingStrategy: 'MergeTree with daily partitions' },
        ],
      },
      apiContracts: [
        { endpoint: 'GET /api/v1/recommendations', method: 'GET', description: 'Get personalized recommendations', service: 'Recommendation API', requestBody: 'Query: userId, context, limit', responseBody: '{ items: { id, score, reason }[], experimentId }' },
        { endpoint: 'POST /api/v1/events', method: 'POST', description: 'Track user interaction', service: 'Event Collector', requestBody: '{ userId, itemId, eventType, metadata }', responseBody: '{ ok: true }' },
      ],
      scalingNotes: { strategy: 'Pre-computed candidates with real-time re-ranking, A/B testing for model iteration', bottlenecks: ['Feature store latency for cold users', 'Model inference time for complex models'], caching: 'Top recommendations pre-cached per user segment, refreshed hourly', loadBalancing: 'ALB with model-version routing for A/B tests', estimatedCapacity: '50K recommendation requests/sec' },
      tradeoffs: [
        { decision: 'Hybrid filtering over pure collaborative', alternatives: ['Collaborative filtering only', 'Content-based only'], reasoning: 'Handles cold start (new users/items) better by combining both signals', risks: 'More complex feature engineering and model architecture' },
      ],
      techStack: { frontend: 'Integrated into host app', backend: 'Python + FastAPI, Go (events), Spark (training)', databases: 'Redis, ClickHouse, S3', infrastructure: 'AWS ECS, MSK (Kafka), EMR (Spark)', monitoring: 'MLflow + custom A/B dashboards + Grafana', reasoning: 'Python ML ecosystem, Go for high-throughput event collection, Spark for large-scale training' },
    },
  },
];
