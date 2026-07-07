import type { SdTopicQuiz } from './sd-quiz-bank.config';

/**
 * Curated post-lesson quizzes — SYSTEM_DESIGN intermediate topics.
 * 5 questions per topic, written against each topic's learning objectives.
 */
export const SD_INTERMEDIATE_QUIZZES: SdTopicQuiz[] = [
  {
    topicSlug: 'cap-theorem',
    phase: 2,
    questions: [
      {
        question: 'What does the CAP theorem actually state?',
        type: 'MCQ',
        options: [
          'You can never have consistency in a distributed system',
          'During a network partition, a distributed system must choose between consistency and availability',
          'You always pick exactly two of three properties at design time, forever',
          'CAP only applies to SQL databases',
        ],
        correctAnswer:
          'During a network partition, a distributed system must choose between consistency and availability',
        explanation:
          'The precise statement: WHEN a partition happens (and in real networks, it will), you choose C (refuse/delay some requests to stay correct) or A (keep serving, possibly stale). Without a partition you can have both — the choice is per-partition-event, not a permanent menu.',
        order: 0,
      },
      {
        question:
          'A bank transfer system during a network partition should typically choose…',
        type: 'MCQ',
        options: [
          'Availability — keep accepting transfers on both sides of the partition',
          'Consistency — reject or delay operations rather than risk double-spending',
          'Neither — shut down permanently',
          'CAP does not apply to banks',
        ],
        correctAnswer:
          'Consistency — reject or delay operations rather than risk double-spending',
        explanation:
          'Money demands CP behavior: serving stale balances on both sides of a partition lets the same dollars be spent twice. "Sorry, try again shortly" is far cheaper than reconciling double-spends.',
        order: 1,
      },
      {
        question:
          'Which pairing of databases to CAP behavior is broadly correct (in their default configurations)?',
        type: 'MCQ',
        options: [
          'etcd/ZooKeeper lean CP; Cassandra/DynamoDB(-style) lean AP',
          'All SQL databases are AP; all NoSQL are CP',
          'Redis is CP; PostgreSQL is AP',
          'Every database is CA',
        ],
        correctAnswer:
          'etcd/ZooKeeper lean CP; Cassandra/DynamoDB(-style) lean AP',
        explanation:
          'Consensus stores (etcd, ZooKeeper) refuse writes without a quorum — consistency first. Dynamo-style stores (Cassandra) keep accepting writes on both sides and reconcile later — availability first (and tunable per query).',
        order: 2,
      },
      {
        question:
          'Eventual consistency means replicas may disagree temporarily but converge once updates stop propagating.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'That’s the contract: reads may be stale for a window (usually milliseconds to seconds), but all replicas converge to the same state. Design question: can your feature tolerate that window? Likes: yes. Account balances: no.',
        order: 3,
      },
      {
        question:
          'Why is "CA" (consistent + available, no partition tolerance) not a real option for distributed systems?',
        type: 'MCQ',
        options: [
          'It is — most systems are CA',
          'Because network partitions are not optional in real networks; you cannot choose to never have them',
          'Because CA requires quantum networking',
          'Because consistency and availability are the same thing',
        ],
        correctAnswer:
          'Because network partitions are not optional in real networks; you cannot choose to never have them',
        explanation:
          'Switches fail, cables get cut, GC pauses mimic partitions. P is a fact of life, not a preference — so the real engineering question is only: when P happens, do you give up C or A?',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'database-sharding-replication',
    phase: 2,
    questions: [
      {
        question: 'What is the difference between replication and sharding?',
        type: 'MCQ',
        options: [
          'They are the same thing',
          'Replication copies the SAME data to multiple nodes; sharding splits DIFFERENT data across nodes',
          'Replication is for NoSQL only',
          'Sharding copies data for backup purposes',
        ],
        correctAnswer:
          'Replication copies the SAME data to multiple nodes; sharding splits DIFFERENT data across nodes',
        explanation:
          'Replication = redundancy: scales reads and survives node loss. Sharding = partitioning: scales writes and total data volume. Real systems combine both — each shard has its own replicas.',
        order: 0,
      },
      {
        question:
          'Hash-based sharding (shard = hash(user_id) % N) gives you even distribution but makes which operation painful?',
        type: 'MCQ',
        options: [
          'Looking up a single user by ID',
          'Range queries (e.g. "all users created last week") — they must hit every shard',
          'Inserting new users',
          'Counting rows on one shard',
        ],
        correctAnswer:
          'Range queries (e.g. "all users created last week") — they must hit every shard',
        explanation:
          'Hashing destroys ordering: adjacent keys scatter across shards. Point lookups are perfect (one shard), but ranges become scatter-gather across all N. Range sharding has the opposite tradeoff (great ranges, hotspot risk).',
        order: 1,
      },
      {
        question:
          'In leader-follower replication with asynchronous replication, what is the classic read-after-write anomaly?',
        type: 'MCQ',
        options: [
          'Writes are lost permanently',
          'A user writes to the leader, then reads from a lagging follower and doesn’t see their own write',
          'Followers reject all reads',
          'The leader serves stale data',
        ],
        correctAnswer:
          'A user writes to the leader, then reads from a lagging follower and doesn’t see their own write',
        explanation:
          '"I posted a comment and it vanished!" Async followers lag by milliseconds-to-seconds. Fixes: read-your-own-writes routing (recent writers read the leader), or session-pinned consistency.',
        order: 2,
      },
      {
        question:
          'Multi-leader replication’s fundamental new problem (vs single-leader) is write conflicts that need resolution.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Two leaders can accept conflicting writes to the same row concurrently. Now you need conflict resolution: last-write-wins (lossy!), CRDTs, or app-level merge. Single-leader avoids this by serializing writes through one node.',
        order: 3,
      },
      {
        question:
          'You sharded orders by customer_id. A new analytics query needs revenue per PRODUCT across all customers. What is the honest answer?',
        type: 'MCQ',
        options: [
          'The query is impossible now',
          'It becomes a scatter-gather across all shards (or a job for a separate analytics store fed by the shards)',
          'It runs on one shard like before',
          'Resharding by product_id fixes everything with no cost',
        ],
        correctAnswer:
          'It becomes a scatter-gather across all shards (or a job for a separate analytics store fed by the shards)',
        explanation:
          'Cross-shard aggregation is sharding’s tax: query every shard and merge, or stream changes into a warehouse/OLAP store built for cross-cutting queries. Choosing the shard key means choosing which queries stay cheap.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'message-queues',
    phase: 2,
    questions: [
      {
        question:
          'What is the primary architectural benefit of putting a queue between a producer and consumer?',
        type: 'MCQ',
        options: [
          'It makes requests faster end-to-end',
          'Decoupling: producer and consumer scale, deploy, and fail independently; bursts are absorbed by the buffer',
          'It encrypts the messages',
          'It removes the need for a database',
        ],
        correctAnswer:
          'Decoupling: producer and consumer scale, deploy, and fail independently; bursts are absorbed by the buffer',
        explanation:
          'The producer doesn’t care if the consumer is slow, deploying, or down — work waits durably in the queue. Spikes get smoothed instead of overwhelming downstream. The cost: eventual processing, not instant.',
        order: 0,
      },
      {
        question:
          'Point-to-point vs publish-subscribe: which statement is correct?',
        type: 'MCQ',
        options: [
          'Point-to-point: each message is processed by ONE consumer; pub/sub: each message is delivered to ALL subscribers',
          'They are identical',
          'Pub/sub guarantees ordering; point-to-point does not',
          'Point-to-point requires Kafka',
        ],
        correctAnswer:
          'Point-to-point: each message is processed by ONE consumer; pub/sub: each message is delivered to ALL subscribers',
        explanation:
          'Work queues (point-to-point) distribute jobs: one worker takes each task. Pub/sub broadcasts events: the order-placed event goes to email AND analytics AND inventory. Choosing wrong gives duplicate work or missed events.',
        order: 1,
      },
      {
        question: 'Why must queue consumers be IDEMPOTENT?',
        type: 'MCQ',
        options: [
          'To process messages faster',
          'Because at-least-once delivery means the same message can arrive twice (e.g. consumer crashed after processing but before acking)',
          'Because queues randomly duplicate data for fun',
          'Idempotency is optional with any modern broker',
        ],
        correctAnswer:
          'Because at-least-once delivery means the same message can arrive twice (e.g. consumer crashed after processing but before acking)',
        explanation:
          'Crash between "processed" and "acknowledged" → redelivery. If processing twice charges a card twice, you have a bug. Fix: dedupe by message/idempotency key, or make operations naturally idempotent (set vs increment).',
        order: 2,
      },
      {
        question:
          'A dead-letter queue (DLQ) is where messages go after repeatedly failing processing, so they don’t block the main queue forever.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Poison messages (malformed, triggering bugs) would otherwise retry infinitely, clogging the queue and burning compute. After N attempts → DLQ + alert; engineers inspect, fix, and optionally replay.',
        order: 3,
      },
      {
        question:
          'Checkout must respond in 200ms, but sending the confirmation email takes 2s. Correct design?',
        type: 'MCQ',
        options: [
          'Send the email synchronously and accept slow checkouts',
          'Write the order, enqueue a send-email job, respond immediately; a worker sends the email asynchronously',
          'Skip the email',
          'Make the database send the email',
        ],
        correctAnswer:
          'Write the order, enqueue a send-email job, respond immediately; a worker sends the email asynchronously',
        explanation:
          'The user needs the ORDER confirmed, not the SMTP handshake. Queue the slow side effect; the response stays fast, email sending retries safely on failure, and Black Friday bursts just deepen the queue briefly.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'event-driven-architecture',
    phase: 2,
    questions: [
      {
        question:
          'Event notification vs event sourcing — what is the difference?',
        type: 'MCQ',
        options: [
          'They are synonyms',
          'Notification: events ANNOUNCE changes (state lives elsewhere); sourcing: the event log IS the state — current state is derived by replay',
          'Sourcing is only for frontend apps',
          'Notification requires Kafka; sourcing requires RabbitMQ',
        ],
        correctAnswer:
          'Notification: events ANNOUNCE changes (state lives elsewhere); sourcing: the event log IS the state — current state is derived by replay',
        explanation:
          'With notification, "OrderPlaced" tells others to react, but the orders table is the truth. With sourcing, the append-only sequence of events is the truth — you get a perfect audit trail and time travel, at the cost of replay/projection machinery.',
        order: 0,
      },
      {
        question: 'In CQRS, why separate the write model from read models?',
        type: 'MCQ',
        options: [
          'To double the database bill',
          'Writes and reads have different shapes and loads — commands validate business rules; each read model is denormalized for one query pattern',
          'Because SQL cannot do both reads and writes',
          'CQRS is required for all CRUD apps',
        ],
        correctAnswer:
          'Writes and reads have different shapes and loads — commands validate business rules; each read model is denormalized for one query pattern',
        explanation:
          'One normalized write model enforces invariants; many purpose-built projections serve dashboards, search, and lists without join gymnastics. Worth it when read/write shapes genuinely diverge — overkill for simple CRUD.',
        order: 1,
      },
      {
        question:
          'Two events for the same order arrive at a consumer out of order. What design property handles this?',
        type: 'MCQ',
        options: [
          'Luck',
          'Partition-key ordering (same key → same partition → in-order) plus versioned/timestamped events for cross-partition cases',
          'Sorting the database nightly',
          'Events can never arrive out of order',
        ],
        correctAnswer:
          'Partition-key ordering (same key → same partition → in-order) plus versioned/timestamped events for cross-partition cases',
        explanation:
          'Brokers like Kafka guarantee order only WITHIN a partition — so key by order_id to serialize each order’s events. Across partitions/topics, consumers use sequence numbers or versions to detect and reorder/reject stale updates.',
        order: 2,
      },
      {
        question:
          'An event store with replay capability lets you build a brand-new read model from historical events.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'That’s a superpower of keeping the log: invent a new projection next year and rebuild it from event #1 — as if it had existed all along. It’s also the recovery path when a projection bug corrupts a read model.',
        order: 3,
      },
      {
        question:
          'Which is the classic pitfall when ADOPTING event-driven architecture?',
        type: 'MCQ',
        options: [
          'Events make systems too fast',
          'Hidden coupling and "what happens when?" opacity — flows become hard to trace without correlation IDs and good tooling',
          'Events cannot cross service boundaries',
          'It requires a monolith',
        ],
        correctAnswer:
          'Hidden coupling and "what happens when?" opacity — flows become hard to trace without correlation IDs and good tooling',
        explanation:
          'In a request/response system the call graph is explicit. With events, "who reacts to OrderPlaced?" is scattered across consumers. Without correlation IDs, tracing, and an event catalog, debugging becomes archaeology.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'distributed-transactions',
    phase: 2,
    questions: [
      {
        question:
          'Why is two-phase commit (2PC) rarely used between microservices?',
        type: 'MCQ',
        options: [
          'It is too simple',
          'The coordinator is a blocking single point of failure — participants hold locks while waiting, so one stall freezes everyone',
          'It cannot guarantee atomicity',
          'It only works with NoSQL',
        ],
        correctAnswer:
          'The coordinator is a blocking single point of failure — participants hold locks while waiting, so one stall freezes everyone',
        explanation:
          '2PC gives atomicity but couples availability: if the coordinator dies between phases, participants sit locked in limbo. Across independently-operated services over flaky networks, that risk is usually unacceptable — hence sagas.',
        order: 0,
      },
      {
        question: 'What is a saga?',
        type: 'MCQ',
        options: [
          'A long-running database lock',
          'A sequence of local transactions, where each step has a COMPENSATING action to undo it if a later step fails',
          'A type of message queue',
          'A Kubernetes resource',
        ],
        correctAnswer:
          'A sequence of local transactions, where each step has a COMPENSATING action to undo it if a later step fails',
        explanation:
          'Instead of one distributed ACID transaction: reserve inventory → charge card → create shipment, each a local commit. If charging fails, run compensations backwards (release inventory). You trade isolation for availability.',
        order: 1,
      },
      {
        question:
          'Choreography vs orchestration sagas — which statement is correct?',
        type: 'MCQ',
        options: [
          'Choreography: services react to each other’s events with no central brain; orchestration: one coordinator tells each step what to do',
          'Orchestration has no single place to see the flow',
          'Choreography requires 2PC',
          'They are identical in operational complexity',
        ],
        correctAnswer:
          'Choreography: services react to each other’s events with no central brain; orchestration: one coordinator tells each step what to do',
        explanation:
          'Choreography is loosely coupled but the flow is implicit (scattered across consumers). Orchestration centralizes the logic — easier to see/debug/timeout, at the cost of an orchestrator service to run.',
        order: 2,
      },
      {
        question:
          'A compensating transaction restores business consistency but is not a literal database rollback.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'You can’t un-send an email or un-charge without a refund. Compensation is a forward action with reverse effect (refund, release, cancel) — and the intermediate state was briefly visible. Design compensations as first-class business operations.',
        order: 3,
      },
      {
        question:
          'Mid-saga, the payment service times out — you don’t know if the charge happened. The robust pattern is…',
        type: 'MCQ',
        options: [
          'Assume it failed and retry immediately',
          'Idempotency keys on the charge + a query/reconciliation step, so retries are safe and ambiguity is resolvable',
          'Assume it succeeded and ship',
          'Abort the entire system',
        ],
        correctAnswer:
          'Idempotency keys on the charge + a query/reconciliation step, so retries are safe and ambiguity is resolvable',
        explanation:
          'Timeout ≠ failure — the charge may have landed. With an idempotency key, retrying is safe (the processor dedupes); a status-check endpoint resolves unknown outcomes. This is why payment APIs are built around idempotency.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'api-gateway-patterns',
    phase: 2,
    questions: [
      {
        question:
          'What distinguishes an API gateway from a plain reverse proxy?',
        type: 'MCQ',
        options: [
          'Nothing — same software, same job',
          'A gateway adds API-level concerns: authentication, rate limiting per key, request transformation, and routing across many services',
          'Gateways only serve static files',
          'Reverse proxies are newer technology',
        ],
        correctAnswer:
          'A gateway adds API-level concerns: authentication, rate limiting per key, request transformation, and routing across many services',
        explanation:
          'A reverse proxy forwards traffic. A gateway UNDERSTANDS your API surface: validates tokens, enforces per-client quotas, aggregates/transforms, and presents one front door over many backend services.',
        order: 0,
      },
      {
        question: 'The Backend-for-Frontend (BFF) pattern means…',
        type: 'MCQ',
        options: [
          'One gateway shared identically by all client types',
          'A dedicated gateway/aggregation layer per client type (mobile BFF, web BFF), each shaping responses for that client’s needs',
          'Moving backend code into the frontend bundle',
          'A database per frontend',
        ],
        correctAnswer:
          'A dedicated gateway/aggregation layer per client type (mobile BFF, web BFF), each shaping responses for that client’s needs',
        explanation:
          'Mobile needs tiny payloads and batched calls; web wants rich data. One generic gateway serves both badly. A BFF per client type lets each team tailor aggregation without bloating a shared layer.',
        order: 1,
      },
      {
        question:
          'Which concerns belong AT the gateway rather than duplicated in every microservice?',
        type: 'MCQ',
        options: [
          'Business rules like "orders over $100 ship free"',
          'Cross-cutting concerns: TLS, token validation, rate limiting, CORS, request logging',
          'Database schema migrations',
          'Domain event processing',
        ],
        correctAnswer:
          'Cross-cutting concerns: TLS, token validation, rate limiting, CORS, request logging',
        explanation:
          'Implementing auth/limits/CORS in 30 services means 30 chances to get it wrong. Centralize transport-level cross-cutting concerns at the edge; keep BUSINESS logic in services. (Gateways that absorb business logic become mini-monoliths.)',
        order: 2,
      },
      {
        question:
          'An API gateway can become a single point of failure and must itself be replicated and load balanced.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'All traffic funnels through it — so it runs as a horizontally-scaled fleet behind a load balancer, stateless, with health checks. "Who watches the front door" is a real capacity-planning question.',
        order: 3,
      },
      {
        question:
          'A mobile home screen needs data from 4 services. Without a gateway/BFF aggregation endpoint, the cost is…',
        type: 'MCQ',
        options: [
          'Nothing — 4 calls are free',
          '4 sequential-ish round trips over mobile latency, 4× auth overhead, and client code coupled to internal service topology',
          'The app will not compile',
          'The services will crash',
        ],
        correctAnswer:
          '4 sequential-ish round trips over mobile latency, 4× auth overhead, and client code coupled to internal service topology',
        explanation:
          'On a 100ms-RTT mobile network, chatty APIs murder UX — and every client now knows your internal service layout (painful to refactor). One aggregated /home endpoint fixes latency AND hides topology.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'graphql-grpc-protocols',
    phase: 2,
    questions: [
      {
        question: 'GraphQL’s headline advantage over REST is…',
        type: 'MCQ',
        options: [
          'It is always faster',
          'Clients request exactly the fields they need in one round trip — no over-fetching or under-fetching',
          'It does not need a server',
          'It encrypts responses by default',
        ],
        correctAnswer:
          'Clients request exactly the fields they need in one round trip — no over-fetching or under-fetching',
        explanation:
          'REST endpoints return fixed shapes: too much (over-fetch) or too little, forcing follow-up calls (under-fetch). GraphQL lets the client compose one query for precisely its screen — at the cost of server-side complexity (resolvers, N+1 control, query cost limits).',
        order: 0,
      },
      {
        question:
          'Why is gRPC the common choice for internal service-to-service calls?',
        type: 'MCQ',
        options: [
          'Browsers support it natively',
          'Binary Protocol Buffers + HTTP/2 give compact payloads, low latency, streaming, and strongly-typed generated clients',
          'It requires no schema',
          'It is easier to debug with curl',
        ],
        correctAnswer:
          'Binary Protocol Buffers + HTTP/2 give compact payloads, low latency, streaming, and strongly-typed generated clients',
        explanation:
          'Protobuf encodes far smaller than JSON; HTTP/2 multiplexing and bidirectional streaming fit service mesh traffic; codegen catches contract breaks at compile time. The tradeoff: not browser-native, harder to poke by hand.',
        order: 1,
      },
      {
        question:
          'In Protocol Buffers, why must you never RENUMBER existing fields?',
        type: 'MCQ',
        options: [
          'Numbers are decorative',
          'Field numbers ARE the wire format — renumbering silently corrupts decoding between old and new versions',
          'It causes compile errors only',
          'Renumbering is required on every release',
        ],
        correctAnswer:
          'Field numbers ARE the wire format — renumbering silently corrupts decoding between old and new versions',
        explanation:
          'Protobuf encodes by field NUMBER, not name. Old clients decoding renumbered messages read wrong fields as wrong types — silently. Evolution rules: add new numbers, reserve removed ones, never reuse.',
        order: 2,
      },
      {
        question:
          'A single GraphQL endpoint makes traditional per-URL HTTP caching (CDN, browser cache) straightforward.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Everything POSTs to /graphql with the query in the body — URL-keyed caches see one opaque endpoint. Caching moves into the client (Apollo normalized cache) or needs persisted-query tricks. REST keeps a caching edge here.',
        order: 3,
      },
      {
        question:
          'Pragmatic protocol selection for: (a) public third-party API, (b) internal microservice mesh, (c) flexible client-driven product UI?',
        type: 'MCQ',
        options: [
          '(a) gRPC (b) GraphQL (c) REST',
          '(a) REST (b) gRPC (c) GraphQL',
          '(a) GraphQL (b) REST (c) gRPC',
          'Use WebSockets for everything',
        ],
        correctAnswer: '(a) REST (b) gRPC (c) GraphQL',
        explanation:
          'REST: universal tooling and curl-ability for strangers integrating. gRPC: performance and typed contracts where you control both ends. GraphQL: product UIs whose data needs change weekly. Boring heuristics, but they match how the industry actually deploys these.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'rate-limiting-backpressure',
    phase: 2,
    questions: [
      {
        question:
          'How does the token bucket algorithm allow short bursts while enforcing an average rate?',
        type: 'MCQ',
        options: [
          'It does not allow bursts',
          'Tokens accumulate up to the bucket capacity while idle; a burst can spend saved tokens, then refill rate caps the average',
          'It counts requests per calendar day',
          'It randomly drops requests',
        ],
        correctAnswer:
          'Tokens accumulate up to the bucket capacity while idle; a burst can spend saved tokens, then refill rate caps the average',
        explanation:
          'Bucket capacity = burst allowance; refill rate = sustained rate. An idle client banks tokens and may legitimately burst — unlike a rigid fixed window. This burst-friendliness is why token bucket is the default choice.',
        order: 0,
      },
      {
        question:
          'Why does a FIXED-window counter (e.g. 100 req/min reset at :00) misbehave at window edges?',
        type: 'MCQ',
        options: [
          'It cannot count past 100',
          'A client can send 100 at 0:59 and 100 more at 1:01 — 200 requests in ~2 seconds while technically compliant',
          'It uses too much memory',
          'It only works with Redis',
        ],
        correctAnswer:
          'A client can send 100 at 0:59 and 100 more at 1:01 — 200 requests in ~2 seconds while technically compliant',
        explanation:
          'The hard reset creates a 2× spike at boundaries. Sliding-window (log or weighted counter) smooths this by measuring the trailing 60s rather than calendar minutes.',
        order: 1,
      },
      {
        question: 'A well-behaved rate-limited response should include…',
        type: 'MCQ',
        options: [
          'HTTP 500 with no body',
          'HTTP 429 with a Retry-After header so clients can back off intelligently',
          'HTTP 200 with silently dropped processing',
          'A CAPTCHA',
        ],
        correctAnswer:
          'HTTP 429 with a Retry-After header so clients can back off intelligently',
        explanation:
          '429 + Retry-After turns rejection into cooperation: clients (and SDKs) back off precisely instead of hammering. Silent drops and generic 500s cause retry storms — the opposite of what limiting wants.',
        order: 2,
      },
      {
        question:
          'A circuit breaker stops calling a failing dependency for a cooldown period, then probes it before resuming full traffic.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Closed (normal) → too many failures → Open (fail fast, no calls) → after cooldown, Half-Open (a few probes) → success closes it again. This prevents hammering a struggling service into permanent collapse and frees your threads from waiting on timeouts.',
        order: 3,
      },
      {
        question:
          'Your service receives work faster than it can process, and the queue grows without bound. Backpressure means…',
        type: 'MCQ',
        options: [
          'Buying infinite memory',
          'Signaling upstream to slow down — bounded queues, rejecting/shedding excess, or degrading gracefully — instead of accepting work you cannot finish',
          'Processing requests in random order',
          'Restarting the service hourly',
        ],
        correctAnswer:
          'Signaling upstream to slow down — bounded queues, rejecting/shedding excess, or degrading gracefully — instead of accepting work you cannot finish',
        explanation:
          'Unbounded acceptance ends in OOM and total collapse. Healthy systems propagate pressure upstream: bounded buffers, 429s/shed load, drop low-priority work. Failing PARTIALLY and predictably beats failing completely.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'real-time-systems',
    phase: 2,
    questions: [
      {
        question:
          'WebSockets vs Server-Sent Events (SSE) — which statement is correct?',
        type: 'MCQ',
        options: [
          'Both are bidirectional',
          'WebSockets are bidirectional; SSE is server→client only but is plain HTTP with built-in auto-reconnect',
          'SSE is bidirectional; WebSockets are one-way',
          'SSE requires a special browser plugin',
        ],
        correctAnswer:
          'WebSockets are bidirectional; SSE is server→client only but is plain HTTP with built-in auto-reconnect',
        explanation:
          'Chat (clients send too) wants WebSockets. Dashboards, notifications, AI-token streams — server-push only — fit SSE: it rides normal HTTP, survives proxies, auto-reconnects with Last-Event-ID. Don’t pay WebSocket complexity for one-way data.',
        order: 0,
      },
      {
        question: 'When is plain long-polling still a reasonable choice?',
        type: 'MCQ',
        options: [
          'Never',
          'For low-frequency updates or legacy/restrictive environments where WebSockets/SSE are blocked — simplicity beats efficiency',
          'For 1M concurrent game connections',
          'When you need sub-millisecond latency',
        ],
        correctAnswer:
          'For low-frequency updates or legacy/restrictive environments where WebSockets/SSE are blocked — simplicity beats efficiency',
        explanation:
          'Long-polling (hold the request until data or timeout, repeat) works through ANY HTTP infrastructure with zero special handling. For occasional updates, its overhead is irrelevant and its simplicity wins.',
        order: 1,
      },
      {
        question:
          'Why are WebSocket fleets harder to scale than stateless HTTP fleets?',
        type: 'MCQ',
        options: [
          'WebSocket frames are larger than HTTP',
          'Connections are long-lived and stateful — each user is pinned to a node, so you need a registry/pub-sub layer to route messages to the right node',
          'Load balancers cannot carry WebSocket traffic at all',
          'They are not harder',
        ],
        correctAnswer:
          'Connections are long-lived and stateful — each user is pinned to a node, so you need a registry/pub-sub layer to route messages to the right node',
        explanation:
          'HTTP: any node serves any request. WebSockets: Alice’s socket lives on node 7 — to deliver Bob’s message you must FIND node 7 (connection registry) or broadcast via pub/sub (Redis, NATS) that every node subscribes to. Draining nodes on deploy also needs care.',
        order: 2,
      },
      {
        question:
          'Messages between two users must display in a consistent order — relying on each client’s clock timestamps is sufficient.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Client clocks skew by seconds-to-minutes. Authoritative ordering comes from the server: per-conversation sequence numbers (or server receive time as tiebreaker). Distributed-clock trust is a classic real-time bug.',
        order: 3,
      },
      {
        question:
          'Presence ("online now") for 500k concurrent users is best implemented with…',
        type: 'MCQ',
        options: [
          'A database row update on every connect/disconnect, queried per page view',
          'Heartbeats into an in-memory store with TTLs (e.g. Redis), so missed heartbeats expire users to offline automatically',
          'Broadcasting every status change to every user',
          'Asking users to update their own status',
        ],
        correctAnswer:
          'Heartbeats into an in-memory store with TTLs (e.g. Redis), so missed heartbeats expire users to offline automatically',
        explanation:
          'TTL-keyed heartbeats make presence self-healing: a crashed client just stops refreshing and expires. DB writes per connect/disconnect melt under churn; broadcasting all changes to all users is O(n²) — batch/scope updates to relevant viewers.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'search-systems',
    phase: 2,
    questions: [
      {
        question: 'What is an inverted index?',
        type: 'MCQ',
        options: [
          'A B-tree sorted in descending order',
          'A map from each TERM to the list of documents containing it — the core structure behind full-text search',
          'A backup copy of the primary index',
          'An index stored upside down on disk',
        ],
        correctAnswer:
          'A map from each TERM to the list of documents containing it — the core structure behind full-text search',
        explanation:
          'Instead of doc→words, invert: word→docs ("pizza" → [doc3, doc17, …]). A query intersects/unions these posting lists in milliseconds — the reason search engines don’t scan documents at query time.',
        order: 0,
      },
      {
        question:
          'Why does ‘LIKE %pizza%’ on a SQL column fail as a search solution at scale?',
        type: 'MCQ',
        options: [
          'SQL forbids the % wildcard',
          'A leading wildcard cannot use a B-tree index, forcing a full table scan per query — plus no relevance ranking, stemming, or typo tolerance',
          'It returns too few results',
          'It works fine at any scale',
        ],
        correctAnswer:
          'A leading wildcard cannot use a B-tree index, forcing a full table scan per query — plus no relevance ranking, stemming, or typo tolerance',
        explanation:
          'B-trees index from the left; %pizza% scans everything. And even if it were fast, users expect ranked, typo-tolerant, stemmed results ("running" matches "run") — that’s analyzer + inverted-index territory.',
        order: 1,
      },
      {
        question: 'Autocomplete with sub-50ms latency is typically powered by…',
        type: 'MCQ',
        options: [
          'A SQL LIKE query per keystroke',
          'Prefix-optimized structures (tries / edge-ngram indexes) over popular queries, often cached aggressively',
          'A nightly batch job',
          'Asking the database to guess',
        ],
        correctAnswer:
          'Prefix-optimized structures (tries / edge-ngram indexes) over popular queries, often cached aggressively',
        explanation:
          'Per-keystroke traffic is brutal (every character = a query). Tries or edge-ngram indexes make prefix lookup O(prefix length); popularity-ranked suggestions and caching of hot prefixes do the rest.',
        order: 2,
      },
      {
        question:
          'In Elasticsearch-style systems, search results are typically near-real-time: documents become searchable after a refresh interval (~1s), not instantly on write.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Writes land in an in-memory buffer and become searchable on the next refresh. This NRT design is a deliberate throughput tradeoff — important to know when product asks "why isn’t the doc I just saved in the results?"',
        order: 3,
      },
      {
        question:
          'Relevance ranking like TF-IDF/BM25 scores a document higher when…',
        type: 'MCQ',
        options: [
          'The document is newer, always',
          'The query term appears often in THIS document but is rare across ALL documents',
          'The document is longest',
          'The document ID is smallest',
        ],
        correctAnswer:
          'The query term appears often in THIS document but is rare across ALL documents',
        explanation:
          'Term frequency × inverse document frequency: "the" appears everywhere (worthless signal); "kubernetes" appearing 5× in one doc is highly discriminating. Real rankers layer recency, popularity, and personalization on top of this base.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'containers-orchestration',
    phase: 2,
    questions: [
      {
        question: 'Containers vs virtual machines — the key difference is…',
        type: 'MCQ',
        options: [
          'Containers are always more secure',
          'Containers share the host OS kernel (isolated processes); VMs each run a full guest OS on a hypervisor',
          'VMs start faster than containers',
          'Containers cannot run Linux',
        ],
        correctAnswer:
          'Containers share the host OS kernel (isolated processes); VMs each run a full guest OS on a hypervisor',
        explanation:
          'Sharing the kernel makes containers start in milliseconds and weigh megabytes — you pack far more per host. VMs give stronger isolation (own kernel) at the cost of gigabytes and slower boots. Different tools, different trust boundaries.',
        order: 0,
      },
      {
        question:
          'Why do Dockerfiles order "install dependencies" BEFORE "copy application code"?',
        type: 'MCQ',
        options: [
          'Alphabetical convention',
          'Layer caching: dependencies change rarely, code changes constantly — this order means code edits don’t invalidate the slow dependency layer',
          'Docker requires that order to build',
          'It reduces image security risks',
        ],
        correctAnswer:
          'Layer caching: dependencies change rarely, code changes constantly — this order means code edits don’t invalidate the slow dependency layer',
        explanation:
          'Each instruction is a cached layer, invalidated top-down. COPY code early → every commit reruns npm install (minutes). COPY package.json → install → COPY code → rebuilds take seconds. The single biggest Dockerfile optimization.',
        order: 1,
      },
      {
        question:
          'In Kubernetes, what is the relationship between Deployment, Pod, and Service?',
        type: 'MCQ',
        options: [
          'They are three names for the same object',
          'A Deployment manages replicated Pods (and rollouts); a Service gives those Pods one stable address with load balancing',
          'Pods contain Deployments; Services contain Pods',
          'Services create Deployments on demand',
        ],
        correctAnswer:
          'A Deployment manages replicated Pods (and rollouts); a Service gives those Pods one stable address with load balancing',
        explanation:
          'Pods are ephemeral (die, reschedule, change IPs). The Deployment keeps N replicas alive and orchestrates rolling updates; the Service is the stable virtual IP/DNS name that routes to whatever healthy Pods exist right now.',
        order: 2,
      },
      {
        question:
          'Kubernetes is declarative: you state the desired state, and controllers continuously reconcile reality toward it.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          '"replicas: 5" is a promise, not a command. A node dies → 2 Pods vanish → the controller notices 3≠5 and starts 2 more. Self-healing falls out of this reconcile loop — the core mental model of Kubernetes.',
        order: 3,
      },
      {
        question:
          'During a rolling update, what prevents traffic from hitting a Pod that started but isn’t ready to serve?',
        type: 'MCQ',
        options: [
          'Luck and retries',
          'Readiness probes — a Pod receives Service traffic only after its readiness check passes',
          'A 60-second hardcoded wait',
          'The old Pods forward traffic to new ones',
        ],
        correctAnswer:
          'Readiness probes — a Pod receives Service traffic only after its readiness check passes',
        explanation:
          'Liveness = "restart me if dead"; readiness = "send me traffic only when I can serve". Rolling updates lean on readiness: new Pods join the Service only when warmed up, and maxUnavailable settings keep capacity during the roll.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'cicd-deployment-strategies',
    phase: 2,
    questions: [
      {
        question: 'What is the correct relationship between CI and CD?',
        type: 'MCQ',
        options: [
          'CI deploys; CD compiles',
          'CI continuously builds and tests every change; CD extends that to automatically delivering/deploying validated builds',
          'They are competing methodologies',
          'CD eliminates the need for tests',
        ],
        correctAnswer:
          'CI continuously builds and tests every change; CD extends that to automatically delivering/deploying validated builds',
        explanation:
          'CI answers "does every merge build and pass tests?" CD answers "can every green build reach production safely, ideally automatically?" The pipeline is one flow: commit → build → test → stage → deploy.',
        order: 0,
      },
      {
        question:
          'Blue-green vs canary deployment — which statement is correct?',
        type: 'MCQ',
        options: [
          'Blue-green shifts traffic gradually; canary switches all at once',
          'Blue-green runs two full environments and switches traffic atomically; canary shifts a small percentage first and grows it on healthy metrics',
          'Both require downtime',
          'Canary requires twice the infrastructure permanently',
        ],
        correctAnswer:
          'Blue-green runs two full environments and switches traffic atomically; canary shifts a small percentage first and grows it on healthy metrics',
        explanation:
          'Blue-green: instant cutover, instant rollback (flip back), but 2× infra during the swap and all users move together. Canary: 1%→10%→50%→100% gated on error/latency metrics — bad releases hurt 1% of users, not all.',
        order: 1,
      },
      {
        question: 'How do feature flags decouple DEPLOYMENT from RELEASE?',
        type: 'MCQ',
        options: [
          'They do not — deploy equals release',
          'Code ships to production dark (flag off); the feature is released later by flipping the flag — instantly reversible without redeploying',
          'Flags compress images for faster deploys',
          'Flags replace code review',
        ],
        correctAnswer:
          'Code ships to production dark (flag off); the feature is released later by flipping the flag — instantly reversible without redeploying',
        explanation:
          'Deploy becomes routine and low-risk (nothing visible changes); release becomes a product decision per-flag, per-cohort, instantly revocable. Kill switches via flags beat emergency rollbacks. (Just budget for flag cleanup.)',
        order: 2,
      },
      {
        question:
          'The safest rollback for a bad release is redeploying the previous immutable artifact — not rebuilding from an older commit.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'The previous artifact is EXACTLY what ran fine yesterday. Rebuilding from a commit can drag in changed dependencies or build-env drift — producing a "rollback" you’ve never actually tested. Keep artifacts immutable and promotable.',
        order: 3,
      },
      {
        question:
          'Database schema changes during zero-downtime deploys follow which pattern?',
        type: 'MCQ',
        options: [
          'Change the schema and code in one atomic deploy',
          'Expand → migrate → contract: add the new column (compatible with old code), deploy code reading/writing both, backfill, then remove the old column later',
          'Take a maintenance window — there is no other way',
          'Avoid schema changes forever',
        ],
        correctAnswer:
          'Expand → migrate → contract: add the new column (compatible with old code), deploy code reading/writing both, backfill, then remove the old column later',
        explanation:
          'During a rolling deploy, OLD and NEW code run simultaneously against ONE schema — so every step must be compatible with both. Expand-contract sequences the change so a rollback at any phase is safe. Coupling schema+code in one step makes rollback destructive.',
        order: 4,
      },
    ],
  },
];
