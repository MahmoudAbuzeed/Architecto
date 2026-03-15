export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  keywords: string;
  date: string;
  readTime: string;
  category: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'system-design-interview-questions-2026',
    title: 'Top System Design Interview Questions in 2026',
    description: 'The most commonly asked system design interview questions at FAANG and top tech companies. Includes step-by-step approaches, key concepts, and how to prepare.',
    keywords: 'system design interview questions, system design interview, system design questions, FAANG interview, software engineer interview',
    date: '2026-03-15',
    readTime: '12 min read',
    category: 'Interview Prep',
    content: `
## Why System Design Interviews Matter

System design interviews are now a **mandatory round** at almost every mid-to-senior engineering role. Companies like Google, Meta, Amazon, Netflix, and Uber use them to evaluate how you think about building large-scale systems.

Unlike coding interviews where there's a "right answer," system design is about **demonstrating your thought process** — how you break down ambiguous problems, make tradeoffs, and communicate technical decisions.

## The Top 15 System Design Questions

### 1. Design a URL Shortener (like Bit.ly)

**Why it's asked:** Tests your understanding of hashing, databases, read-heavy vs write-heavy systems, and caching.

**Key concepts to cover:**
- Hash function selection (MD5, Base62 encoding)
- Database choice: SQL vs NoSQL
- Read:write ratio (~100:1) → heavy caching with Redis
- Handling collisions
- Analytics and click tracking
- Expiration policies

**Architecture:**
\`\`\`
Client → Load Balancer → API Servers → Cache (Redis) → Database (PostgreSQL)
                                                      → Analytics Queue (Kafka)
\`\`\`

### 2. Design Twitter / X

**Key areas:** Feed generation, fanout-on-write vs fanout-on-read, real-time notifications, media storage.

**Tradeoffs to discuss:**
- Celebrity accounts (millions of followers) → fanout-on-read
- Regular users → fanout-on-write (pre-compute timelines)
- Hybrid approach for optimal performance

### 3. Design a Chat System (like WhatsApp)

**Key concepts:**
- WebSocket connections for real-time messaging
- Message queuing and delivery guarantees
- End-to-end encryption
- Online/offline status with heartbeats
- Group chat fan-out
- Media storage on S3/CDN

### 4. Design YouTube / Video Streaming

**Key areas:**
- Video upload pipeline (transcoding, different resolutions)
- CDN for global delivery
- Adaptive bitrate streaming (HLS/DASH)
- Recommendation engine
- View counting at scale (eventual consistency)

### 5. Design an E-Commerce Platform (like Amazon)

**Key concepts:**
- Product catalog service
- Shopping cart (session-based vs user-based)
- Order processing pipeline
- Payment integration
- Inventory management (race conditions)
- Search with Elasticsearch

### 6. Design a Rate Limiter

**Algorithms to know:**
- Token bucket
- Sliding window counter
- Fixed window counter
- Sliding window log

**Implementation considerations:**
- Distributed rate limiting with Redis
- Per-user vs per-IP vs per-API-key
- HTTP 429 responses with Retry-After headers

### 7. Design Google Drive / Dropbox

**Key concepts:**
- File chunking for large uploads
- Deduplication
- Sync conflict resolution
- Metadata service vs block storage
- Real-time sync with long polling or WebSockets

### 8. Design a Notification System

**Multi-channel delivery:** Push, SMS, Email, In-app

**Architecture pattern:**
\`\`\`
Event → Notification Service → Priority Queue → Channel Dispatchers → Delivery
                             → Rate Limiter
                             → User Preferences Check
\`\`\`

### 9. Design a Search Autocomplete

**Key concepts:**
- Trie data structure
- Pre-computed suggestions updated offline
- Ranking by frequency/trending
- Personalization layer
- CDN caching for popular prefixes

### 10. Design Instagram

**Focus areas:**
- Image upload and processing pipeline
- News feed generation
- Stories (24-hour TTL)
- Direct messaging
- Explore/discovery algorithm

### 11. Design a Parking Lot System

**Often asked for junior/mid-level roles.**

**Key OOP concepts:**
- Vehicle types (motorcycle, car, bus)
- Parking spot allocation strategies
- Real-time availability
- Payment processing
- Sensor integration

### 12. Design Uber / Ride Sharing

**Key concepts:**
- Geospatial indexing (QuadTree, Geohash)
- Real-time location tracking
- Matching algorithm (driver-rider)
- ETA calculation
- Surge pricing
- Trip state machine

### 13. Design a Web Crawler

**Key concepts:**
- BFS vs DFS crawling
- URL frontier management
- Politeness (robots.txt, rate limiting per domain)
- Deduplication (URL + content)
- Distributed crawling with coordination

### 14. Design a Key-Value Store

**Key concepts:**
- Consistent hashing for partitioning
- Replication strategies
- Conflict resolution (vector clocks, last-write-wins)
- Gossip protocol for failure detection
- Read/write quorum (R + W > N)

### 15. Design a Metrics/Monitoring System

**Key concepts:**
- Time-series database (InfluxDB, Prometheus)
- Push vs pull model
- Aggregation at different granularities
- Alerting rules engine
- Dashboard visualization

## How to Structure Your Answer

Follow this **framework for every question:**

1. **Clarify requirements** (2-3 minutes) — Ask about scale, users, features
2. **High-level design** (5 minutes) — Draw the main components
3. **Deep dive** (15-20 minutes) — Database schema, API design, key algorithms
4. **Tradeoffs & scaling** (5 minutes) — Bottlenecks, what breaks at 10x scale

## Practice With AI

The best way to prepare is to **practice under realistic conditions**. On [Architecto](https://www.archeticto.com), you can:

- **Generate full architectures** from a system description
- **Take AI mock interviews** with 30+ role tracks
- **Learn 121 system design topics** with an adaptive AI tutor

[Start practicing for free →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'how-to-prepare-for-system-design-interviews',
    title: 'How to Prepare for System Design Interviews in 2026',
    description: 'A complete guide to preparing for system design interviews. Learn the key concepts, study plan, common patterns, and practice strategies to ace your next interview.',
    keywords: 'system design interview prep, how to prepare for system design interview, system design study guide, system design preparation, software engineer interview prep',
    date: '2026-03-14',
    readTime: '10 min read',
    category: 'Interview Prep',
    content: `
