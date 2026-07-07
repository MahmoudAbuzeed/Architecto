import type { SdTopicQuiz } from './sd-quiz-bank.config';

/**
 * Curated post-lesson quizzes — SYSTEM_DESIGN beginner topics.
 * 5 questions per topic, written against each topic's learning objectives.
 * Seeded into LearnQuiz/LearnQuizQuestion by prisma/seed-sd-quizzes.ts.
 */
export const SD_BEGINNER_QUIZZES: SdTopicQuiz[] = [
  {
    topicSlug: 'how-the-internet-works',
    phase: 2,
    questions: [
      {
        question:
          'You type a URL into your browser. What is the FIRST network step before any HTTP request can be sent?',
        type: 'MCQ',
        options: [
          'A TCP handshake with the web server',
          'A DNS lookup to resolve the domain to an IP address',
          'A TLS certificate exchange',
          'An HTTP GET request to the CDN',
        ],
        correctAnswer: 'A DNS lookup to resolve the domain to an IP address',
        explanation:
          'The browser must first resolve the human-readable domain to an IP address via DNS (checking local cache → resolver → root/TLD/authoritative servers). Only then can it open a TCP connection to that IP.',
        order: 0,
      },
      {
        question: 'What does the TCP three-way handshake accomplish?',
        type: 'MCQ',
        options: [
          'It encrypts the traffic between client and server',
          'It establishes a reliable connection with agreed sequence numbers before data flows',
          'It verifies the server’s TLS certificate',
          'It compresses the HTTP payload',
        ],
        correctAnswer:
          'It establishes a reliable connection with agreed sequence numbers before data flows',
        explanation:
          'SYN → SYN-ACK → ACK lets both sides agree on initial sequence numbers and confirms two-way reachability. Encryption is TLS’s job, which happens after the TCP connection exists.',
        order: 1,
      },
      {
        question: 'Which statement about HTTP/2 vs HTTP/1.1 is correct?',
        type: 'MCQ',
        options: [
          'HTTP/2 sends one request at a time per connection, like HTTP/1.1',
          'HTTP/2 multiplexes many concurrent streams over a single TCP connection',
          'HTTP/2 removes the need for TLS entirely',
          'HTTP/2 replaces TCP with UDP',
        ],
        correctAnswer:
          'HTTP/2 multiplexes many concurrent streams over a single TCP connection',
        explanation:
          'HTTP/2’s key win is multiplexing: many requests/responses interleave on one connection, eliminating HTTP/1.1 head-of-line blocking at the request level. (Replacing TCP with UDP is HTTP/3/QUIC.)',
        order: 2,
      },
      {
        question:
          'TLS encrypts traffic AFTER the TCP connection is established.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Classic TLS runs on top of TCP: first the TCP handshake, then the TLS handshake (certificate verification + key exchange), then encrypted application data.',
        order: 3,
      },
      {
        question:
          'DNS results are cached at multiple layers (browser, OS, resolver). What is the main system-design benefit?',
        type: 'MCQ',
        options: [
          'It guarantees DNS records never change',
          'It removes repeated lookup latency and reduces load on authoritative servers',
          'It encrypts DNS queries',
          'It load balances traffic across regions',
        ],
        correctAnswer:
          'It removes repeated lookup latency and reduces load on authoritative servers',
        explanation:
          'Caching (controlled by the record’s TTL) makes most lookups nearly free and shields authoritative DNS from billions of repeat queries. The tradeoff: changes propagate only as fast as the TTL expires.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'client-server-architecture',
    phase: 2,
    questions: [
      {
        question: 'What is the defining property of a STATELESS server?',
        type: 'MCQ',
        options: [
          'It stores no data anywhere, ever',
          'Each request contains everything needed to handle it — no session memory lives on the server',
          'It can only serve static files',
          'It cannot use a database',
        ],
        correctAnswer:
          'Each request contains everything needed to handle it — no session memory lives on the server',
        explanation:
          'Stateless means no per-client session state is held in server memory between requests. The server still uses databases — the point is that ANY server instance can handle ANY request, which makes horizontal scaling trivial.',
        order: 0,
      },
      {
        question:
          'Why do stateless servers scale horizontally more easily than stateful ones?',
        type: 'MCQ',
        options: [
          'They use less CPU per request',
          'Any instance can serve any request, so you can add/remove instances behind a load balancer freely',
          'They do not need a network connection',
          'They cache more aggressively',
        ],
        correctAnswer:
          'Any instance can serve any request, so you can add/remove instances behind a load balancer freely',
        explanation:
          'With no in-memory session tied to a specific machine, instances are interchangeable — no sticky sessions, no session migration on scale-down, no lost carts when a node dies.',
        order: 1,
      },
      {
        question:
          'In a three-tier architecture, which tier is the correct home for business rules like "orders over $100 ship free"?',
        type: 'MCQ',
        options: [
          'The presentation tier (frontend)',
          'The application/logic tier',
          'The data tier (database)',
          'The CDN',
        ],
        correctAnswer: 'The application/logic tier',
        explanation:
          'Business rules belong in the application tier so they’re enforced consistently for every client (web, mobile, API). Frontend checks are just UX; the database stores data, not policy.',
        order: 2,
      },
      {
        question:
          'In a peer-to-peer architecture, every node can act as both client and server.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'That’s the definition of P2P: nodes request from and serve other nodes (BitTorrent, blockchain networks). Contrast with client-server, where roles are fixed.',
        order: 3,
      },
      {
        question:
          'A mobile app keeps users logged in across requests against a fleet of stateless API servers. Where does the session/identity state typically live?',
        type: 'MCQ',
        options: [
          'In each API server’s memory',
          'In a signed token (e.g. JWT) carried by the client, or a shared store like Redis',
          'In the load balancer',
          'It is impossible with stateless servers',
        ],
        correctAnswer:
          'In a signed token (e.g. JWT) carried by the client, or a shared store like Redis',
        explanation:
          'Statelessness moves session state OUT of server memory: either the client carries it (signed token validated on each request) or a shared store holds it (session ID → Redis lookup). Both keep servers interchangeable.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'scalability-basics',
    phase: 2,
    questions: [
      {
        question:
          'What is the difference between vertical and horizontal scaling?',
        type: 'MCQ',
        options: [
          'Vertical adds more machines; horizontal adds a bigger machine',
          'Vertical adds CPU/RAM to one machine; horizontal adds more machines',
          'Vertical only applies to databases',
          'They are two names for the same thing',
        ],
        correctAnswer:
          'Vertical adds CPU/RAM to one machine; horizontal adds more machines',
        explanation:
          'Scaling UP (vertical) = a bigger box: simple but hits a ceiling and creates a single point of failure. Scaling OUT (horizontal) = more boxes: near-unlimited, fault-tolerant, but requires statelessness and load balancing.',
        order: 0,
      },
      {
        question:
          'Why does vertical scaling eventually fail as a long-term strategy?',
        type: 'MCQ',
        options: [
          'Bigger machines are illegal in most cloud regions',
          'Hardware has a physical/price ceiling, and one machine remains a single point of failure',
          'Operating systems cap RAM at 64GB',
          'Vertical scaling makes the code more complex',
        ],
        correctAnswer:
          'Hardware has a physical/price ceiling, and one machine remains a single point of failure',
        explanation:
          'You can only buy so big, and cost grows non-linearly at the top end. Worse: when that one machine dies, everything dies. Horizontal scaling solves both — at the cost of distributed-system complexity.',
        order: 1,
      },
      {
        question:
          'Your single-server app at 10k users is slowing down. Which is usually the FIRST sensible scaling step?',
        type: 'MCQ',
        options: [
          'Rewrite as microservices across 20 machines',
          'Identify the bottleneck (profiling/metrics), then apply the cheapest fix — often caching or a bigger box',
          'Shard the database into 16 shards',
          'Move everything to a different programming language',
        ],
        correctAnswer:
          'Identify the bottleneck (profiling/metrics), then apply the cheapest fix — often caching or a bigger box',
        explanation:
          'The classic scaling journey is incremental: measure first, then cache / scale up / split the DB from the app server / add replicas — before reaching for sharding or microservices. Premature distribution is a top cause of failed architectures.',
        order: 2,
      },
      {
        question:
          'Stateless application servers are a prerequisite for effective horizontal scaling.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'If servers hold per-user state in memory, requests must keep hitting the same instance (sticky sessions), which breaks even load distribution and graceful failover. Statelessness makes instances interchangeable.',
        order: 3,
      },
      {
        question:
          'Which resource is typically the HARDEST to scale horizontally?',
        type: 'MCQ',
        options: [
          'Stateless web servers',
          'The relational database (writes in particular)',
          'Static file serving',
          'Background job workers',
        ],
        correctAnswer: 'The relational database (writes in particular)',
        explanation:
          'Stateless tiers scale by adding instances. Databases hold THE state: reads scale with replicas, but writes need sharding or specialized stores — which is why "scale the DB last, and carefully" is standard advice.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'load-balancing',
    phase: 2,
    questions: [
      {
        question:
          'What is the key difference between L4 and L7 load balancing?',
        type: 'MCQ',
        options: [
          'L4 is software, L7 is hardware',
          'L4 routes on IP/port (TCP level); L7 understands the request (paths, headers, cookies)',
          'L4 is for databases, L7 is for web servers',
          'There is no practical difference',
        ],
        correctAnswer:
          'L4 routes on IP/port (TCP level); L7 understands the request (paths, headers, cookies)',
        explanation:
          'An L4 balancer forwards TCP/UDP connections fast but blindly. An L7 balancer terminates HTTP and can route /api to one pool and /images to another, do retries, header-based canaries, etc. — smarter but more work per request.',
        order: 0,
      },
      {
        question:
          'When is "least connections" a better algorithm than round robin?',
        type: 'MCQ',
        options: [
          'When all requests take exactly the same time',
          'When request durations vary widely, so some servers hold many open connections',
          'When you have exactly two servers',
          'Never — round robin is always better',
        ],
        correctAnswer:
          'When request durations vary widely, so some servers hold many open connections',
        explanation:
          'Round robin assumes uniform request cost. With mixed workloads (some requests 10ms, some 10s), least-connections routes new traffic to the server that is actually least busy right now.',
        order: 1,
      },
      {
        question: 'A good health check for a backend service should…',
        type: 'MCQ',
        options: [
          'Ping the server’s IP address',
          'Verify the service can actually serve (e.g. respond on a /health endpoint that checks critical dependencies appropriately)',
          'Check that the machine is powered on',
          'Run once a day',
        ],
        correctAnswer:
          'Verify the service can actually serve (e.g. respond on a /health endpoint that checks critical dependencies appropriately)',
        explanation:
          'A TCP ping proves the box is up, not that the app works. Health checks should verify serve-ability — though beware checking shared dependencies too aggressively, or one slow database marks EVERY instance unhealthy at once.',
        order: 2,
      },
      {
        question:
          'Sticky sessions (session affinity) can cause uneven load distribution across servers.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Pinning users to specific servers means a few heavy users (or long-lived sessions) can hot-spot one instance while others idle — and a server death loses its sessions. Prefer stateless servers + shared session storage.',
        order: 3,
      },
      {
        question:
          'When might DNS-based routing be chosen INSTEAD of a load balancer?',
        type: 'MCQ',
        options: [
          'For distributing users across geographic regions, where each region then has its own load balancer',
          'For balancing requests between two app servers in the same rack',
          'When you need per-request health-aware routing',
          'When sub-second failover is required',
        ],
        correctAnswer:
          'For distributing users across geographic regions, where each region then has its own load balancer',
        explanation:
          'DNS (e.g. GeoDNS/latency-based) is coarse-grained — caching means slow failover, so it suits global traffic steering. Within a region, real load balancers handle per-request distribution and fast health-based failover.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'proxies-reverse-proxies',
    phase: 2,
    questions: [
      {
        question:
          'What is the core difference between a forward proxy and a reverse proxy?',
        type: 'MCQ',
        options: [
          'Forward proxies are faster',
          'A forward proxy acts on behalf of CLIENTS; a reverse proxy acts on behalf of SERVERS',
          'A reverse proxy only handles HTTPS',
          'Forward proxies are deprecated',
        ],
        correctAnswer:
          'A forward proxy acts on behalf of CLIENTS; a reverse proxy acts on behalf of SERVERS',
        explanation:
          'A forward proxy sits in front of clients (corporate egress, anonymity) — servers see the proxy, not the user. A reverse proxy sits in front of servers (Nginx in front of your app) — clients see the proxy, not your backends.',
        order: 0,
      },
      {
        question: 'What does "SSL/TLS termination" at a reverse proxy mean?',
        type: 'MCQ',
        options: [
          'The proxy blocks all encrypted traffic',
          'The proxy decrypts incoming HTTPS, so backends can speak plain HTTP internally',
          'The proxy refuses expired certificates',
          'The proxy re-issues client certificates',
        ],
        correctAnswer:
          'The proxy decrypts incoming HTTPS, so backends can speak plain HTTP internally',
        explanation:
          'Terminating TLS at the edge centralizes certificate management and offloads crypto work from app servers. (Security-sensitive setups re-encrypt to backends — mTLS — but termination at the proxy is the standard baseline.)',
        order: 1,
      },
      {
        question:
          'Which of these is NOT a typical reverse-proxy responsibility?',
        type: 'MCQ',
        options: [
          'Compressing and caching responses',
          'Routing /api/* and /static/* to different backend pools',
          'Executing your application’s business logic',
          'Rate limiting and request filtering',
        ],
        correctAnswer: 'Executing your application’s business logic',
        explanation:
          'Reverse proxies handle cross-cutting transport concerns: TLS, caching, compression, routing, limits. Business logic stays in the application — proxies that grow business rules become unmaintainable choke points.',
        order: 2,
      },
      {
        question:
          'A reverse proxy hides your backend topology — clients never learn how many app servers exist or their addresses.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Clients only ever see the proxy’s address. Behind it you can add, remove, or replace backends freely — a key enabler of zero-downtime deploys and scaling.',
        order: 3,
      },
      {
        question:
          'In a typical Nginx + app servers setup, which order do layers process an incoming request?',
        type: 'MCQ',
        options: [
          'App server → Nginx → client',
          'Client → Nginx (TLS, routing, caching) → app server → response back through Nginx',
          'Client → app server → Nginx',
          'Nginx and the app server receive the request simultaneously',
        ],
        correctAnswer:
          'Client → Nginx (TLS, routing, caching) → app server → response back through Nginx',
        explanation:
          'The reverse proxy is the front door: it terminates TLS, applies routing/caching/limits, forwards to a chosen backend, and relays the response. The client never talks to app servers directly.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'caching-fundamentals',
    phase: 2,
    questions: [
      {
        question: 'In the cache-aside pattern, what happens on a cache MISS?',
        type: 'MCQ',
        options: [
          'The request fails with an error',
          'The application reads from the database, then writes the result into the cache for next time',
          'The cache automatically fetches from the database itself',
          'The request is queued until the cache warms',
        ],
        correctAnswer:
          'The application reads from the database, then writes the result into the cache for next time',
        explanation:
          'Cache-aside (lazy loading) puts the application in charge: check cache → on miss, read DB → populate cache → return. The cache never talks to the database itself (that would be read-through).',
        order: 0,
      },
      {
        question:
          'Which write pattern keeps cache and database consistent at the cost of higher write latency?',
        type: 'MCQ',
        options: [
          'Cache-aside',
          'Write-through',
          'Write-back (write-behind)',
          'TTL-only',
        ],
        correctAnswer: 'Write-through',
        explanation:
          'Write-through writes to cache AND database synchronously on every write — consistent but slower writes. Write-back acknowledges fast and flushes later (fast but risks loss). Cache-aside typically invalidates on write instead.',
        order: 1,
      },
      {
        question: 'Why add jitter (randomness) to cache TTLs?',
        type: 'MCQ',
        options: [
          'To make debugging harder',
          'To prevent many keys expiring at the same instant and stampeding the database',
          'To save memory in the cache',
          'TTL jitter is an anti-pattern',
        ],
        correctAnswer:
          'To prevent many keys expiring at the same instant and stampeding the database',
        explanation:
          'Keys cached together expire together. A synchronized expiry sends a thundering herd of misses to the database at once. Jitter (e.g. TTL ± random 10%) spreads expiries out.',
        order: 2,
      },
      {
        question:
          'The two classic options for keeping a cache fresh after a database write are: explicitly invalidating/updating the cached key, or waiting for its TTL to expire.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Explicit invalidation gives freshness at the cost of more code paths to get right; TTL expiry is simple but serves stale data up to the TTL window. Most real systems combine both: invalidate on write, TTL as a safety net.',
        order: 3,
      },
      {
        question:
          'Your product page is read 10,000× for every 1 write. Where does caching give the biggest win?',
        type: 'MCQ',
        options: [
          'Caching the write path',
          'Caching the read path (page/query results), letting the DB handle only the rare writes and misses',
          'Caching is not useful for read-heavy workloads',
          'Caching DNS lookups only',
        ],
        correctAnswer:
          'Caching the read path (page/query results), letting the DB handle only the rare writes and misses',
        explanation:
          'A 10,000:1 read ratio means even a 99% cache hit rate turns 10,000 DB reads into ~100. Read-heavy workloads are exactly where caches shine — writes just need to invalidate the affected keys.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'sql-vs-nosql',
    phase: 2,
    questions: [
      {
        question: 'What does ACID’s "isolation" guarantee?',
        type: 'MCQ',
        options: [
          'Data is stored on isolated servers',
          'Concurrent transactions behave as if they ran one at a time',
          'The database is isolated from the network',
          'Each table is stored in a separate file',
        ],
        correctAnswer:
          'Concurrent transactions behave as if they ran one at a time',
        explanation:
          'Isolation prevents concurrent transactions from seeing each other’s partial work (depending on isolation level). Together with Atomicity, Consistency, and Durability it lets you reason about money transfers and inventory without race conditions.',
        order: 0,
      },
      {
        question:
          'BASE (as in many NoSQL stores) trades which guarantee for availability and scale?',
        type: 'MCQ',
        options: [
          'Durability — data may be lost',
          'Immediate consistency — reads may briefly return stale data (eventual consistency)',
          'Security — no authentication',
          'Backups',
        ],
        correctAnswer:
          'Immediate consistency — reads may briefly return stale data (eventual consistency)',
        explanation:
          'Basically Available, Soft state, Eventually consistent: replicas converge over time. You gain horizontal scale and availability; you give up the guarantee that every read sees the latest write instantly.',
        order: 1,
      },
      {
        question:
          'Which workload most clearly favors a relational (SQL) database?',
        type: 'MCQ',
        options: [
          'Storing user session blobs with TTLs',
          'Financial transactions requiring multi-row atomic updates and complex joins for reporting',
          'Caching rendered HTML fragments',
          'Append-only logs at 1M events/sec',
        ],
        correctAnswer:
          'Financial transactions requiring multi-row atomic updates and complex joins for reporting',
        explanation:
          'ACID transactions across rows/tables and ad-hoc joins are exactly what relational databases were built for. The other workloads fit key-value caches or log-oriented stores better.',
        order: 2,
      },
      {
        question:
          'Document databases (like MongoDB) require you to define the full schema before inserting any data.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Document stores are schema-flexible — each document can vary. That speeds early iteration, but the schema burden moves into application code: every reader must handle every historical shape.',
        order: 3,
      },
      {
        question:
          'A startup needs: user accounts with orders (joins, transactions) AND a product-view event stream at huge write volume. A pragmatic choice is…',
        type: 'MCQ',
        options: [
          'Force everything into a single relational database',
          'Force everything into a single document database',
          'Polyglot persistence: relational for accounts/orders, a write-optimized store for the event stream',
          'Store everything in flat files',
        ],
        correctAnswer:
          'Polyglot persistence: relational for accounts/orders, a write-optimized store for the event stream',
        explanation:
          'Pick the store per workload: transactional integrity where money lives; horizontal write scale for the firehose. The cost is operating two systems — justified when the workloads genuinely differ this much.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'database-indexing',
    phase: 2,
    questions: [
      {
        question:
          'Why do most databases use B-tree indexes rather than hash indexes by default?',
        type: 'MCQ',
        options: [
          'B-trees are easier to spell',
          'B-trees support range queries and ordered scans, not just exact lookups',
          'Hash indexes cannot exist on disk',
          'B-trees never need rebalancing',
        ],
        correctAnswer:
          'B-trees support range queries and ordered scans, not just exact lookups',
        explanation:
          'A hash index answers only "= value". B-trees keep keys sorted, so they handle =, <, >, BETWEEN, ORDER BY, and prefix matches — the bread and butter of real queries — in O(log n).',
        order: 0,
      },
      {
        question:
          'A composite index on (user_id, created_at) can efficiently serve which query?',
        type: 'MCQ',
        options: [
          'WHERE created_at > now() - interval ‘7 days’ (alone)',
          'WHERE user_id = 42 ORDER BY created_at DESC',
          'WHERE LOWER(email) = ‘a@b.com’',
          'Full-text search on a comments column',
        ],
        correctAnswer: 'WHERE user_id = 42 ORDER BY created_at DESC',
        explanation:
          'Composite indexes work left-to-right: equality on the first column, then range/sort on the second is the perfect match. A query on created_at alone skips the leftmost column and generally can’t use this index.',
        order: 1,
      },
      {
        question: 'What is the COST of adding an index?',
        type: 'MCQ',
        options: [
          'Indexes are free',
          'Every write must also update the index, and it consumes storage/memory',
          'Reads become slower',
          'The table becomes read-only',
        ],
        correctAnswer:
          'Every write must also update the index, and it consumes storage/memory',
        explanation:
          'Each INSERT/UPDATE/DELETE maintains every index on the table. Ten indexes ≈ ten extra writes per row change. Index what your queries need — not every column "just in case".',
        order: 2,
      },
      {
        question:
          'EXPLAIN (or EXPLAIN ANALYZE) shows whether a query uses an index or scans the whole table.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'The query plan is the ground truth: Seq Scan vs Index Scan, row estimates, join strategies. Reading plans is THE debugging skill for slow queries — guessing about indexes without EXPLAIN is astrology.',
        order: 3,
      },
      {
        question:
          'An API loads 50 orders, then runs one extra query PER ORDER to fetch its items (51 queries total). This is…',
        type: 'MCQ',
        options: [
          'The N+1 query problem — fix with a join or batched IN query',
          'Normal and optimal behavior',
          'A deadlock',
          'An index-only scan',
        ],
        correctAnswer:
          'The N+1 query problem — fix with a join or batched IN query',
        explanation:
          'N+1 is the classic ORM trap: one query for the list, then N lazy-loaded queries for children. Fix by eager-loading via JOIN or one WHERE order_id IN (…) query — 51 round trips become 2.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'rest-api-design',
    phase: 2,
    questions: [
      {
        question: 'Which URI best follows REST resource-naming conventions?',
        type: 'MCQ',
        options: [
          'POST /createNewUser',
          'GET /api/getUserById?id=42',
          'GET /users/42',
          'GET /user_fetch/42/do',
        ],
        correctAnswer: 'GET /users/42',
        explanation:
          'Resources are plural nouns; the HTTP method carries the verb. /users/42 + GET/PUT/DELETE replaces a zoo of /createUser, /getUser, /deleteUser endpoints.',
        order: 0,
      },
      {
        question: 'Which HTTP method + semantics pairing is correct?',
        type: 'MCQ',
        options: [
          'POST is idempotent; PUT is not',
          'PUT replaces a resource and is idempotent; POST creates and is not idempotent',
          'GET may modify server state',
          'DELETE must return the deleted resource body',
        ],
        correctAnswer:
          'PUT replaces a resource and is idempotent; POST creates and is not idempotent',
        explanation:
          'PUT /users/42 with the same body twice leaves the same state — safe to retry. POST /users twice creates two users. This distinction drives retry logic and is why payment APIs add idempotency keys to POST.',
        order: 1,
      },
      {
        question:
          'For an endpoint returning millions of records, which pagination style stays fast at any depth?',
        type: 'MCQ',
        options: [
          'OFFSET/LIMIT (page=50000)',
          'Cursor-based (e.g. ?after=<last_seen_id>&limit=50)',
          'Returning everything in one response',
          'Random sampling',
        ],
        correctAnswer: 'Cursor-based (e.g. ?after=<last_seen_id>&limit=50)',
        explanation:
          'OFFSET 1,000,000 forces the DB to count and discard a million rows per request. A cursor (WHERE id > last_seen ORDER BY id LIMIT 50) uses the index directly — constant cost at any depth, and stable under concurrent inserts.',
        order: 2,
      },
      {
        question:
          'Returning HTTP 200 with body {"error": "not found"} is correct REST error handling.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Status codes ARE the contract: 404 for missing resources, 400 for bad input, 401/403 for auth, 5xx for server faults. A 200-with-error breaks caches, monitoring, retry logic, and every client that checks status codes.',
        order: 3,
      },
      {
        question: 'What belongs in a well-designed error response body?',
        type: 'MCQ',
        options: [
          'The full stack trace and SQL query',
          'A machine-readable code, a human-readable message, and (for validation) which fields failed',
          'Nothing — the status code is enough',
          'The server’s internal hostname',
        ],
        correctAnswer:
          'A machine-readable code, a human-readable message, and (for validation) which fields failed',
        explanation:
          'Clients need to branch on a stable code ("EMAIL_TAKEN"), show users a message, and highlight invalid fields. Stack traces and internals leak security details — log them server-side, never return them.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'authentication-authorization',
    phase: 2,
    questions: [
      {
        question:
          'What is the difference between authentication and authorization?',
        type: 'MCQ',
        options: [
          'They are synonyms',
          'Authentication proves WHO you are; authorization decides WHAT you may do',
          'Authentication is for APIs, authorization is for websites',
          'Authorization happens before authentication',
        ],
        correctAnswer:
          'Authentication proves WHO you are; authorization decides WHAT you may do',
        explanation:
          'AuthN = identity (login, tokens, MFA). AuthZ = permissions (roles, ownership checks). The 401 vs 403 status split mirrors it: 401 "who are you?", 403 "you may not".',
        order: 0,
      },
      {
        question: 'Compared to server-side sessions, JWTs…',
        type: 'MCQ',
        options: [
          'Require a database lookup on every request',
          'Are self-contained and verifiable by signature, but cannot be easily revoked before expiry',
          'Are encrypted so their payload is secret',
          'Never expire',
        ],
        correctAnswer:
          'Are self-contained and verifiable by signature, but cannot be easily revoked before expiry',
        explanation:
          'A JWT carries its claims and is validated cryptographically — no session-store lookup, great for stateless services. The flip side: a stolen/stale token stays valid until expiry. Mitigation: short-lived access tokens + rotating refresh tokens. (Standard JWTs are signed, NOT encrypted — anyone can read the payload.)',
        order: 1,
      },
      {
        question:
          'In the OAuth 2.0 authorization-code flow, what does the user’s browser hand back to your app after consent?',
        type: 'MCQ',
        options: [
          'The user’s password',
          'A short-lived authorization code, which the backend exchanges for tokens',
          'The access token directly in the URL',
          'A session cookie from the provider',
        ],
        correctAnswer:
          'A short-lived authorization code, which the backend exchanges for tokens',
        explanation:
          'The code flow keeps tokens off the front channel: browser carries only a one-time code; your backend (with client secret / PKCE) exchanges it for access + refresh tokens server-to-server.',
        order: 2,
      },
      {
        question:
          'Role-based access control (RBAC) alone is enough to stop a user from reading ANOTHER user’s order by changing the ID in the URL.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'RBAC says "customers may read orders" — it doesn’t say WHICH order. You also need object-level (ownership) checks: order.userId === currentUser.id. Missing this is BOLA/IDOR, the #1 API vulnerability.',
        order: 3,
      },
      {
        question: 'Which combination best protects stored passwords?',
        type: 'MCQ',
        options: [
          'Plain text in a locked-down table',
          'MD5 hashing',
          'A slow, salted hash (bcrypt/argon2)',
          'Reversible AES encryption',
        ],
        correctAnswer: 'A slow, salted hash (bcrypt/argon2)',
        explanation:
          'Salting kills rainbow tables; deliberately slow algorithms (bcrypt/scrypt/argon2) make brute-forcing leaked hashes expensive. Fast hashes (MD5/SHA) are crackable at billions/sec; encryption is reversible — wrong tool.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'cdn-content-delivery',
    phase: 2,
    questions: [
      {
        question:
          'How does a CDN reduce latency for a user in Sydney when your origin is in Virginia?',
        type: 'MCQ',
        options: [
          'It upgrades the user’s internet plan',
          'It serves cached content from an edge server near Sydney, skipping the trans-Pacific round trip',
          'It compresses TCP packets',
          'It moves your origin server to Australia',
        ],
        correctAnswer:
          'It serves cached content from an edge server near Sydney, skipping the trans-Pacific round trip',
        explanation:
          'Physics rules: ~200ms round trip to Virginia vs ~10–30ms to a local edge. The CDN caches your content at hundreds of edges, so most requests never cross an ocean.',
        order: 0,
      },
      {
        question: 'What is the difference between PULL and PUSH CDN models?',
        type: 'MCQ',
        options: [
          'Pull: the edge fetches from origin on first miss; Push: you upload content to the CDN ahead of time',
          'Pull is for video, push is for images',
          'Push CDNs cannot cache',
          'They differ only in pricing',
        ],
        correctAnswer:
          'Pull: the edge fetches from origin on first miss; Push: you upload content to the CDN ahead of time',
        explanation:
          'Pull is zero-maintenance (cache fills on demand; first user per edge pays the miss). Push pre-positions large/planned content (game releases, video) so no user ever hits a cold edge.',
        order: 1,
      },
      {
        question:
          'Which Cache-Control header serves a versioned asset (app.3f9a2c.js) optimally?',
        type: 'MCQ',
        options: [
          'no-store',
          'max-age=0, must-revalidate',
          'public, max-age=31536000, immutable',
          'private, max-age=60',
        ],
        correctAnswer: 'public, max-age=31536000, immutable',
        explanation:
          'The hash in the filename makes the content immutable: cache it for a year everywhere. Deploys change the filename, not the content — instant "invalidation" via new URLs, the cleanest invalidation strategy there is.',
        order: 2,
      },
      {
        question:
          'Personalized API responses (e.g. /api/my-cart) are good candidates for CDN edge caching.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Per-user dynamic responses can’t be shared between users — caching them risks serving someone else’s cart. CDN-cache static assets and shared public content; keep personalized data origin-served (or use careful key-by-cookie edge logic).',
        order: 3,
      },
      {
        question:
          'You shipped a broken CSS file and it’s cached at the edge for 24h. Best immediate fix?',
        type: 'MCQ',
        options: [
          'Wait 24 hours',
          'Purge/invalidate the file on the CDN — or deploy with a new hashed filename',
          'Email users to clear their caches',
          'Restart the origin server',
        ],
        correctAnswer:
          'Purge/invalidate the file on the CDN — or deploy with a new hashed filename',
        explanation:
          'CDNs expose purge APIs for emergencies; versioned filenames avoid the problem entirely (the new deploy references a new URL). Origin restarts do nothing — the copies live at the edge.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'monolith-vs-microservices',
    phase: 2,
    questions: [
      {
        question: 'What is the "distributed monolith" anti-pattern?',
        type: 'MCQ',
        options: [
          'A monolith deployed to multiple servers',
          'Services that are physically separate but so tightly coupled they must deploy and fail together',
          'A monolith with a large database',
          'Microservices that share a CI pipeline',
        ],
        correctAnswer:
          'Services that are physically separate but so tightly coupled they must deploy and fail together',
        explanation:
          'You pay ALL the microservice costs (network calls, distributed debugging, deployment orchestration) while keeping ALL the monolith’s coupling — shared databases, synchronized releases, cascading failures. The worst of both worlds.',
        order: 0,
      },
      {
        question:
          'Which is a genuine ADVANTAGE of a well-built monolith for a small team?',
        type: 'MCQ',
        options: [
          'Infinite scalability',
          'Simple local development, in-process calls, one deploy, and easy refactoring across module boundaries',
          'Each module can use a different language',
          'No need for tests',
        ],
        correctAnswer:
          'Simple local development, in-process calls, one deploy, and easy refactoring across module boundaries',
        explanation:
          'A monolith gives transactional integrity, trivially fast in-process calls, one thing to run locally, and refactors that are an IDE rename instead of a cross-repo API migration. For most teams under ~20 engineers it’s the right default.',
        order: 1,
      },
      {
        question:
          'Which signal MOST justifies extracting a service from a monolith?',
        type: 'MCQ',
        options: [
          'Microservices are popular at conferences',
          'One component needs independent scaling or deployment cadence, or a team is blocked waiting on others’ releases',
          'The codebase reached 100k lines',
          'The CTO read a Netflix blog post',
        ],
        correctAnswer:
          'One component needs independent scaling or deployment cadence, or a team is blocked waiting on others’ releases',
        explanation:
          'Decomposition is justified by ORGANIZATIONAL and OPERATIONAL pressure: a hot component scaling differently (e.g. image processing), or team deploy contention. Line count and fashion are not reasons.',
        order: 2,
      },
      {
        question:
          'A modular monolith — one deployable with strictly enforced internal module boundaries — is a recognized middle ground that keeps future extraction cheap.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Clean internal boundaries (modules own their tables, talk through interfaces) give most of the organizational benefits now, and make "promote module to service" a mechanical step later — instead of surgery on a tangle.',
        order: 3,
      },
      {
        question:
          'Moving from monolith to microservices, which NEW failure mode appears?',
        type: 'MCQ',
        options: [
          'Syntax errors',
          'Partial failure: service A is up while its dependency B is down or slow — requiring timeouts, retries, and fallbacks',
          'Disk fragmentation',
          'Memory leaks',
        ],
        correctAnswer:
          'Partial failure: service A is up while its dependency B is down or slow — requiring timeouts, retries, and fallbacks',
        explanation:
          'In-process calls can’t half-fail; network calls can. Every cross-service call now needs a timeout, retry policy, and answer to "what do we show when B is down?" — complexity that simply doesn’t exist in a monolith.',
        order: 4,
      },
    ],
  },
];
