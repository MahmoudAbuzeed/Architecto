/**
 * Curated flashcards for the SYSTEM_DESIGN flagship track — real recall
 * Q→A cards per topic (replacing the generic objective-template cards).
 * Served by LearnService.getFlashcardsForTopic; full-track coverage is
 * enforced by learn-config-validation.ts.
 */
export interface CuratedFlashcard {
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const SD_FLASHCARDS: Record<string, CuratedFlashcard[]> = {
  // ── Beginner ──────────────────────────────────────────────────────────
  'how-the-internet-works': [
    {
      front: 'What four steps happen between typing a URL and seeing the page?',
      back: 'DNS resolution (domain → IP) → TCP handshake → TLS handshake → HTTP request/response. Each adds a round trip — which is why caching and connection reuse matter.',
      difficulty: 'easy',
    },
    {
      front: 'What does DNS do, and where is it cached?',
      back: 'Translates domains to IP addresses. Cached at browser, OS, and resolver level, controlled by the record TTL — changes propagate only as TTLs expire.',
      difficulty: 'easy',
    },
    {
      front: 'What does the TCP three-way handshake establish?',
      back: 'SYN → SYN-ACK → ACK: agrees sequence numbers and confirms two-way reachability, creating a reliable, ordered byte stream before any data flows.',
      difficulty: 'medium',
    },
    {
      front: 'HTTP/1.1 vs HTTP/2 vs HTTP/3 in one line each?',
      back: '1.1: one request at a time per connection. 2: many multiplexed streams over one TCP connection. 3: QUIC over UDP — removes TCP head-of-line blocking entirely.',
      difficulty: 'medium',
    },
    {
      front: 'Why does TLS add latency, and how do real systems reduce it?',
      back: 'The handshake costs extra round trips before data flows. Mitigations: session resumption, TLS 1.3 (1-RTT, 0-RTT), connection reuse, and terminating TLS at nearby edge servers.',
      difficulty: 'hard',
    },
  ],
  'client-server-architecture': [
    {
      front: 'Define a stateless server.',
      back: 'No per-client session state in server memory between requests — each request is self-contained, so any instance can serve any request.',
      difficulty: 'easy',
    },
    {
      front: 'Why does statelessness enable horizontal scaling?',
      back: 'Instances become interchangeable: the load balancer can send any request anywhere, scale-down loses nothing, and failover is free.',
      difficulty: 'easy',
    },
    {
      front:
        'Where do business rules belong in a three-tier architecture, and why?',
      back: 'The application/logic tier — enforced once for every client. Frontend checks are only UX; the data tier stores data, not policy.',
      difficulty: 'medium',
    },
    {
      front:
        'If servers are stateless, where does session/identity state live?',
      back: 'Either carried by the client as a signed token (JWT) validated per request, or in a shared store (Redis) looked up by session ID.',
      difficulty: 'medium',
    },
    {
      front: 'Client-server vs peer-to-peer — the key structural difference?',
      back: 'Client-server fixes roles (clients request, servers respond) and centralizes control. In P2P every node can do both (BitTorrent) — resilient but harder to coordinate and secure.',
      difficulty: 'hard',
    },
  ],
  'scalability-basics': [
    {
      front: 'Vertical vs horizontal scaling in one line each?',
      back: 'Vertical (up): bigger machine — simple, but has a ceiling and stays a single point of failure. Horizontal (out): more machines — near-unlimited, but needs statelessness + load balancing.',
      difficulty: 'easy',
    },
    {
      front: 'What is usually the first bottleneck in a single-server app?',
      back: 'The database — and the first cheap fixes are caching reads, separating DB from app server, then read replicas. Measure before fixing.',
      difficulty: 'easy',
    },
    {
      front: 'Recite the classic scaling journey (5 stages).',
      back: '1 server → split app/DB → multiple app servers + LB → caching + read replicas → sharding/queues/CDN. Each step only when measurement demands it.',
      difficulty: 'medium',
    },
    {
      front: 'Why is the database the hardest tier to scale horizontally?',
      back: 'It holds THE state. Reads scale with replicas; writes require sharding or specialized stores, which complicate transactions and cross-entity queries.',
      difficulty: 'medium',
    },
    {
      front: 'What goes wrong when you distribute prematurely?',
      back: 'You pay distributed-systems tax (network failures, consistency, deploy orchestration, debugging) before having the scale problems it solves — a top cause of failed architectures.',
      difficulty: 'hard',
    },
  ],
  'load-balancing': [
    {
      front: 'L4 vs L7 load balancing?',
      back: 'L4 routes TCP/UDP by IP/port — fast, blind. L7 terminates HTTP and routes by path/headers/cookies — smarter (canaries, path pools), costlier per request.',
      difficulty: 'easy',
    },
    {
      front: 'Round robin vs least connections — when does each win?',
      back: 'Round robin for uniform request costs. Least connections when durations vary — it routes to the actually-least-busy server.',
      difficulty: 'easy',
    },
    {
      front: 'What makes a GOOD health check?',
      back: 'It verifies serve-ability (app responds correctly), not just liveness (port open). But avoid hard-checking shared dependencies, or one slow DB marks every instance down at once.',
      difficulty: 'medium',
    },
    {
      front: 'Why are sticky sessions an anti-pattern at scale?',
      back: 'They pin users to servers: hot-spotting, lost sessions on server death, awkward scale-down. Prefer stateless servers + shared session storage.',
      difficulty: 'medium',
    },
    {
      front: 'DNS-based routing vs a load balancer — how do they combine?',
      back: 'GeoDNS steers users to the nearest REGION (coarse, slow failover due to caching); inside each region, real load balancers do per-request, health-aware distribution.',
      difficulty: 'hard',
    },
  ],
  'proxies-reverse-proxies': [
    {
      front: 'Forward proxy vs reverse proxy?',
      back: 'Forward acts for CLIENTS (egress control, anonymity — servers see the proxy). Reverse acts for SERVERS (clients see the proxy; backends stay hidden).',
      difficulty: 'easy',
    },
    {
      front: 'What is TLS termination at the proxy?',
      back: 'The proxy decrypts HTTPS so backends can speak plain HTTP internally — centralizing certs and offloading crypto. Sensitive setups re-encrypt to backends (mTLS).',
      difficulty: 'easy',
    },
    {
      front: 'Name five cross-cutting jobs a reverse proxy handles.',
      back: 'TLS termination, routing (/api vs /static pools), caching, compression, rate limiting/filtering. Business logic is NOT on the list — that stays in the app.',
      difficulty: 'medium',
    },
    {
      front: 'How does a reverse proxy enable zero-downtime deploys?',
      back: 'Clients only know the proxy’s address, so backends can be added/drained/replaced behind it freely — the swap is invisible.',
      difficulty: 'medium',
    },
    {
      front: 'What goes wrong when a proxy accumulates business rules?',
      back: 'It becomes an unversioned, untested choke point owning logic that belongs in services — every change risks all traffic. Keep proxies on transport concerns.',
      difficulty: 'hard',
    },
  ],
  'caching-fundamentals': [
    {
      front: 'Walk through cache-aside on read.',
      back: 'Check cache → hit: return. Miss: read DB → write result to cache (with TTL) → return. The app orchestrates; the cache never talks to the DB.',
      difficulty: 'easy',
    },
    {
      front: 'Write-through vs write-back?',
      back: 'Write-through: write cache+DB synchronously — consistent, slower writes. Write-back: ack from cache, flush later — fast writes, risk of loss on crash.',
      difficulty: 'easy',
    },
    {
      front: 'The two invalidation strategies — and what real systems do?',
      back: 'Explicit invalidation on write (fresh but more code paths) vs TTL expiry (simple but stale window). Real systems: invalidate on write + TTL as safety net.',
      difficulty: 'medium',
    },
    {
      front: 'What is a cache stampede and the three standard defenses?',
      back: 'Many concurrent misses for the same key hammer the DB (often after synchronized expiry). Defenses: TTL jitter, request coalescing/single-flight, stale-while-revalidate.',
      difficulty: 'medium',
    },
    {
      front:
        'Your hit ratio is 99% at 10k reads/sec. What does the DB see, and why does 98%→99% matter so much?',
      back: 'DB sees ~100 reads/sec. Going 98%→99% HALVES database load (200→100) — at high traffic, each point of hit ratio is enormous.',
      difficulty: 'hard',
    },
  ],
  'sql-vs-nosql': [
    {
      front: 'ACID — expand and one-line each.',
      back: 'Atomicity: all-or-nothing. Consistency: valid state → valid state. Isolation: concurrent txns behave as if serial. Durability: committed = survives crashes.',
      difficulty: 'easy',
    },
    {
      front: 'BASE — what is actually traded away?',
      back: 'Basically Available, Soft state, Eventually consistent: reads may be briefly stale while replicas converge — traded for availability and horizontal scale.',
      difficulty: 'easy',
    },
    {
      front: 'Name the four main NoSQL families with one use case each.',
      back: 'Key-value (sessions/caching), Document (flexible product catalogs), Wide-column (write-heavy time series — Cassandra), Graph (relationship-heavy social/fraud queries).',
      difficulty: 'medium',
    },
    {
      front: 'When is relational the clearly right choice?',
      back: 'Multi-row atomic updates (money), complex ad-hoc joins/reporting, and strong integrity constraints — the things ACID and SQL were built for.',
      difficulty: 'medium',
    },
    {
      front: 'What is polyglot persistence and its cost?',
      back: 'Using different stores per workload (SQL for orders, KV for sessions, search engine for queries). Cost: operating, securing, and backing up multiple systems — justify it with genuinely divergent workloads.',
      difficulty: 'hard',
    },
  ],
  'database-indexing': [
    {
      front: 'Why are B-trees the default index structure?',
      back: 'They keep keys sorted: O(log n) for =, ranges, ORDER BY, and prefix matches. Hash indexes only answer exact equality.',
      difficulty: 'easy',
    },
    {
      front: 'What is the cost of every index you add?',
      back: 'Every write also updates the index, plus storage/memory. Index what queries need — not everything "just in case".',
      difficulty: 'easy',
    },
    {
      front: 'Composite index (a, b): which queries can use it?',
      back: 'Leftmost-prefix rule: filters on (a) or (a,b) — including a-equality + b-range/sort. A query on (b) alone generally cannot use it.',
      difficulty: 'medium',
    },
    {
      front: 'What is the N+1 query problem and its fix?',
      back: '1 query for a list + N lazy queries for children (ORM trap). Fix: eager-load with a JOIN or one batched WHERE id IN (…) query.',
      difficulty: 'medium',
    },
    {
      front: 'How do you actually verify a query uses an index?',
      back: 'EXPLAIN (ANALYZE): look for Index Scan vs Seq Scan, row estimates vs actuals. Beware index-killers: functions on the column, leading wildcards, type mismatches.',
      difficulty: 'hard',
    },
  ],
  'rest-api-design': [
    {
      front: 'The golden rule of REST URIs?',
      back: 'Plural nouns for resources; HTTP methods carry the verbs. GET /users/42 — never GET /getUserById.',
      difficulty: 'easy',
    },
    {
      front: 'Which HTTP methods are idempotent and why does it matter?',
      back: 'GET, PUT, DELETE (and HEAD) — safe to retry. POST is not, which is why payment APIs add idempotency keys to make retries safe.',
      difficulty: 'easy',
    },
    {
      front: 'Offset vs cursor pagination?',
      back: 'OFFSET counts and discards rows — slow at depth, unstable under inserts. Cursor (WHERE id > last LIMIT n) is index-driven: constant cost, stable.',
      difficulty: 'medium',
    },
    {
      front: 'Status code quick map: 400/401/403/404/409/422/429/500?',
      back: 'Bad request / unauthenticated / forbidden / not found / conflict / validation failed / rate limited / server fault. Codes are the contract — never 200-with-error.',
      difficulty: 'medium',
    },
    {
      front: 'What belongs in an error body — and what must never leak?',
      back: 'Machine-readable code, human message, per-field validation errors, request/trace ID. Never: stack traces, SQL, internal hostnames — log those server-side.',
      difficulty: 'hard',
    },
  ],
  'authentication-authorization': [
    {
      front: 'Authentication vs authorization — and the matching status codes?',
      back: 'AuthN = who you are (401 if missing/invalid). AuthZ = what you may do (403 if denied).',
      difficulty: 'easy',
    },
    {
      front: 'Session cookies vs JWTs?',
      back: 'Sessions: server-side state, easy revocation, needs shared store. JWT: self-contained + signature-verified, no lookup — but hard to revoke before expiry (hence short-lived access + rotating refresh).',
      difficulty: 'easy',
    },
    {
      front: 'Sketch the OAuth2 authorization-code flow.',
      back: 'User → provider login/consent → browser returns a one-time CODE → backend exchanges code (+secret/PKCE) for access+refresh tokens. Tokens never ride the front channel.',
      difficulty: 'medium',
    },
    {
      front: 'What is BOLA/IDOR and why doesn’t RBAC stop it?',
      back: 'Changing /orders/41 to /orders/42 to read someone else’s data. RBAC grants "can read orders" — you also need object-level ownership checks per record.',
      difficulty: 'medium',
    },
    {
      front: 'How should passwords be stored, precisely?',
      back: 'Slow, salted, adaptive hash: bcrypt/scrypt/argon2 with tuned cost. Salts kill rainbow tables; slowness makes cracking leaked hashes expensive. Never MD5/SHA-fast, never reversible encryption.',
      difficulty: 'hard',
    },
  ],
  'cdn-content-delivery': [
    {
      front: 'How does a CDN cut latency?',
      back: 'Serves cached content from edge servers near the user — a 10–30ms local hop instead of a 200ms intercontinental round trip.',
      difficulty: 'easy',
    },
    {
      front: 'Pull vs push CDN?',
      back: 'Pull: edge fetches from origin on first miss — zero maintenance. Push: you pre-upload (video releases) so no user pays a cold miss.',
      difficulty: 'easy',
    },
    {
      front: 'The optimal caching strategy for static assets?',
      back: 'Hash the content into the filename (app.3f9a2c.js) + Cache-Control: public, max-age=31536000, immutable. Deploys change the URL — instant "invalidation" without purging.',
      difficulty: 'medium',
    },
    {
      front: 'What must NOT be CDN-cached, and what header controls it?',
      back: 'Personalized/private responses (carts, account data) — risk of serving one user’s data to another. Cache-Control: private / no-store.',
      difficulty: 'medium',
    },
    {
      front:
        'Broken file cached at the edge for 24h — your two recovery paths?',
      back: 'CDN purge API for emergencies; better, deploy under a new hashed filename so references point at fresh URLs. Origin restarts do nothing — copies live at the edge.',
      difficulty: 'hard',
    },
  ],
  'monolith-vs-microservices': [
    {
      front: 'The honest pro-monolith case in one line?',
      back: 'One deploy, in-process calls, real transactions, trivial local dev, refactors are an IDE rename — the right default below ~20 engineers.',
      difficulty: 'easy',
    },
    {
      front: 'What is a distributed monolith?',
      back: 'Separate services so coupled (shared DB, synchronized releases) they deploy and fail together — microservice costs with monolith coupling. The worst of both.',
      difficulty: 'easy',
    },
    {
      front: 'Which signals genuinely justify extracting a service?',
      back: 'A component needing independent scaling or deploy cadence; teams blocked on each other’s releases; a bounded context with a clean seam. Not line count, not fashion.',
      difficulty: 'medium',
    },
    {
      front: 'What is a modular monolith?',
      back: 'One deployable with strictly enforced internal module boundaries (modules own their tables, talk via interfaces) — most of the org benefits now, cheap extraction later.',
      difficulty: 'medium',
    },
    {
      front:
        'Which NEW failure mode arrives with microservices, and what machinery does it demand?',
      back: 'Partial failure: A is up while B is slow/down. Demands timeouts, retries with backoff, circuit breakers, fallbacks — per cross-service call.',
      difficulty: 'hard',
    },
  ],

  // ── Intermediate ─────────────────────────────────────────────────────
  'cap-theorem': [
    {
      front: 'State the CAP theorem precisely.',
      back: 'During a network partition, a distributed system must choose consistency (refuse/delay) or availability (serve, possibly stale). The choice is per partition event — not a permanent menu of "pick 2".',
      difficulty: 'easy',
    },
    {
      front: 'Why is "CA" not a real option?',
      back: 'Partitions aren’t optional — switches fail, cables cut, GC pauses mimic them. P always happens; the only question is C or A when it does.',
      difficulty: 'easy',
    },
    {
      front: 'CP vs AP — canonical examples of each?',
      back: 'CP: etcd, ZooKeeper (no quorum → no writes). AP: Cassandra/Dynamo-style (keep serving, reconcile later — often tunable per query).',
      difficulty: 'medium',
    },
    {
      front: 'Define eventual consistency and its design question.',
      back: 'Replicas may briefly disagree but converge. The question per feature: can it tolerate the stale window? Likes: yes. Balances: no.',
      difficulty: 'medium',
    },
    {
      front: 'How do quorum reads/writes (R + W > N) relate to CAP?',
      back: 'They tune the C/A dial: overlapping read/write sets give strong consistency at the cost of availability when nodes are unreachable. Dynamo-style stores expose this per request.',
      difficulty: 'hard',
    },
  ],
  'database-sharding-replication': [
    {
      front: 'Replication vs sharding — one line each.',
      back: 'Replication copies the SAME data (read scale + redundancy). Sharding splits DIFFERENT data (write + volume scale). Real systems: sharded, with replicas per shard.',
      difficulty: 'easy',
    },
    {
      front: 'Hash vs range sharding tradeoff?',
      back: 'Hash: even distribution, but range queries hit every shard. Range: great range scans, but hotspot risk (e.g. all new data on the last shard).',
      difficulty: 'easy',
    },
    {
      front: 'What is the read-after-write anomaly and its fix?',
      back: 'Write to leader, read from lagging follower → your own write seems missing. Fix: read-your-own-writes routing (recent writers read the leader) or session consistency.',
      difficulty: 'medium',
    },
    {
      front: 'What new problem does multi-leader replication introduce?',
      back: 'Concurrent conflicting writes to the same row on different leaders → conflict resolution required: LWW (lossy), CRDTs, or app-level merge.',
      difficulty: 'medium',
    },
    {
      front:
        'What does choosing a shard key really decide — and what does cross-shard work look like?',
      back: 'It decides which queries stay single-shard (cheap) forever. Cross-shard queries become scatter-gather; cross-shard transactions need sagas/2PC; resharding later is major surgery.',
      difficulty: 'hard',
    },
  ],
  'message-queues': [
    {
      front: 'The three benefits of a queue between producer and consumer?',
      back: 'Decoupling (independent scale/deploy/failure), burst absorption (buffer), and retry-ability (work persists until acked).',
      difficulty: 'easy',
    },
    {
      front: 'Point-to-point vs pub/sub?',
      back: 'P2P/work queue: each message processed by ONE consumer (job distribution). Pub/sub: each message delivered to ALL subscribers (event broadcast).',
      difficulty: 'easy',
    },
    {
      front: 'Why must consumers be idempotent?',
      back: 'At-least-once delivery: a crash between processing and ack causes redelivery. Dedupe by message key or make operations naturally idempotent.',
      difficulty: 'medium',
    },
    {
      front: 'What is a dead-letter queue for?',
      back: 'After N failed attempts, poison messages move to the DLQ + alert — instead of retrying forever and clogging the main queue. Inspect, fix, replay.',
      difficulty: 'medium',
    },
    {
      front: 'Queue depth is growing without bound. Diagnose and respond.',
      back: 'Consumers can’t keep up: scale consumers, batch processing, or shed/deprioritize work. Also alert on AGE of oldest message, not just depth — depth lies when throughput is high.',
      difficulty: 'hard',
    },
  ],
  'event-driven-architecture': [
    {
      front: 'Event notification vs event sourcing?',
      back: 'Notification: events announce changes; state lives in tables. Sourcing: the append-only event log IS the state; current state = replay/projection. Sourcing buys audit + time travel at machinery cost.',
      difficulty: 'easy',
    },
    {
      front: 'What is CQRS in one line?',
      back: 'Separate the write model (commands, invariants) from read models (denormalized projections per query shape) — usually connected by events.',
      difficulty: 'easy',
    },
    {
      front: 'How do you get ordering guarantees from a partitioned event bus?',
      back: 'Order is guaranteed only WITHIN a partition: key by entity (order_id) so each entity’s events serialize. Cross-partition: sequence numbers/versions on events.',
      difficulty: 'medium',
    },
    {
      front: 'How do consumers handle duplicate event deliveries?',
      back: 'Idempotent handlers: track processed event IDs, or make the effect naturally idempotent (set status vs increment). At-least-once is the realistic contract.',
      difficulty: 'medium',
    },
    {
      front: 'The classic operational pitfall of EDA — and the tooling answer?',
      back: 'Invisible flows: "who reacts to OrderPlaced?" is scattered. Answer: correlation IDs on every event, distributed tracing across consumers, and an event catalog/schema registry.',
      difficulty: 'hard',
    },
  ],
  'distributed-transactions': [
    {
      front: 'Why is 2PC avoided between microservices?',
      back: 'The coordinator is a blocking SPOF: participants hold locks awaiting its verdict. One stall freezes everyone — unacceptable across independently-operated services.',
      difficulty: 'easy',
    },
    {
      front: 'Define a saga.',
      back: 'A sequence of LOCAL transactions, each with a compensating action to undo it if a later step fails. Trades isolation for availability.',
      difficulty: 'easy',
    },
    {
      front: 'Choreography vs orchestration?',
      back: 'Choreography: services react to events, no central brain — loose but implicit flow. Orchestration: a coordinator drives steps — visible, debuggable, one more service to run.',
      difficulty: 'medium',
    },
    {
      front: 'Why is a compensating transaction NOT a rollback?',
      back: 'It’s a forward business action with reverse effect (refund, release) — the intermediate state was visible, and some effects (emails) can’t be unsent. Design compensations as first-class operations.',
      difficulty: 'medium',
    },
    {
      front: 'Payment call times out mid-saga — the robust handling?',
      back: 'Timeout ≠ failure. Idempotency keys make retries safe; a status-check/reconciliation step resolves the ambiguity. Never blind-retry a non-idempotent charge.',
      difficulty: 'hard',
    },
  ],
  'api-gateway-patterns': [
    {
      front: 'API gateway vs reverse proxy?',
      back: 'A gateway is a reverse proxy that UNDERSTANDS your API: token validation, per-key rate limits, transformation, aggregation — one front door over many services.',
      difficulty: 'easy',
    },
    {
      front: 'What is the BFF pattern?',
      back: 'A dedicated Backend-for-Frontend per client type (mobile, web) — each shapes/aggregates responses for its client instead of one generic gateway serving all badly.',
      difficulty: 'easy',
    },
    {
      front: 'Which concerns belong at the gateway vs in services?',
      back: 'Gateway: cross-cutting transport — TLS, authN, rate limits, CORS, logging. Services: ALL business logic. Gateways that absorb business rules become mini-monoliths.',
      difficulty: 'medium',
    },
    {
      front: 'Why does a chatty mobile screen need gateway aggregation?',
      back: '4 services × 100ms mobile RTT = slow screens, 4× auth overhead, and clients coupled to internal topology. One /home aggregate fixes latency and hides structure.',
      difficulty: 'medium',
    },
    {
      front:
        'The gateway is now your front door — what operational duties follow?',
      back: 'It’s a SPOF: run a stateless, horizontally-scaled fleet behind an LB; capacity-plan for ALL traffic; keep config versioned/canaried; watch p99 added latency.',
      difficulty: 'hard',
    },
  ],
  'graphql-grpc-protocols': [
    {
      front: 'GraphQL’s core win and core cost?',
      back: 'Win: clients fetch exactly the fields they need in one round trip. Cost: server complexity — resolvers, N+1 control (dataloaders), query cost limiting, weaker URL caching.',
      difficulty: 'easy',
    },
    {
      front: 'Why is gRPC the internal-mesh default?',
      back: 'Protobuf (compact binary) + HTTP/2 (multiplexing, streaming) + generated typed clients = fast, contract-checked service-to-service calls.',
      difficulty: 'easy',
    },
    {
      front: 'The cardinal rule of Protobuf schema evolution?',
      back: 'Field NUMBERS are the wire format: add new numbers, reserve removed ones, NEVER renumber/reuse — old clients would silently mis-decode.',
      difficulty: 'medium',
    },
    {
      front: 'Why is HTTP caching harder with GraphQL?',
      back: 'Everything POSTs to one /graphql endpoint — URL-keyed caches (CDN/browser) see nothing cacheable. Mitigations: client normalized caches, persisted queries (GET-able hashes).',
      difficulty: 'medium',
    },
    {
      front:
        'Protocol selection heuristic: public API / internal mesh / product UI?',
      back: 'REST for strangers (universal tooling), gRPC where you own both ends (perf + contracts), GraphQL for fast-evolving client-driven UIs. Mixing within one system is normal.',
      difficulty: 'hard',
    },
  ],
  'rate-limiting-backpressure': [
    {
      front: 'How does token bucket work?',
      back: 'Tokens refill at rate R up to capacity C; each request spends one. Idle time banks burst allowance (≤C); sustained rate caps at R. Burst-friendly by design.',
      difficulty: 'easy',
    },
    {
      front: 'The fixed-window edge problem?',
      back: '100/min resetting at :00 allows 100 at 0:59 + 100 at 1:01 — ~2× burst at boundaries. Sliding windows measure the trailing interval instead.',
      difficulty: 'easy',
    },
    {
      front: 'What should a rate-limited response look like?',
      back: 'HTTP 429 + Retry-After (+ X-RateLimit-Remaining headers). Clients back off precisely; silent drops and 500s cause retry storms.',
      difficulty: 'medium',
    },
    {
      front: 'Walk the circuit breaker states.',
      back: 'Closed (normal) → failures exceed threshold → Open (fail fast, no calls) → cooldown → Half-Open (probe requests) → success closes / failure reopens. Protects both caller and struggling callee.',
      difficulty: 'medium',
    },
    {
      front: 'Define backpressure and its mechanisms.',
      back: 'Refusing to accept work faster than you can process — propagating pressure upstream: bounded queues, 429/shed-load, dropping low-priority work, slowing producers. Partial, predictable failure beats collapse.',
      difficulty: 'hard',
    },
  ],
  'real-time-systems': [
    {
      front: 'WebSockets vs SSE vs long-polling — one line each.',
      back: 'WebSockets: bidirectional persistent socket (chat, games). SSE: server→client over plain HTTP, auto-reconnect (feeds, AI streams). Long-poll: hold request until data — works anywhere, inefficient.',
      difficulty: 'easy',
    },
    {
      front: 'Why prefer SSE when data flows one way?',
      back: 'It’s plain HTTP: survives proxies/firewalls, auto-reconnects with Last-Event-ID, no protocol upgrade — all the push with a fraction of WebSocket’s operational cost.',
      difficulty: 'easy',
    },
    {
      front: 'What makes scaling WebSockets fundamentally different from HTTP?',
      back: 'Connections are stateful and pinned to nodes. You need a connection registry (user → node) or pub/sub broadcast layer, plus graceful drain on deploys.',
      difficulty: 'medium',
    },
    {
      front: 'How is message ordering correctly established?',
      back: 'Server-side per-conversation sequence numbers — never client clocks (skew). Clients render by sequence; server receive time is at best a tiebreaker.',
      difficulty: 'medium',
    },
    {
      front: 'Design presence for 500k concurrent users.',
      back: 'Heartbeats into TTL-keyed entries (Redis): missed beats auto-expire to offline (self-healing). Scope/batch status broadcasts to interested viewers — naive broadcast is O(n²).',
      difficulty: 'hard',
    },
  ],
  'search-systems': [
    {
      front: 'What is an inverted index?',
      back: 'term → list of documents containing it. Queries intersect/union posting lists instead of scanning documents — the core of all full-text search.',
      difficulty: 'easy',
    },
    {
      front: 'Why does SQL LIKE %term% fail as search?',
      back: 'Leading wildcard = full table scan (B-trees index from the left). And no ranking, stemming, or typo tolerance — users expect all three.',
      difficulty: 'easy',
    },
    {
      front: 'What does the analyzer pipeline do at index time?',
      back: 'Tokenize → lowercase → remove stopwords → stem ("running"→"run") → store. The same analysis applies to queries so "Running!" matches "runs".',
      difficulty: 'medium',
    },
    {
      front: 'TF-IDF/BM25 intuition?',
      back: 'Score ∝ term frequency in THIS doc × rarity across ALL docs. Common words are noise; rare matched terms are signal. Modern ranking layers recency/popularity/personalization on top.',
      difficulty: 'medium',
    },
    {
      front: 'How does autocomplete hit <50ms per keystroke?',
      back: 'Prefix structures (tries / edge-ngram indexes) over popularity-ranked queries + aggressive caching of hot prefixes + debouncing. Never a DB LIKE per keystroke.',
      difficulty: 'hard',
    },
  ],
  'containers-orchestration': [
    {
      front: 'Containers vs VMs?',
      back: 'Containers share the host kernel: millisecond starts, MB-scale, high density. VMs boot a full OS on a hypervisor: stronger isolation, GB-scale. Different trust boundaries.',
      difficulty: 'easy',
    },
    {
      front: 'Why does Dockerfile instruction ORDER matter?',
      back: 'Layer caching invalidates top-down. Copy package manifests + install deps BEFORE copying code → code edits rebuild in seconds, not minutes.',
      difficulty: 'easy',
    },
    {
      front: 'Deployment / Pod / Service — the relationship?',
      back: 'Deployment keeps N replica Pods alive and manages rollouts; Pods are the ephemeral running units; a Service is the stable VIP/DNS that load-balances to healthy Pods.',
      difficulty: 'medium',
    },
    {
      front: 'Liveness vs readiness probes?',
      back: 'Liveness: "restart me if stuck." Readiness: "only send traffic when I can serve." Rolling updates depend on readiness; conflating them causes restart storms or premature traffic.',
      difficulty: 'medium',
    },
    {
      front: 'What does "declarative + reconciliation" mean in Kubernetes?',
      back: 'You declare desired state (replicas: 5); controllers continuously reconcile reality toward it. Node dies → controller notices 3≠5 → starts 2. Self-healing is the loop, not a feature.',
      difficulty: 'hard',
    },
  ],
  'cicd-deployment-strategies': [
    {
      front: 'CI vs CD?',
      back: 'CI: every change builds + tests automatically. CD: every green build can (or does) deploy through staging to production. One pipeline: commit → build → test → deploy.',
      difficulty: 'easy',
    },
    {
      front: 'Blue-green vs canary?',
      back: 'Blue-green: two full environments, atomic switch, instant rollback, 2× infra during swap. Canary: shift 1%→10%→100% gated on metrics — bad releases hurt few users.',
      difficulty: 'easy',
    },
    {
      front: 'How do feature flags change deploy vs release?',
      back: 'Deploy code dark (flag off) anytime; release by flipping the flag per cohort — instantly reversible without redeploy. Budget for flag cleanup debt.',
      difficulty: 'medium',
    },
    {
      front: 'The immutable-artifact rollback rule?',
      back: 'Roll back by redeploying the PREVIOUS artifact — never rebuild from an old commit (dependency/build drift makes an untested "rollback"). Build once, promote everywhere.',
      difficulty: 'medium',
    },
    {
      front: 'Zero-downtime schema change pattern?',
      back: 'Expand → migrate → contract: add compatible column, deploy code handling both, backfill, then drop old — every step compatible with both code versions running during the roll.',
      difficulty: 'hard',
    },
  ],

  // ── Advanced ─────────────────────────────────────────────────────────
  'distributed-consensus': [
    {
      front: 'How does Raft elect a leader?',
      back: 'Follower misses heartbeats → election timeout (randomized) → becomes candidate, increments term, requests votes → MAJORITY elects it. Random timeouts prevent split votes.',
      difficulty: 'easy',
    },
    {
      front: 'Why does commitment require a majority?',
      back: 'Quorum intersection: any two majorities share ≥1 node, so a committed entry is always known to any future leader. This is consensus safety in one sentence.',
      difficulty: 'medium',
    },
    {
      front:
        'How many failures does a 5-node cluster tolerate, and what happens beyond?',
      back: 'Two (3/5 still a quorum). Lose a third → no quorum → cluster goes read-only rather than risk split-brain. N tolerates floor((N−1)/2).',
      difficulty: 'easy',
    },
    {
      front: 'Raft vs Paxos — why did Raft win adoption?',
      back: 'Equivalent guarantees, but Raft was designed for understandability: strong leader, terms, clean decomposition. etcd, Consul, CockroachDB chose implementability.',
      difficulty: 'medium',
    },
    {
      front: 'What belongs INSIDE a consensus store — and what doesn’t?',
      back: 'Small, critical, must-never-fork state: leader election, locks, membership, config (Kubernetes runs on etcd). NOT bulk data — consensus is expensive per op.',
      difficulty: 'hard',
    },
  ],
  'consistent-hashing': [
    {
      front: 'What breaks with hash % N when N changes?',
      back: 'Nearly all keys remap (≈80% going 4→5 nodes) — a full cache wipe and DB stampede from one scaling event.',
      difficulty: 'easy',
    },
    {
      front: 'How does the hash ring fix it?',
      back: 'Nodes and keys hash onto a ring; a key belongs to the first node clockwise. Adding a node moves only ~1/N of keys — the arc it claims.',
      difficulty: 'easy',
    },
    {
      front: 'Why virtual nodes?',
      back: 'Few physical nodes land lumpily on the ring. 100–500 vnodes each: load evens statistically, and a dead node’s keys scatter across ALL survivors instead of dumping on one neighbor.',
      difficulty: 'medium',
    },
    {
      front: 'Does consistent hashing solve hot keys?',
      back: 'No — it balances key DISTRIBUTION, not key TRAFFIC. One celebrity key still lands on one node. Fix hot keys with replication of the key, client caching, or key-splitting.',
      difficulty: 'medium',
    },
    {
      front: 'Where does consistent hashing run in production?',
      back: 'Dynamo/Cassandra token rings, memcached client libraries (Ketama), distributed object stores — anywhere "which node owns this key?" must survive membership churn.',
      difficulty: 'hard',
    },
  ],
  'multi-region-architecture': [
    {
      front: 'Active-active vs active-passive?',
      back: 'Active-active: all regions serve (low latency, instant failover) but concurrent writes conflict. Active-passive: one writer region, standby elsewhere — simpler, slower failover, idle capacity.',
      difficulty: 'easy',
    },
    {
      front: 'Why is last-write-wins dangerous?',
      back: 'It silently discards a legitimate concurrent update, and clock skew can crown the wrong "last". Alternatives: CRDTs, app-level merge, or region-pinning writes per entity.',
      difficulty: 'medium',
    },
    {
      front: 'How is data residency (EU data stays in EU) architected?',
      back: 'Make home-region a partition key: route users to their region; personal data replicates only within it; only aggregates cross borders. Retrofit is brutal — design it in.',
      difficulty: 'medium',
    },
    {
      front: 'Sync vs async cross-region replication?',
      back: 'Sync: RPO=0 but every write pays inter-region latency (~50–150ms). Async: fast writes, lose the last seconds on disaster. Choose per data class: money sync, telemetry async.',
      difficulty: 'medium',
    },
    {
      front: 'How does global traffic reach the right region — and fail over?',
      back: 'GeoDNS/latency routing or anycast, with health checks evicting sick regions. DNS TTLs bound failover speed — anycast cuts over fastest.',
      difficulty: 'hard',
    },
  ],
  'stream-processing': [
    {
      front: 'What do Kafka partitions buy you?',
      back: 'Parallelism (consumed independently) AND ordering (guaranteed within a partition — key by entity). Cross-partition order does not exist; design around it.',
      difficulty: 'easy',
    },
    {
      front: '4 consumers, 8 partitions, one group — who reads what?',
      back: 'Each consumer owns 2 partitions; the group processes each message once. Consumers beyond partition count idle. Another GROUP gets its own full copy.',
      difficulty: 'easy',
    },
    {
      front: 'Event time vs processing time — and why watermarks?',
      back: 'Events arrive late/out-of-order; watermarks declare "everything older than T has likely arrived" so event-time windows can close. Late stragglers: drop or emit corrections.',
      difficulty: 'medium',
    },
    {
      front: 'What does "exactly-once" really mean in streaming?',
      back: 'Effectively-once: at-least-once delivery + idempotent/transactional sinks (dedupe by event ID, Kafka transactions). Always ask WHERE the dedupe happens.',
      difficulty: 'medium',
    },
    {
      front: 'Tumbling vs sliding vs session windows?',
      back: 'Tumbling: disjoint fixed blocks (hourly totals). Sliding: overlapping (last hour, every 5 min). Session: activity-gap-driven (user sessions). Pick by the question being asked.',
      difficulty: 'hard',
    },
  ],
  'service-mesh-observability': [
    {
      front: 'What does a service mesh provide, and how?',
      back: 'Sidecar proxies on every pod handle inter-service traffic: mTLS, retries/timeouts, traffic splitting, telemetry — no app code changes. Cost: ops complexity + per-hop latency.',
      difficulty: 'easy',
    },
    {
      front: 'What links spans into one distributed trace?',
      back: 'Propagated trace context (trace ID + parent span) in headers across EVERY hop (W3C traceparent / OpenTelemetry). One non-propagating service breaks the chain.',
      difficulty: 'easy',
    },
    {
      front: 'RED vs USE metrics?',
      back: 'RED for services: Rate, Errors, Duration (p99!). USE for resources: Utilization, Saturation, Errors. Dashboard RED per service as the default.',
      difficulty: 'medium',
    },
    {
      front: 'What does mTLS add over TLS?',
      back: 'BOTH sides prove identity via certificates — service identity becomes cryptographic, not network-positional. Meshes automate cert issuance/rotation, making zero-trust east-west traffic practical.',
      difficulty: 'medium',
    },
    {
      front: 'Average latency 80ms, p99 4s — what story does that tell?',
      back: '1% of requests are pathologically slow (GC, lock contention, slow shard, cold cache). Users live in the tail — SLOs are written on percentiles, not means.',
      difficulty: 'hard',
    },
  ],
  'serverless-faas': [
    {
      front: 'Define the FaaS model and its three big constraints.',
      back: 'Event-triggered, platform-managed, scale-to-zero functions billed per use. Constraints: no in-memory state across calls, execution time limits, cold starts.',
      difficulty: 'easy',
    },
    {
      front: 'What causes cold starts and what mitigates them?',
      back: 'Idle instances are reclaimed; the next call pays runtime init. Mitigate: provisioned concurrency, lighter runtimes/bundles, keeping connections outside the handler, steady traffic.',
      difficulty: 'easy',
    },
    {
      front:
        'Why orchestrate with Step Functions instead of chaining function calls?',
      back: 'Chained calls stack timeouts, lose state on failure, hide the flow. A durable state machine holds retries, branching, and resumability OUTSIDE the functions.',
      difficulty: 'medium',
    },
    {
      front: 'When does serverless cost MORE than servers?',
      back: 'Sustained heavy 24/7 load — per-invocation pricing beats idle servers but loses to right-sized always-on compute at constant saturation. The crossover comes early.',
      difficulty: 'medium',
    },
    {
      front: 'Best-fit vs worst-fit workloads?',
      back: 'Best: bursty, stateless, event-shaped (image resize, webhooks, nightly jobs). Worst: long-lived connections and in-memory state (WebSocket servers, stateful games).',
      difficulty: 'hard',
    },
  ],
  'data-pipelines-etl': [
    {
      front: 'Batch vs streaming — the deciding question?',
      back: 'Required freshness. Daily finance report → batch (simple, cheap, reprocessable). Fraud detection → streaming (fresh, but windowing/late-data complexity).',
      difficulty: 'easy',
    },
    {
      front: 'ETL vs ELT — what flipped and why?',
      back: 'Cheap warehouses made it smart to Load raw first, Transform inside (SQL/dbt). Raw data stays re-transformable — transform bugs are no longer permanent.',
      difficulty: 'easy',
    },
    {
      front:
        'Why must pipeline tasks be idempotent, and the standard patterns?',
      back: 'Retries/backfills are normal. Patterns: overwrite-partition not append, MERGE/upsert by key, deterministic output per (task, date). Run twice → same result.',
      difficulty: 'medium',
    },
    {
      front: 'What does a schema registry prevent?',
      back: 'Producer renames a field → consumers silently read nulls for a week. The registry rejects incompatible changes at publish time — loud failure instead of silent corruption.',
      difficulty: 'medium',
    },
    {
      front: 'What turns "the job succeeded" into "the data is correct"?',
      back: 'Data-quality gates as pipeline steps: row counts vs expectations, null/range/freshness checks (dbt tests / Great Expectations) that fail loudly and block publication.',
      difficulty: 'hard',
    },
  ],
  'security-zero-trust': [
    {
      front: 'Zero trust in one sentence?',
      back: '"Never trust, always verify": network location grants nothing — every request is authenticated, authorized, and encrypted, with device posture in the decision.',
      difficulty: 'easy',
    },
    {
      front: 'What does encryption at rest defend against that TLS doesn’t?',
      back: 'Stolen disks, snapshots, backups read offline. TLS guards data in motion; at-rest guards data sitting. Neither guards data in use — that’s access control.',
      difficulty: 'easy',
    },
    {
      front: 'Why a vault/KMS over env-var secrets?',
      back: 'Central rotation, audit logs, fine-grained access, short-lived dynamic credentials. Env/config secrets leak via repos/logs/snapshots and rot unrotated for years.',
      difficulty: 'medium',
    },
    {
      front: 'Least privilege — and its blast-radius logic?',
      back: 'Every identity gets the MINIMUM permissions needed, so any single compromise is bounded. The read-only service with admin creds turns a small breach total.',
      difficulty: 'medium',
    },
    {
      front: 'How does compliance (SOC 2) change architecture?',
      back: 'Controls must be provable: audit trails of access, enforced encryption, access reviews, retention/deletion mechanics. "We promise" must become "the system enforces and logs it."',
      difficulty: 'hard',
    },
  ],
  'disaster-recovery-ha': [
    {
      front: 'RTO vs RPO?',
      back: 'RTO: how long until restored (downtime budget). RPO: how much recent data you may lose (replication/backup frequency). Priced separately.',
      difficulty: 'easy',
    },
    {
      front: 'Downtime budgets: 99.9% vs 99.99% per year?',
      back: '~8.8 hours vs ~53 minutes. Each nine cuts the budget 10× and roughly squares the engineering effort.',
      difficulty: 'easy',
    },
    {
      front: 'Why does a 5-minute RTO force automated failover?',
      back: 'Paging + assessing + runbooks consume 15–60 min. Detection + scripted promotion + traffic shift must run humanless — guarded against false positives by quorum-based detection.',
      difficulty: 'medium',
    },
    {
      front: 'The 3-2-1 backup rule?',
      back: '3 copies, 2 different media/systems, 1 offsite — ideally immutable/offline (ransomware hunts backups). Diversity defeats correlated failure.',
      difficulty: 'medium',
    },
    {
      front: 'Why must restores be drilled, not assumed?',
      back: 'Untested backups fail routinely — wrong scope, missing keys, impossible duration (GitLab 2017). Drilling measures your REAL RTO and proves integrity.',
      difficulty: 'hard',
    },
  ],
  'cost-optimization-finops': [
    {
      front: 'The 1 req/s ≈ ?/month estimation anchor?',
      back: '≈2.6M requests/month (86,400 s/day × 30). Turns per-million pricing into instant monthly numbers — memorize it for capacity/cost interviews.',
      difficulty: 'easy',
    },
    {
      front: 'Spot instances: discount, catch, fit?',
      back: '60–90% off; reclaimable with minutes notice. Fit: stateless, checkpointable work (batch, CI, rendering). Never primary databases. Mix with on-demand baseline.',
      difficulty: 'easy',
    },
    {
      front: 'How does storage tiering save money — and backfire?',
      back: 'Match access frequency to storage class via lifecycle rules; archive ≈1/20th the price. Backfires when frequently-read data lands in retrieval-charged slow tiers.',
      difficulty: 'medium',
    },
    {
      front: 'The three silent bill killers?',
      back: 'Cross-AZ/egress transfer (chatty microservices), idle/oversized instances (8% CPU = 90% idle tax), orphaned resources (unattached volumes, forgotten snapshots/clusters).',
      difficulty: 'medium',
    },
    {
      front: 'Right-sizing methodology?',
      back: 'Measure p95 utilization → size with headroom → autoscale for peaks → reserved/savings plans for the steady baseline → monthly orphan sweep with tagging + anomaly alerts.',
      difficulty: 'hard',
    },
  ],
  'chaos-engineering': [
    {
      front: 'Chaos engineering in one sentence?',
      back: 'Controlled failure-injection experiments testing resilience hypotheses ("node death is invisible to users") with steady-state metrics, bounded blast radius, and an abort switch.',
      difficulty: 'easy',
    },
    {
      front: 'Why production (eventually), not just staging?',
      back: 'Staging never matches prod’s scale, data, config, and traffic — the failure modes that matter often exist only in prod. Graduate carefully with small blast radii.',
      difficulty: 'medium',
    },
    {
      front: 'The canonical first experiment?',
      back: 'Kill one instance of a replicated service; verify traffic reroutes, replacement spawns, zero user errors. Tests the redundancy you already claim to have.',
      difficulty: 'easy',
    },
    {
      front: 'Why is injected LATENCY often worse than death?',
      back: 'Dead deps fail fast; SLOW deps hold threads/connection pools hostage and cascade backpressure. Latency tests expose missing timeouts and pool limits kill-tests never touch.',
      difficulty: 'medium',
    },
    {
      front: 'What does a game day test that tooling cannot?',
      back: 'The human half: runbooks, alert quality, paging, ownership, coordination. Incidents are sociotechnical — rehearse before a 3am page grades you.',
      difficulty: 'hard',
    },
  ],
  'system-design-case-studies': [
    {
      front: 'URL shortener: the code-generation insight?',
      back: 'Range-allocated counter + base62 = collision-free by construction. Hashing needs check-and-retry on every write. Remove the problem; don’t handle it.',
      difficulty: 'easy',
    },
    {
      front: 'News feed: the celebrity hybrid?',
      back: 'Fan-out-on-write for normal users (precomputed timelines), fan-out-on-read for celebrities (merge at request) — avoiding millions of writes per celebrity post.',
      difficulty: 'medium',
    },
    {
      front: 'Ride matching: the spatial trick?',
      back: 'Geo-index driver locations (geohash/quadtree/H3): query = rider’s cell + neighbors → thousands of candidates, not millions. Every location feature rests on this.',
      difficulty: 'medium',
    },
    {
      front: 'The correct OPENING of any design answer?',
      back: 'Requirements + scale estimates first: users, QPS, read/write ratio, storage, latency targets. The numbers decide the architecture; boxes before numbers are decoration.',
      difficulty: 'easy',
    },
    {
      front: 'The cross-cutting meta-lesson of all case studies?',
      back: 'Find the dominant access pattern and optimize the architecture around IT, accepting explicit tradeoffs elsewhere. The graded skill is deriving design from workload — aloud.',
      difficulty: 'hard',
    },
  ],
};