## The Reality of System Design Interviews

Most engineers fail system design interviews not because they lack knowledge, but because they **don't practice structuring their answers**. You can know every concept but still stumble if you can't communicate a coherent design in 45 minutes.

This guide gives you a **practical study plan** that works whether you have 2 weeks or 2 months.

## Core Concepts You Must Know

Before diving into specific systems, master these fundamentals:

### Networking & Communication
- **HTTP/HTTPS, REST, GraphQL, gRPC** — when to use each
- **WebSockets** — real-time bidirectional communication
- **Long polling** — simpler alternative to WebSockets
- **CDN** — static content delivery at the edge

### Databases
- **SQL vs NoSQL** — ACID vs BASE, when to choose each
- **Indexing** — B-tree, hash indexes, composite indexes
- **Sharding** — horizontal partitioning strategies
- **Replication** — leader-follower, leader-leader, quorum

### Caching
- **Cache-aside, write-through, write-behind** patterns
- **Redis vs Memcached** — feature comparison
- **Cache invalidation** — the "two hard problems" in CS
- **CDN caching** — TTL, cache busting

### Scaling Patterns
- **Horizontal vs vertical scaling**
- **Load balancing** — round-robin, least connections, consistent hashing
- **Database scaling** — read replicas, sharding, partitioning
- **Microservices vs monolith** — when to split

### Messaging & Async
- **Message queues** — Kafka, RabbitMQ, SQS
- **Event-driven architecture** — pub/sub patterns
- **CQRS** — Command Query Responsibility Segregation
- **Saga pattern** — distributed transactions

## The 4-Week Study Plan

### Week 1: Foundations
- Read about CAP theorem, ACID, BASE
- Understand load balancers and reverse proxies
- Study caching strategies
- Practice: Design a URL shortener

### Week 2: Storage & Data
- Deep dive into SQL vs NoSQL tradeoffs
- Learn about sharding and consistent hashing
- Study message queues and event streaming
- Practice: Design a chat system

### Week 3: Complex Systems
- Learn about CDNs and global distribution
- Study rate limiting algorithms
- Understand consensus protocols (Raft, Paxos)
- Practice: Design Twitter, Design YouTube

### Week 4: Mock Interviews
- Do at least 5 timed practice sessions (45 min each)
- Practice explaining your design out loud
- Get feedback on communication clarity
- Practice: Random system design questions

## The Interview Framework

Use this structure for every question:

### Step 1: Requirements Gathering (3-5 min)
\`\`\`
"Before I start designing, I'd like to clarify a few things..."
- Who are the users? How many?
- What are the core features? (MVP vs nice-to-have)
- What's the expected scale? (QPS, storage, bandwidth)
- Any specific non-functional requirements? (latency, availability)
\`\`\`

### Step 2: High-Level Design (5-10 min)
- Draw the main components (clients, servers, databases, caches)
- Show data flow between components
- Identify the API endpoints

### Step 3: Deep Dive (15-20 min)
- Database schema design
- Key algorithm choices
- Data flow for critical operations
- Handle edge cases

### Step 4: Scaling & Tradeoffs (5-10 min)
- Identify bottlenecks
- Discuss what breaks at 10x, 100x scale
- Propose solutions (caching, sharding, CDN)
- Discuss tradeoffs you made and alternatives

## Common Mistakes to Avoid

1. **Jumping straight into the solution** — Always clarify requirements first
2. **Over-engineering** — Start simple, add complexity when needed
3. **Ignoring non-functional requirements** — Availability, latency, consistency
4. **Not discussing tradeoffs** — Every decision has pros and cons
5. **Monologuing** — Make it a conversation with the interviewer
6. **Forgetting about failure cases** — What happens when a service goes down?

## Practice Makes Perfect

Reading about system design isn't enough — you need to **practice designing systems under time pressure**.

[Architecto](https://www.archeticto.com) offers:
- **AI mock interviews** that simulate real system design rounds
- **30+ role tracks** (Backend, Frontend, DevOps, and more)
- **Instant AI feedback** on your architecture decisions
- **121 learning topics** to fill knowledge gaps

[Start your free practice session →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'microservices-vs-monolith',
    title: 'Microservices vs Monolith — When to Use What',
    description: 'A practical comparison of microservices and monolith architectures. Learn when each approach makes sense, migration strategies, and real-world tradeoffs.',
    keywords: 'microservices vs monolith, monolith vs microservices, microservices architecture, monolithic architecture, when to use microservices, software architecture patterns',
    date: '2026-03-13',
    readTime: '9 min read',
    category: 'Architecture',
    content: `
## The Great Debate

"Should we use microservices?" is one of the most debated questions in software engineering. The answer, as with most architecture decisions, is **it depends**.

This article cuts through the hype and gives you a practical framework for choosing between monolith and microservices.

## Monolith Architecture

A monolith is a single deployable unit where all components share the same codebase, database, and process.

### When Monolith Wins
- **Early-stage startups** — Speed of development matters most
- **Small teams** (< 10 engineers) — Less operational overhead
- **Simple domain** — Not many distinct bounded contexts
- **Tight deadlines** — Ship fast, refactor later
- **Prototyping** — Validate ideas before investing in infrastructure

### Monolith Advantages
- **Simple development** — One codebase, one IDE, one debug session
- **Easy testing** — Integration tests are straightforward
- **Simple deployment** — One artifact to deploy
- **No network latency** — Function calls, not HTTP requests
- **ACID transactions** — Database transactions work naturally
- **Easy refactoring** — IDE can rename across the whole codebase

### Monolith Challenges
- **Scaling** — Must scale the entire application
- **Deployment risk** — One bug can take down everything
- **Tech stack lock-in** — Hard to adopt new technologies
- **Team coupling** — Engineers step on each other's toes
- **Build times** — Get slower as codebase grows

## Microservices Architecture

Microservices split the application into small, independently deployable services, each owning its data and business logic.

### When Microservices Win
- **Large teams** (20+ engineers) — Teams can work independently
- **Different scaling needs** — Some services need 100x more resources
- **Polyglot requirements** — Different services need different tech stacks
- **High availability needs** — Failure isolation is critical
- **Frequent releases** — Independent deployment cycles

### Microservices Advantages
- **Independent deployment** — Ship one service without touching others
- **Technology flexibility** — Use the right tool for each job
- **Fault isolation** — One service failure doesn't crash everything
- **Independent scaling** — Scale only what needs scaling
- **Team autonomy** — Each team owns their service end-to-end

### Microservices Challenges
- **Distributed system complexity** — Network failures, eventual consistency
- **Operational overhead** — Need Kubernetes, service mesh, observability
- **Data consistency** — No cross-service transactions (need sagas)
- **Testing complexity** — Integration testing across services is hard
- **Debugging** — Distributed tracing (Jaeger, Zipkin) is essential
- **Latency** — Network calls instead of function calls

## The Decision Framework

| Factor | Choose Monolith | Choose Microservices |
|--------|----------------|---------------------|
| Team size | < 10 engineers | 20+ engineers |
| Product maturity | MVP / early stage | Proven product, scaling |
| Domain complexity | Simple, few modules | Complex, many bounded contexts |
| Scaling needs | Uniform | Services have very different loads |
| Release frequency | Weekly/monthly | Multiple deploys per day |
| Operational maturity | Limited DevOps | Strong DevOps/platform team |

## The Middle Ground: Modular Monolith

Before jumping to microservices, consider a **modular monolith** — a monolith with clear module boundaries that can be extracted into services later.

\`\`\`
Monolith (single deploy)
├── auth-module/        (clear API boundary)
├── orders-module/      (own database schema)
├── payments-module/    (could become a service)
└── notifications-module/
\`\`\`

**Benefits:**
- Simplicity of a monolith
- Clean boundaries like microservices
- Easy to extract modules into services when needed
- No distributed system complexity until you need it

## Migration Strategy: Monolith to Microservices

If you decide to migrate, use the **Strangler Fig Pattern:**

1. **Identify bounded contexts** — Find natural service boundaries
2. **Extract one service at a time** — Start with the least coupled module
3. **Use an API gateway** — Route traffic between monolith and new services
4. **Duplicate data initially** — Keep both running until the new service is proven
5. **Cut over gradually** — Shift traffic percentage slowly

## Try It Yourself

Want to explore different architecture patterns? [Architecto](https://www.archeticto.com) lets you describe any system and generates full architecture diagrams showing the tradeoffs.

[Design your architecture →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'database-sharding-explained',
    title: 'Database Sharding Explained Simply',
    description: 'Learn what database sharding is, when you need it, different sharding strategies, and how to implement it. A practical guide with real-world examples.',
    keywords: 'database sharding, horizontal partitioning, sharding strategies, database scaling, consistent hashing, shard key, distributed database',
    date: '2026-03-12',
    readTime: '8 min read',
    category: 'Databases',
    content: `
## What is Database Sharding?

Sharding is splitting your database into multiple smaller databases called **shards**, each holding a portion of the data. Instead of one database handling all 100 million users, you might have 10 shards with 10 million users each.

Think of it like a library. Instead of one massive building with all the books, you build 10 smaller libraries, each holding books from specific categories.

## When Do You Need Sharding?

**You probably don't need sharding if:**
- Your database is under 100GB
- You have fewer than 10,000 queries per second
- Read replicas solve your read scaling needs
- Your queries can be optimized with better indexes

**You likely need sharding when:**
- Single database can't handle the write volume
- Data size exceeds what one server can store
- Latency requirements demand data closer to users
- Regulatory requirements need data in specific regions

## Sharding Strategies

### 1. Range-Based Sharding

Split data by value ranges.

\`\`\`
Shard 1: Users A-G
Shard 2: Users H-N
Shard 3: Users O-U
Shard 4: Users V-Z
\`\`\`

**Pros:** Simple, range queries work within a shard
**Cons:** Uneven distribution (more users with names starting with S than X)

### 2. Hash-Based Sharding

Apply a hash function to the shard key.

\`\`\`
shard_id = hash(user_id) % number_of_shards
\`\`\`

**Pros:** Even distribution
**Cons:** Range queries need to hit all shards, adding new shards requires resharding

### 3. Consistent Hashing

Uses a hash ring to map data to shards. Adding/removing a shard only moves ~1/N of the data.

\`\`\`
Hash ring: 0 ─────────── 2^32
           │  Shard A  │  Shard B  │  Shard C  │
           └───────────┴───────────┴───────────┘
\`\`\`

**Pros:** Minimal data movement when scaling
**Cons:** More complex implementation, potential hotspots without virtual nodes

### 4. Geographic Sharding

Split by user location.

\`\`\`
Shard US: Users in North America  (us-east-1)
Shard EU: Users in Europe         (eu-west-1)
Shard AP: Users in Asia-Pacific   (ap-southeast-1)
\`\`\`

**Pros:** Low latency for users, regulatory compliance (GDPR)
**Cons:** Cross-region queries are expensive, uneven data distribution

## Choosing a Shard Key

The shard key is the most critical decision. A bad shard key creates **hotspots** — one shard getting all the traffic while others sit idle.

**Good shard key properties:**
- High cardinality (many unique values)
- Even distribution across shards
- Frequently used in queries (avoids cross-shard queries)
- Rarely changes

**Examples:**

| Use Case | Good Shard Key | Bad Shard Key |
|----------|---------------|---------------|
| Social media | user_id | country (uneven) |
| E-commerce | order_id | product_category |
| Chat | conversation_id | timestamp |
| Multi-tenant SaaS | tenant_id | user_role |

## Challenges of Sharding

### 1. Cross-Shard Queries
Queries that span multiple shards are slow and complex.

**Solution:** Denormalize data or use a query aggregation layer.

### 2. Joins Across Shards
SQL joins across different databases don't work.

**Solution:** Application-level joins or denormalization.

### 3. Rebalancing
When one shard gets too large, you need to split it.

**Solution:** Consistent hashing with virtual nodes.

### 4. Unique Constraints
Can't enforce uniqueness across shards with a simple database constraint.

**Solution:** Use globally unique IDs (UUID, Snowflake ID).

### 5. Transactions
ACID transactions don't span shards.

**Solution:** Two-phase commit (slow) or saga pattern (eventual consistency).

## Real-World Examples

- **Instagram** — Shards PostgreSQL by user_id
- **Discord** — Shards by guild_id (each server on its own shard)
- **Slack** — Shards by workspace_id
- **Vitess** — MySQL sharding middleware used by YouTube

## Learn More

Sharding is one of 121 system design topics you can learn interactively on [Architecto](https://www.archeticto.com). The AI tutor adapts to your level and tests your understanding with quizzes and coding challenges.

[Start learning for free →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'cap-theorem-explained',
    title: 'CAP Theorem Explained for Beginners',
    description: 'Understand the CAP theorem in simple terms. Learn what Consistency, Availability, and Partition Tolerance mean with real-world examples and how it affects your architecture decisions.',
    keywords: 'CAP theorem, CAP theorem explained, consistency availability partition tolerance, distributed systems, database consistency, eventual consistency, system design concepts',
    date: '2026-03-11',
    readTime: '7 min read',
    category: 'Distributed Systems',
    content: `
## What is the CAP Theorem?

The CAP theorem states that a distributed system can only guarantee **two out of three** properties at the same time:

- **C** — Consistency (every read gets the most recent write)
- **A** — Availability (every request gets a response)
- **P** — Partition Tolerance (system works despite network failures)

## The Three Properties Explained

### Consistency
Every node in the system returns the **same, most recent data**. If you write "John" to a database and immediately read it from any node, you always get "John."

**Real-world analogy:** A shared Google Doc — everyone sees the same version at all times.

### Availability
Every request receives a **response** (success or failure), even if some nodes are down. The system never hangs or refuses to answer.

**Real-world analogy:** A 24/7 store that's always open, even if some shelves are temporarily empty.

### Partition Tolerance
The system continues to work even when **network communication between nodes fails**. Messages between servers can be lost or delayed.

**Real-world analogy:** Two bank branches that keep working even when the phone line between them goes down.

## Why Can't You Have All Three?

Imagine two database nodes, A and B, with a network partition between them (they can't talk to each other):

**Scenario:** A user writes data to Node A. Another user reads from Node B.

- **Choose CP (Consistency + Partition Tolerance):** Node B refuses to respond until it can sync with Node A. You get consistency but lose availability.
- **Choose AP (Availability + Partition Tolerance):** Node B responds with potentially stale data. You get availability but lose consistency.
- **Choose CA (Consistency + Availability):** This only works if there are **no network partitions** — which is impossible in distributed systems. That's why CA systems are essentially single-node databases.

## Real-World Database Choices

### CP Systems (Consistency + Partition Tolerance)
Prioritize correct data over being always available.

| Database | Use Case |
|----------|----------|
| **PostgreSQL** (single node) | Financial transactions |
| **MongoDB** (with majority write concern) | Document storage |
| **HBase** | Big data, analytics |
| **Redis** (with Sentinel) | Caching with consistency |

**Best for:** Banking, inventory management, booking systems — where wrong data is worse than downtime.

### AP Systems (Availability + Partition Tolerance)
Prioritize being always available over having the latest data.

| Database | Use Case |
|----------|----------|
| **Cassandra** | High-write workloads |
| **DynamoDB** | Serverless applications |
| **CouchDB** | Offline-first apps |
| **Riak** | IoT, time-series |

**Best for:** Social media feeds, shopping carts, analytics — where slightly stale data is acceptable.

## Beyond CAP: The PACELC Theorem

CAP only describes behavior **during a partition**. PACELC extends it:

> If there's a **P**artition, choose **A**vailability or **C**onsistency. **E**lse (no partition), choose **L**atency or **C**onsistency.

This captures the reality that even without network issues, you still trade off between fast responses (latency) and consistent data.

**Examples:**
- **DynamoDB** — PA/EL (Available during partition, Low latency normally)
- **PostgreSQL** — PC/EC (Consistent always, even at cost of latency)
- **Cassandra** — PA/EL (Available and fast, eventually consistent)

## Consistency Spectrum

In practice, consistency isn't binary. There's a spectrum:

1. **Strong consistency** — All reads return the latest write (slowest)
2. **Sequential consistency** — Operations appear in order
3. **Causal consistency** — Causally related operations are ordered
4. **Eventual consistency** — All replicas converge eventually (fastest)
5. **Read-your-writes** — You see your own writes immediately

Most modern systems use **eventual consistency** with **read-your-writes** guarantees for a good user experience.

## How This Applies to System Design Interviews

When asked to design a system, always discuss:
1. **What consistency level does this feature need?**
2. **What's the availability requirement?**
3. **How do we handle network partitions?**

This shows the interviewer you understand real-world distributed system tradeoffs.

## Learn Distributed Systems Interactively

CAP theorem is just one of many distributed systems concepts on [Architecto](https://www.archeticto.com). Learn with an AI tutor that explains concepts at your level and tests understanding with real scenarios.

[Start learning for free →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'load-balancer-how-it-works',
    title: 'Load Balancer — How It Works and When You Need One',
    description: 'Everything you need to know about load balancers. Types, algorithms, health checks, and how to choose the right load balancing strategy for your system.',
    keywords: 'load balancer, load balancing, load balancer explained, round robin, least connections, nginx load balancer, application load balancer, reverse proxy',
    date: '2026-03-10',
    readTime: '7 min read',
    category: 'Infrastructure',
    content: `
## What is a Load Balancer?

A load balancer distributes incoming network traffic across multiple servers. Instead of one server handling all requests (and eventually crashing), the load balancer spreads the work evenly.

\`\`\`
                    ┌─── Server 1
Client → Load Balancer ─── Server 2
                    └─── Server 3
\`\`\`

## Why Do You Need One?

- **High availability** — If one server dies, traffic goes to healthy servers
- **Horizontal scaling** — Add more servers to handle more traffic
- **Better performance** — No single server gets overwhelmed
- **SSL termination** — Handle encryption at the load balancer, not every server
- **Zero-downtime deploys** — Roll updates one server at a time

## Types of Load Balancers

### Layer 4 (Transport Layer)
Routes based on IP address and TCP/UDP port. Fast but no content awareness.

**Use when:** Raw performance matters, TCP/UDP traffic, simple routing.

**Examples:** AWS NLB, HAProxy (TCP mode)

### Layer 7 (Application Layer)
Routes based on HTTP content — URL path, headers, cookies, request body.

**Use when:** You need content-based routing, SSL termination, WebSocket support.

**Examples:** AWS ALB, Nginx, HAProxy (HTTP mode), Envoy

## Load Balancing Algorithms

### 1. Round Robin
Sends requests to servers in order: 1, 2, 3, 1, 2, 3...

**Pros:** Simple, even distribution for similar requests
**Cons:** Doesn't account for server capacity or current load

### 2. Weighted Round Robin
Like round robin, but servers with more capacity get more requests.

\`\`\`
Server 1 (weight: 3) → gets 3 out of 6 requests
Server 2 (weight: 2) → gets 2 out of 6 requests
Server 3 (weight: 1) → gets 1 out of 6 requests
\`\`\`

### 3. Least Connections
Sends to the server with the fewest active connections.

**Best for:** Long-lived connections (WebSockets, file uploads).

### 4. IP Hash
Hashes the client IP to determine which server handles the request. Same client always goes to the same server.

**Best for:** Session-based applications without shared session storage.

### 5. Least Response Time
Routes to the server with the fastest response time + fewest connections.

**Best for:** When servers have different capabilities.

## Health Checks

Load balancers regularly ping servers to check if they're alive:

- **HTTP health check** — GET /health returns 200 OK
- **TCP health check** — Can establish a TCP connection
- **Custom checks** — Verify database connectivity, disk space, etc.

**Unhealthy servers are automatically removed** from the pool and re-added when they recover.

## Global Load Balancing (DNS-based)

For multi-region deployments, use DNS-based load balancing:

\`\`\`
User (US) → DNS → us-east-1 load balancer → US servers
User (EU) → DNS → eu-west-1 load balancer → EU servers
User (Asia) → DNS → ap-southeast-1 load balancer → Asia servers
\`\`\`

**Tools:** AWS Route 53, Cloudflare, Google Cloud DNS

## Common Setup: Nginx as Load Balancer

\`\`\`nginx
upstream backend {
    least_conn;
    server 10.0.1.1:3000 weight=3;
    server 10.0.1.2:3000 weight=2;
    server 10.0.1.3:3000 weight=1;
}

server {
    listen 80;
    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
\`\`\`

## Load Balancer in System Design Interviews

When designing any system, always include a load balancer. Key talking points:
- Which algorithm and why
- Health check strategy
- SSL termination
- Sticky sessions (if needed)
- Global vs regional load balancing

## Learn Infrastructure Patterns

Load balancing is one of the key infrastructure topics on [Architecto](https://www.archeticto.com). Generate full architecture diagrams and learn how components like load balancers, caches, and databases work together.

[Try it free →](https://www.archeticto.com/register)
`,
  },
  {
    slug: 'design-url-shortener-system-design',
    title: 'How to Design a URL Shortener — System Design Guide',
    description: 'Step-by-step guide to designing a URL shortener like Bit.ly. Covers requirements, database design, hash generation, caching, analytics, and scaling strategies.',
    keywords: 'design url shortener, url shortener system design, system design example, bitly architecture, short url design, system design guide, system design walkthrough',
    date: '2026-03-09',
    readTime: '11 min read',
    category: 'System Design',
    content: `
## The Problem

Design a URL shortening service like Bit.ly that:
- Takes a long URL and returns a short URL
- Redirects short URLs to the original long URL
- Tracks click analytics
- Handles millions of URLs

This is one of the **most popular system design interview questions** because it touches on hashing, databases, caching, and scaling.

## Step 1: Requirements

### Functional Requirements
- Shorten a long URL → return short URL
- Redirect short URL → original long URL
- Custom aliases (optional)
- URL expiration (optional)
- Click analytics (count, location, referrer)

### Non-Functional Requirements
- **Low latency** — Redirects should be < 50ms
- **High availability** — 99.99% uptime
- **Read-heavy** — 100:1 read-to-write ratio

### Scale Estimation
- 100M new URLs per month
- 10B redirects per month
- Read:write ratio = 100:1
- Storage: ~500 bytes per URL × 100M = 50GB/month
- QPS: ~4,000 writes/sec, ~400,000 reads/sec

## Step 2: API Design

\`\`\`
POST /api/shorten
Body: { "url": "https://very-long-url.com/...", "customAlias": "my-link", "expiresAt": "2027-01-01" }
Response: { "shortUrl": "https://short.url/abc123", "expiresAt": "2027-01-01" }

GET /:shortCode
Response: 301 Redirect to original URL

GET /api/analytics/:shortCode
Response: { "clicks": 1234, "topCountries": [...], "clicksByDay": [...] }
\`\`\`

## Step 3: Short URL Generation

### Option A: Base62 Encoding
Convert an auto-increment ID to Base62 (a-z, A-Z, 0-9).

\`\`\`
ID: 12345 → Base62: "dnh"
ID: 999999999 → Base62: "15FTGf"
\`\`\`

- 6 characters → 62^6 = **56.8 billion** unique URLs
- 7 characters → 62^7 = **3.5 trillion** unique URLs

**Pros:** Guaranteed unique, no collisions
**Cons:** Sequential (predictable), needs a counter service

### Option B: Hash + Truncate
Hash the URL with MD5/SHA-256 and take the first 6-7 characters.

\`\`\`
MD5("https://example.com/long") = "a1b2c3d4e5f6..."
Short code = "a1b2c3"
\`\`\`

**Pros:** No counter needed
**Cons:** Collisions possible (need collision handling)

### Recommendation: Base62 with Distributed Counter

Use a distributed ID generator (like Twitter's Snowflake) for globally unique, non-sequential IDs, then Base62 encode.

## Step 4: Database Design

\`\`\`sql
CREATE TABLE urls (
    id          BIGSERIAL PRIMARY KEY,
    short_code  VARCHAR(7) UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    user_id     UUID,
    created_at  TIMESTAMP DEFAULT NOW(),
    expires_at  TIMESTAMP,
    click_count BIGINT DEFAULT 0
);

CREATE INDEX idx_short_code ON urls(short_code);
CREATE INDEX idx_expires_at ON urls(expires_at) WHERE expires_at IS NOT NULL;
\`\`\`

**Database choice:** PostgreSQL for URL metadata (strong consistency for writes). Redis for caching hot URLs.

## Step 5: High-Level Architecture

\`\`\`
                         ┌─────────────┐
                         │   CDN       │ (cache popular redirects)
                         └──────┬──────┘
                                │
Client ──→ Load Balancer ──→ API Servers ──→ Redis Cache
                                │              │ (cache miss)
                                │              ▼
                                │         PostgreSQL
                                │
                                └──→ Analytics Queue (Kafka)
                                          │
                                          ▼
                                     Analytics DB
                                     (ClickHouse)
\`\`\`

## Step 6: Redirect Flow (Read Path)

1. User visits \`https://short.url/abc123\`
2. CDN checks cache → if hit, redirect immediately
3. API server checks Redis cache → if hit, redirect
4. Cache miss → query PostgreSQL
5. Store in Redis cache (TTL: 24h)
6. Return **301 Redirect** (permanent) or **302 Redirect** (temporary)
7. Async: publish click event to Kafka for analytics

**Why 301 vs 302?**
- **301 (Permanent):** Browser caches the redirect — faster, fewer server hits, but can't track clicks accurately
- **302 (Temporary):** Browser always hits your server — slower, but accurate click tracking

**Recommendation:** Use 302 if analytics matter.

## Step 7: Caching Strategy

With a 100:1 read-to-write ratio, caching is critical.

- **Cache layer:** Redis cluster
- **Cache key:** short_code → original_url
- **TTL:** 24 hours (or until expiration)
- **Cache hit rate target:** 80%+ (Pareto principle — 20% of URLs get 80% of traffic)
- **Eviction policy:** LRU (Least Recently Used)

## Step 8: Scaling

### Database Scaling
- **Read replicas** for read queries
- **Shard by short_code** (hash-based) when single DB can't handle writes
- **Separate analytics DB** (ClickHouse/TimescaleDB) for click data

### Application Scaling
- Stateless API servers behind load balancer
- Auto-scale based on CPU/request count
- Rate limiting per user/IP

### Analytics at Scale
- Don't write to the main DB on every click
- Use **Kafka** to buffer click events
- Batch process into analytics DB every few seconds
- Pre-aggregate popular metrics (daily clicks, top countries)

## Step 9: Additional Features

### URL Expiration
- Background job runs every hour, deletes expired URLs
- Check expiration on read (lazy deletion)

### Custom Aliases
- User provides desired short code
- Check uniqueness in DB before accepting
- Reserve abusive/offensive words

### Rate Limiting
- Free users: 100 URLs/day
- Paid users: 10,000 URLs/day
- Use Redis token bucket algorithm

## Practice This Design

Want to generate the full architecture diagram for this system? [Architecto](https://www.archeticto.com) builds complete architectures from your description — database schemas, API contracts, scaling strategies, and infrastructure code.

[Design it yourself →](https://www.archeticto.com/register)
`,
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
