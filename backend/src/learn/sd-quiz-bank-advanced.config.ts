import type { SdTopicQuiz } from './sd-quiz-bank.config';

/**
 * Curated post-lesson quizzes — SYSTEM_DESIGN advanced topics.
 * 5 questions per topic, written against each topic's learning objectives.
 */
export const SD_ADVANCED_QUIZZES: SdTopicQuiz[] = [
  {
    topicSlug: 'distributed-consensus',
    phase: 2,
    questions: [
      {
        question:
          'In Raft, how is a new leader elected after the current leader fails?',
        type: 'MCQ',
        options: [
          'The node with the lowest IP address wins',
          'A follower times out waiting for heartbeats, becomes a candidate, increments the term, and wins by collecting votes from a majority',
          'An external administrator appoints one',
          'All nodes become leaders simultaneously',
        ],
        correctAnswer:
          'A follower times out waiting for heartbeats, becomes a candidate, increments the term, and wins by collecting votes from a majority',
        explanation:
          'Missed heartbeats trigger an election timeout (randomized to avoid split votes). The candidate requests votes; a MAJORITY (quorum) elects it for the new term. Majority voting is what prevents two leaders in the same term.',
        order: 0,
      },
      {
        question:
          'Why does Raft require a MAJORITY (quorum) to commit a log entry?',
        type: 'MCQ',
        options: [
          'For performance reasons only',
          'Any two majorities overlap in at least one node — so a committed entry can never be unknown to a future leader',
          'Because minorities are unreliable hardware',
          'It does not — one acknowledgment suffices',
        ],
        correctAnswer:
          'Any two majorities overlap in at least one node — so a committed entry can never be unknown to a future leader',
        explanation:
          'Quorum intersection is the heart of consensus safety: if entry X reached 3 of 5 nodes, ANY future election majority (3 of 5) includes at least one node that has X — so X survives leader changes. This is also why you deploy odd-sized clusters.',
        order: 1,
      },
      {
        question: 'Raft is generally preferred over Paxos in practice because…',
        type: 'MCQ',
        options: [
          'Raft is faster in every benchmark',
          'Raft was designed for understandability — strong leader, clear terms, decomposed into election/replication/safety — making correct implementation feasible',
          'Paxos cannot tolerate any failures',
          'Raft needs no network communication',
        ],
        correctAnswer:
          'Raft was designed for understandability — strong leader, clear terms, decomposed into election/replication/safety — making correct implementation feasible',
        explanation:
          'They solve the same problem with equivalent guarantees. Paxos is notoriously hard to implement correctly; Raft’s explicit structure is why etcd, Consul, and CockroachDB built on it. Understandability IS an engineering property.',
        order: 2,
      },
      {
        question:
          'A 5-node etcd cluster keeps accepting writes with 2 nodes down.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          '3 of 5 is still a majority — writes commit. Lose a third node and the cluster becomes read-only (no quorum) rather than risk split-brain. Sizing rule: a cluster of N tolerates floor((N−1)/2) failures.',
        order: 3,
      },
      {
        question:
          'Which system-design need is the textbook use case for a consensus store like etcd/ZooKeeper?',
        type: 'MCQ',
        options: [
          'Serving product images',
          'Leader election and small critical metadata (config, locks, membership) where split-brain would be catastrophic',
          'Storing petabytes of analytics events',
          'Caching HTML fragments',
        ],
        correctAnswer:
          'Leader election and small critical metadata (config, locks, membership) where split-brain would be catastrophic',
        explanation:
          'Consensus is expensive per operation — you don’t put bulk data through it. You put the SMALL state that must never fork: who is the leader, cluster membership, distributed locks, critical config. Kubernetes itself runs on etcd for exactly this.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'consistent-hashing',
    phase: 2,
    questions: [
      {
        question:
          'With naive modulo sharding (hash % N), what happens when you grow from 4 to 5 cache nodes?',
        type: 'MCQ',
        options: [
          'Only 20% of keys move',
          'Almost ALL keys remap to different nodes — a near-total cache wipe and database stampede',
          'Nothing changes for existing keys',
          'The new node stays empty forever',
        ],
        correctAnswer:
          'Almost ALL keys remap to different nodes — a near-total cache wipe and database stampede',
        explanation:
          'hash % 4 and hash % 5 disagree for ~80% of keys. One scaling event = mass cache miss = thundering herd on the database. This precise failure is what consistent hashing was invented to prevent.',
        order: 0,
      },
      {
        question:
          'On a consistent hashing ring, adding one node moves approximately…',
        type: 'MCQ',
        options: [
          'All keys',
          'Only ~1/N of keys — those falling between the new node and its predecessor on the ring',
          'Half of all keys',
          'No keys at all',
        ],
        correctAnswer:
          'Only ~1/N of keys — those falling between the new node and its predecessor on the ring',
        explanation:
          'Keys map to the first node clockwise on the ring. A new node claims only the arc behind it; everyone else’s keys stay put. Scaling cost drops from "everything moves" to "1/N moves".',
        order: 1,
      },
      {
        question: 'What problem do VIRTUAL NODES solve?',
        type: 'MCQ',
        options: [
          'They encrypt the ring',
          'Few physical nodes land unevenly on the ring; giving each node many virtual positions evens out load and spreads a failed node’s keys across all survivors',
          'They make the ring infinitely large',
          'They eliminate the need for hashing',
        ],
        correctAnswer:
          'Few physical nodes land unevenly on the ring; giving each node many virtual positions evens out load and spreads a failed node’s keys across all survivors',
        explanation:
          'With 3 nodes × 1 position, arcs are lumpy — one node might own half the ring. With 100–500 vnodes each, ownership evens statistically, AND when a node dies its load disperses across everyone instead of dumping onto one neighbor.',
        order: 2,
      },
      {
        question:
          'Consistent hashing with virtual nodes fully solves the celebrity hot-KEY problem (one key receiving massive traffic).',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Consistent hashing balances KEY DISTRIBUTION, but one scorching key still lands on one node. Hot keys need different medicine: replicate the key to multiple nodes, client-side caching, or key-splitting (key#1, key#2 …).',
        order: 3,
      },
      {
        question:
          'Which production systems are built on consistent hashing for data placement?',
        type: 'MCQ',
        options: [
          'PostgreSQL and MySQL',
          'DynamoDB and Cassandra (and memcached client libraries)',
          'Git and SVN',
          'Nginx access logs',
        ],
        correctAnswer:
          'DynamoDB and Cassandra (and memcached client libraries)',
        explanation:
          'The Dynamo paper popularized ring-based partitioning; Cassandra’s token ring is consistent hashing with vnodes. Memcached clients (Ketama) used it so adding a cache node wouldn’t wipe the cache. It’s the standard answer to "how do we shard the cache tier?"',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'multi-region-architecture',
    phase: 2,
    questions: [
      {
        question:
          'Active-active vs active-passive multi-region — the core tradeoff is…',
        type: 'MCQ',
        options: [
          'Active-active is always cheaper',
          'Active-active serves users from every region (low latency, instant failover) but must handle write conflicts; active-passive avoids conflicts but idles capacity and fails over slower',
          'Active-passive serves traffic from all regions simultaneously',
          'There is no difference',
        ],
        correctAnswer:
          'Active-active serves users from every region (low latency, instant failover) but must handle write conflicts; active-passive avoids conflicts but idles capacity and fails over slower',
        explanation:
          'Active-active: every region takes writes — great latency and failover, but the same row can be written in two regions concurrently (conflict resolution required). Active-passive: one writing region, standby elsewhere — simpler, but failover is an event, not a non-event.',
        order: 0,
      },
      {
        question:
          'Two regions concurrently update the same user profile in an active-active setup. "Last-write-wins" resolution risks…',
        type: 'MCQ',
        options: [
          'Nothing — LWW is always safe',
          'Silently discarding one user’s legitimate update (and clock skew can pick the "wrong" winner)',
          'Doubling the data',
          'Crashing both regions',
        ],
        correctAnswer:
          'Silently discarding one user’s legitimate update (and clock skew can pick the "wrong" winner)',
        explanation:
          'LWW is simple and LOSSY: one write vanishes without a trace, and "last" depends on imperfect clocks. Alternatives by data type: CRDTs for mergeable data, app-level merge, or region-pinning writes per entity to avoid conflicts entirely.',
        order: 1,
      },
      {
        question:
          'EU user data must stay in the EU (data residency). The standard architectural approach is…',
        type: 'MCQ',
        options: [
          'Encrypt EU data and store it anywhere',
          'Partition data by home region: EU users’ data lives and is processed in EU regions by design, with only non-personal/aggregate data crossing regions',
          'Replicate everything everywhere and hope',
          'Block EU users',
        ],
        correctAnswer:
          'Partition data by home region: EU users’ data lives and is processed in EU regions by design, with only non-personal/aggregate data crossing regions',
        explanation:
          'Residency is a PLACEMENT constraint, so make region a partition key of the architecture: route users to their home region; replicate personal data only within it. Bolting this on later is brutal — design it in.',
        order: 2,
      },
      {
        question:
          'Synchronous cross-region replication guarantees zero data loss on region failure (RPO=0) but adds inter-region latency to every write.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Waiting for a remote-region ack means the data provably exists elsewhere before you confirm — RPO 0 — but every write pays ~50–150ms of geography. Async replication keeps writes fast and accepts losing the last seconds on disaster. Choose per data class: money sync, telemetry async.',
        order: 3,
      },
      {
        question:
          'Global traffic routing to the nearest healthy region is typically implemented with…',
        type: 'MCQ',
        options: [
          'A single global load balancer machine in one datacenter',
          'GeoDNS / anycast routing with health checks that pull a failed region out of rotation',
          'Asking users to pick a region manually',
          'Random redirects',
        ],
        correctAnswer:
          'GeoDNS / anycast routing with health checks that pull a failed region out of rotation',
        explanation:
          'Latency/geo-based DNS (Route 53, Cloud DNS) or anycast (Cloudflare-style) steers users to the closest region; health checks evict a sick region. Mind DNS TTLs — they bound failover speed, which is why anycast wins for the fastest cutovers.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'stream-processing',
    phase: 2,
    questions: [
      {
        question: 'In Kafka, what does partitioning a topic achieve?',
        type: 'MCQ',
        options: [
          'Encryption per consumer',
          'Parallelism and ordering control: partitions are consumed independently for scale, while ordering is guaranteed WITHIN each partition (key → same partition)',
          'Automatic data deletion',
          'Smaller messages',
        ],
        correctAnswer:
          'Parallelism and ordering control: partitions are consumed independently for scale, while ordering is guaranteed WITHIN each partition (key → same partition)',
        explanation:
          'Partitions are the unit of parallelism AND the unit of order. Key by user_id → each user’s events stay ordered while millions of users process in parallel. Cross-partition ordering does not exist — design around it.',
        order: 0,
      },
      {
        question:
          'A consumer group with 4 consumers reads a topic with 8 partitions. What happens?',
        type: 'MCQ',
        options: [
          'Each message is processed 4 times',
          'Each consumer owns 2 partitions; the group collectively processes each message once',
          '4 partitions go unread',
          'Kafka rejects the configuration',
        ],
        correctAnswer:
          'Each consumer owns 2 partitions; the group collectively processes each message once',
        explanation:
          'Within a group, partitions are divided among members — work-queue semantics with ordered partitions. Add consumers up to the partition count to scale; beyond that, extras idle (partitions are the parallelism ceiling). A second GROUP gets its own full copy (pub/sub).',
        order: 1,
      },
      {
        question:
          'Event time vs processing time: why do streaming systems need WATERMARKS?',
        type: 'MCQ',
        options: [
          'To brand the data',
          'Events arrive late/out-of-order; watermarks declare "events older than T have (probably) all arrived" so windows can close and emit results',
          'To encrypt timestamps',
          'Watermarks are only for video streams',
        ],
        correctAnswer:
          'Events arrive late/out-of-order; watermarks declare "events older than T have (probably) all arrived" so windows can close and emit results',
        explanation:
          'A mobile event generated at 12:00 may arrive at 12:07. Counting by ARRIVAL time lies; counting by EVENT time requires deciding when a window is complete — that’s the watermark. Late stragglers are then dropped or trigger corrections.',
        order: 2,
      },
      {
        question:
          '"Exactly-once" stream processing in practice means effectively-once: at-least-once delivery combined with idempotent or transactional writes.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Networks can always duplicate deliveries. The achievable guarantee is that EFFECTS apply once: Kafka transactions, idempotent producers, or dedupe-by-event-ID at the sink. Treat any "exactly-once" claim as a question about WHERE dedupe happens.',
        order: 3,
      },
      {
        question:
          'Tumbling vs sliding windows: "active users per hour, updated every 5 minutes" needs…',
        type: 'MCQ',
        options: [
          'A 1-hour tumbling window',
          'A 1-hour sliding window advancing every 5 minutes',
          'No window at all',
          'A session window',
        ],
        correctAnswer: 'A 1-hour sliding window advancing every 5 minutes',
        explanation:
          'Tumbling windows are disjoint (00:00–01:00, 01:00–02:00) — one result per hour. A sliding window (size 1h, slide 5m) re-evaluates the trailing hour every 5 minutes — overlapping results, exactly the "updated every 5 minutes" requirement.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'service-mesh-observability',
    phase: 2,
    questions: [
      {
        question: 'What does a service mesh (Istio/Linkerd-style) actually do?',
        type: 'MCQ',
        options: [
          'Replaces your microservices with one big service',
          'Sidecar proxies handle service-to-service traffic, providing mTLS, retries, timeouts, traffic splitting, and telemetry WITHOUT changing application code',
          'It is a message queue',
          'It compiles services to WebAssembly',
        ],
        correctAnswer:
          'Sidecar proxies handle service-to-service traffic, providing mTLS, retries, timeouts, traffic splitting, and telemetry WITHOUT changing application code',
        explanation:
          'Every pod gets a proxy; all traffic flows through them. Networking concerns (encryption, retries, canary splits, metrics) move from 30 codebases into mesh config. Cost: operational complexity and per-hop latency — earn it before adopting it.',
        order: 0,
      },
      {
        question:
          'In distributed tracing, what links the spans of one request as it crosses 8 services?',
        type: 'MCQ',
        options: [
          'Matching log timestamps by hand',
          'A trace context (trace ID + parent span ID) propagated in headers across EVERY hop',
          'The user’s session cookie',
          'Same-colored dashboards',
        ],
        correctAnswer:
          'A trace context (trace ID + parent span ID) propagated in headers across EVERY hop',
        explanation:
          'Each service continues the trace by forwarding context (W3C traceparent / OpenTelemetry). One missing service breaks the chain — investigations dead-end there. Propagation discipline is the whole game in tracing.',
        order: 1,
      },
      {
        question: 'The RED method monitors every service by…',
        type: 'MCQ',
        options: [
          'Restarts, Errors, Deployments',
          'Rate (requests/sec), Errors (failure rate), Duration (latency distribution)',
          'RAM, Energy, Disk',
          'Reads, Edits, Deletes',
        ],
        correctAnswer:
          'Rate (requests/sec), Errors (failure rate), Duration (latency distribution)',
        explanation:
          'RED captures the user-facing health of request-driven services. (USE — Utilization, Saturation, Errors — covers resources like CPU/disk.) If you dashboard only one thing per service, dashboard RED with p99 duration, not averages.',
        order: 2,
      },
      {
        question:
          'Mutual TLS (mTLS) in a mesh means both caller AND callee prove identity with certificates, enabling zero-trust service-to-service auth.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Regular TLS authenticates only the server. mTLS authenticates both directions — service identity becomes cryptographic, not network-positional, and traffic is encrypted in-cluster. Meshes automate the painful part: cert issuance and rotation.',
        order: 3,
      },
      {
        question:
          'p99 latency is 4s while AVERAGE latency is 80ms. What does this tell you?',
        type: 'MCQ',
        options: [
          'The service is fine — the average is great',
          '1% of requests are catastrophically slow (GC pauses, lock contention, slow shard, cold caches) — and at scale that is thousands of unhappy users',
          'The metrics system is broken',
          'p99 should be ignored below 10s',
        ],
        correctAnswer:
          '1% of requests are catastrophically slow (GC pauses, lock contention, slow shard, cold caches) — and at scale that is thousands of unhappy users',
        explanation:
          'Averages hide tails; users live in the tail (one page = many requests → many users hit the p99 somewhere). Tail outliers have specific causes worth hunting. SLOs are written on percentiles for exactly this reason.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'serverless-faas',
    phase: 2,
    questions: [
      {
        question: 'The serverless/FaaS execution model means…',
        type: 'MCQ',
        options: [
          'There are no servers anywhere',
          'Your code runs in short-lived, event-triggered instances that the platform provisions and scales — including to zero — and you pay per invocation/duration',
          'One dedicated VM per function, always on',
          'Functions can only run JavaScript',
        ],
        correctAnswer:
          'Your code runs in short-lived, event-triggered instances that the platform provisions and scales — including to zero — and you pay per invocation/duration',
        explanation:
          'You ship functions; the platform handles machines, scaling 0→thousands and back. Consequences: no local in-memory state across invocations, execution time limits, and a pricing model that loves spiky workloads.',
        order: 0,
      },
      {
        question: 'What is a COLD START and when does it hurt most?',
        type: 'MCQ',
        options: [
          'A function failing in winter',
          'First-invocation latency while the platform provisions a runtime (hundreds of ms to seconds) — worst for latency-sensitive APIs with sporadic traffic and heavy runtimes',
          'A database restart',
          'Cold starts were eliminated in 2020',
        ],
        correctAnswer:
          'First-invocation latency while the platform provisions a runtime (hundreds of ms to seconds) — worst for latency-sensitive APIs with sporadic traffic and heavy runtimes',
        explanation:
          'Idle functions get deprovisioned; the next call pays init (runtime boot + dependencies + connections). Steady traffic keeps instances warm; sporadic user-facing APIs feel it. Mitigations: provisioned concurrency, lighter runtimes, smaller bundles.',
        order: 1,
      },
      {
        question:
          'Why do orchestrators like Step Functions exist instead of functions calling functions directly?',
        type: 'MCQ',
        options: [
          'To increase the AWS bill',
          'Chained direct calls stack timeouts, lose state on failure, and hide the workflow; an orchestrator holds the state machine — retries, branching, and resume live OUTSIDE the functions',
          'Functions cannot make network calls',
          'Step Functions compile functions to containers',
        ],
        correctAnswer:
          'Chained direct calls stack timeouts, lose state on failure, and hide the workflow; an orchestrator holds the state machine — retries, branching, and resume live OUTSIDE the functions',
        explanation:
          'Synchronous fan-out from function A waiting on B waiting on C multiplies cost and fragility. A durable state machine makes each step retryable and the whole flow visible/resumable — sagas for serverless.',
        order: 2,
      },
      {
        question:
          'At constant heavy 24/7 load, serverless is usually MORE expensive than right-sized always-on compute.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Per-invocation pricing is brilliant at zero/spiky load and brutal at sustained saturation — the crossover where containers/VMs win comes surprisingly early. Serverless optimizes for elasticity and ops-simplicity, not steady-state unit cost.',
        order: 3,
      },
      {
        question: 'Which workload is the WORST fit for FaaS?',
        type: 'MCQ',
        options: [
          'Resizing uploaded images on demand',
          'A long-lived WebSocket chat server holding 100k persistent connections in memory',
          'A nightly report generator',
          'A webhook receiver with bursty traffic',
        ],
        correctAnswer:
          'A long-lived WebSocket chat server holding 100k persistent connections in memory',
        explanation:
          'FaaS instances are ephemeral with hard execution limits — persistent connections and in-memory state are exactly what they cannot hold. (Managed WebSocket gateways exist, but the connection state lives in the gateway, not your function.) Bursty, stateless, event-shaped work is the sweet spot.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'data-pipelines-etl',
    phase: 2,
    questions: [
      {
        question: 'Batch vs streaming pipelines — the honest tradeoff is…',
        type: 'MCQ',
        options: [
          'Streaming is always better',
          'Batch is simpler, cheaper, and easily reprocessable but results lag; streaming gives fresh results at the cost of windowing/late-data/state complexity',
          'Batch cannot handle large data',
          'They produce different answers from the same data',
        ],
        correctAnswer:
          'Batch is simpler, cheaper, and easily reprocessable but results lag; streaming gives fresh results at the cost of windowing/late-data/state complexity',
        explanation:
          'The decisive question is required freshness: a daily finance report has no business being a streaming job; fraud detection has no business being nightly batch. Many teams run both (lambda/kappa-ish) — fresh approximations streaming, authoritative batch.',
        order: 0,
      },
      {
        question: 'ETL vs ELT — what changed and why?',
        type: 'MCQ',
        options: [
          'Nothing; letters were rearranged for marketing',
          'Cheap, powerful warehouses made it practical to Load raw data first and Transform inside the warehouse (ELT) — keeping raw data re-transformable',
          'ELT removes the need for transformation',
          'ETL is illegal under GDPR',
        ],
        correctAnswer:
          'Cheap, powerful warehouses made it practical to Load raw data first and Transform inside the warehouse (ELT) — keeping raw data re-transformable',
        explanation:
          'Classic ETL transformed in transit — raw data was gone, transform bugs were permanent. ELT lands raw data in the warehouse/lake, then transforms with SQL/dbt: new business logic? Re-run transforms over history. Storage got cheap; flexibility won.',
        order: 1,
      },
      {
        question: 'Why must pipeline tasks be IDEMPOTENT (safe to re-run)?',
        type: 'MCQ',
        options: [
          'To pass code review',
          'Pipelines fail mid-run and get retried/backfilled constantly — a re-run that double-counts or duplicates rows silently corrupts downstream data',
          'Schedulers refuse non-idempotent DAGs',
          'Idempotency makes tasks faster',
        ],
        correctAnswer:
          'Pipelines fail mid-run and get retried/backfilled constantly — a re-run that double-counts or duplicates rows silently corrupts downstream data',
        explanation:
          'Retries are the NORMAL case in orchestration (Airflow etc.). Patterns: overwrite-partition instead of append, MERGE/upsert by key, deterministic outputs per (task, date). "Run twice, same result" is the first law of pipelines.',
        order: 2,
      },
      {
        question:
          'A schema registry with compatibility rules prevents a producer’s field rename from silently breaking every downstream consumer.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Schema-on-read pipelines die by drift: producer renames user_id → uid, dashboards quietly read nulls for a week. A registry rejects incompatible schema changes at PUBLISH time — turning silent corruption into a loud build failure.',
        order: 3,
      },
      {
        question:
          'The marketing dashboard showed numbers all week from a half-broken pipeline. The missing discipline is…',
        type: 'MCQ',
        options: [
          'Prettier dashboards',
          'Data quality checks as pipeline steps — row counts vs expectations, null/range/freshness validations — that fail loudly and block publication',
          'More frequent runs of the broken job',
          'Renaming the dashboard',
        ],
        correctAnswer:
          'Data quality checks as pipeline steps — row counts vs expectations, null/range/freshness validations — that fail loudly and block publication',
        explanation:
          'Pipelines fail silently by default — the job "succeeds" while producing garbage. Assertions (Great Expectations/dbt tests) make data correctness a build gate: better NO dashboard than a confidently wrong one.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'security-zero-trust',
    phase: 2,
    questions: [
      {
        question: 'The core principle of zero-trust architecture is…',
        type: 'MCQ',
        options: [
          'Trust nothing inside your VPN, trust everything outside',
          '"Never trust, always verify": network location grants nothing — every request is authenticated, authorized, and encrypted, per request',
          'Removing all authentication for simplicity',
          'Trusting only the database',
        ],
        correctAnswer:
          '"Never trust, always verify": network location grants nothing — every request is authenticated, authorized, and encrypted, per request',
        explanation:
          'The perimeter model dies the moment one phished laptop joins the VPN — then everything inside is reachable. Zero trust shrinks the trust boundary to each request: identity + device posture + policy, verified every time.',
        order: 0,
      },
      {
        question:
          'Encryption at rest protects against which threat that TLS (in transit) does not?',
        type: 'MCQ',
        options: [
          'Man-in-the-middle attacks on the network',
          'Stolen disks, snapshots, or backups being readable offline',
          'SQL injection',
          'Phishing',
        ],
        correctAnswer:
          'Stolen disks, snapshots, or backups being readable offline',
        explanation:
          'TLS guards data MOVING; at-rest encryption guards data SITTING — a stolen backup or decommissioned drive yields ciphertext. Both are table stakes; neither protects data IN USE by a compromised app (that’s access control’s job).',
        order: 1,
      },
      {
        question:
          'Why do secrets belong in a vault/KMS instead of environment variables and config files?',
        type: 'MCQ',
        options: [
          'Env vars are too slow to read',
          'Vaults give centralized rotation, audit logs, fine-grained access, and short-lived dynamic credentials — env/config secrets leak via repos, logs, and snapshots and rot unrotated for years',
          'Config files cannot hold strings',
          'It is purely cosmetic',
        ],
        correctAnswer:
          'Vaults give centralized rotation, audit logs, fine-grained access, and short-lived dynamic credentials — env/config secrets leak via repos, logs, and snapshots and rot unrotated for years',
        explanation:
          'The DB password in a 4-year-old .env has been seen by every ex-employee and CI log. Vault/KMS: apps authenticate by identity and fetch short-lived credentials; rotation is automated; every access is audited. "Who knows this secret?" becomes answerable.',
        order: 2,
      },
      {
        question:
          'Least privilege means every service/user gets the MINIMUM permissions needed — so a compromised component’s blast radius is bounded.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'The read-only reporting service holding admin DB credentials turns a small breach into a total one. Scoped roles, per-service identities, and time-boxed elevations cap what any single compromise can reach.',
        order: 3,
      },
      {
        question:
          'SOC 2 / compliance scope changes system DESIGN primarily by demanding…',
        type: 'MCQ',
        options: [
          'A specific programming language',
          'Provable controls: audit trails of access, enforced encryption, access reviews, retention/deletion mechanics — "we promise" must become "the system enforces and logs it"',
          'On-premise hardware only',
          'Nothing — it is just paperwork',
        ],
        correctAnswer:
          'Provable controls: audit trails of access, enforced encryption, access reviews, retention/deletion mechanics — "we promise" must become "the system enforces and logs it"',
        explanation:
          'Auditors ask "show me": who accessed this record, prove backups encrypt, demonstrate deletion on request. Architectures that lack audit logging or deletion paths get retrofitted painfully — design the evidence in.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'disaster-recovery-ha',
    phase: 2,
    questions: [
      {
        question: 'RTO vs RPO — which is correct?',
        type: 'MCQ',
        options: [
          'RTO is data loss; RPO is downtime',
          'RTO = how long until service is restored; RPO = how much recent data you may lose (time since last recoverable point)',
          'Both measure cost',
          'RPO only applies to tape backups',
        ],
        correctAnswer:
          'RTO = how long until service is restored; RPO = how much recent data you may lose (time since last recoverable point)',
        explanation:
          'RTO bounds DOWNTIME (detection + failover + verification). RPO bounds DATA LOSS (replication lag / backup frequency). They’re priced separately: low RTO buys standby infrastructure; low RPO buys synchronous replication.',
        order: 0,
      },
      {
        question:
          '99.99% availability allows roughly how much downtime per year?',
        type: 'MCQ',
        options: ['~9 hours', '~53 minutes', '~4 days', '~5 minutes'],
        correctAnswer: '~53 minutes',
        explanation:
          'Four nines ≈ 52.6 min/year — about one minute per week, including deploys and incidents. Each added nine cuts the budget 10× and roughly squares the engineering effort (redundancy, automated failover, zero-downtime everything).',
        order: 1,
      },
      {
        question: 'Why must failover be AUTOMATED to meet a 5-minute RTO?',
        type: 'MCQ',
        options: [
          'Manual failover is illegal',
          'Paging a human, assessing, and running a runbook takes 15–60 minutes on a good day; detection + scripted promotion + traffic shift must run without people in the loop',
          'Automation is cheaper to build',
          'Humans cannot type DNS changes',
        ],
        correctAnswer:
          'Paging a human, assessing, and running a runbook takes 15–60 minutes on a good day; detection + scripted promotion + traffic shift must run without people in the loop',
        explanation:
          'The clock starts at failure, not at acknowledgment. Tight RTOs leave no room for waking people up. The flip side: automated failover must defend against false positives (flapping, split-brain) — quorum-based detection, not one ping.',
        order: 2,
      },
      {
        question:
          'A backup you have never restored is not a backup — untested restores fail routinely (wrong scope, missing keys, broken scripts, impossible duration).',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'GitLab’s 2017 incident is the canonical tale: multiple backup mechanisms, none restorable when needed. Schedule restore drills: actually rebuild from backup, measure the time (that’s your REAL RTO), verify integrity.',
        order: 3,
      },
      {
        question: 'The 3-2-1 backup rule says…',
        type: 'MCQ',
        options: [
          '3 admins, 2 datacenters, 1 cloud',
          '3 copies of data, on 2 different media/systems, 1 offsite (and ideally offline/immutable against ransomware)',
          'Back up 3 times a day for 21 days',
          '3 databases, 2 backups, 1 prayer',
        ],
        correctAnswer:
          '3 copies of data, on 2 different media/systems, 1 offsite (and ideally offline/immutable against ransomware)',
        explanation:
          'Diversity defeats correlated failure: prod + same-disk backup dies together; same-account backups die to one compromised credential. Offsite/immutable copies survive region loss AND attackers who explicitly hunt backups.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'cost-optimization-finops',
    phase: 2,
    questions: [
      {
        question:
          'Back-of-envelope: 100 req/s average against a service. Roughly how many requests per month?',
        type: 'MCQ',
        options: [
          '~260 thousand',
          '~26 million',
          '~260 million',
          '~2.6 billion',
        ],
        correctAnswer: '~260 million',
        explanation:
          '100 × 86,400 sec/day ≈ 8.6M/day × 30 ≈ 260M/month. Memorize 1 req/s ≈ 2.6M/month — it turns per-request pricing into instant monthly estimates (e.g. at $0.20 per million invocations, that’s ~$52/month).',
        order: 0,
      },
      {
        question:
          'Spot/preemptible instances offer 60–90% discounts. The catch — and the right workloads — are…',
        type: 'MCQ',
        options: [
          'No catch; run databases on them',
          'They can be reclaimed with minutes of notice — perfect for stateless, interruptible work (batch, CI, rendering), wrong for primary databases',
          'They are slower CPUs',
          'They only run on weekends',
        ],
        correctAnswer:
          'They can be reclaimed with minutes of notice — perfect for stateless, interruptible work (batch, CI, rendering), wrong for primary databases',
        explanation:
          'The discount prices the interruption risk. Checkpointable, retryable, stateless work shrugs off reclaims; stateful singletons do not. Mature setups mix spot worker pools with on-demand/reserved baseline capacity.',
        order: 1,
      },
      {
        question: 'Storage tiering (hot/warm/cold/archive) saves money by…',
        type: 'MCQ',
        options: [
          'Deleting old data secretly',
          'Matching access frequency to storage class — rarely-read data moves to cheaper tiers with slower/costlier retrieval, often via automated lifecycle rules',
          'Compressing data to zero bytes',
          'Buying bigger disks',
        ],
        correctAnswer:
          'Matching access frequency to storage class — rarely-read data moves to cheaper tiers with slower/costlier retrieval, often via automated lifecycle rules',
        explanation:
          'Logs older than 90 days don’t need hot-SSD pricing. Archive tiers cost ~1/20th of hot storage but charge for retrieval and add latency — mis-tiering frequently-accessed data BACKFIRES. Lifecycle policies automate the migration.',
        order: 2,
      },
      {
        question:
          'The biggest silent cloud-bill killers typically include cross-AZ/egress data transfer, idle/oversized instances, and orphaned resources (unattached volumes, forgotten snapshots).',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Compute gets watched; transfer and orphans don’t. Chatty cross-AZ microservices can rack up shocking transfer fees; the "temporary" test cluster from March still bills in November. Tagging + anomaly alerts + a monthly orphan sweep are the boring fixes that work.',
        order: 3,
      },
      {
        question: 'Right-sizing means…',
        type: 'MCQ',
        options: [
          'Always choosing the largest instance for safety',
          'Matching instance size to MEASURED utilization — a fleet at 8% CPU is paying a ~90% idle tax that autoscaling + smaller instances reclaim',
          'Using one size for every workload',
          'Resizing disks weekly',
        ],
        correctAnswer:
          'Matching instance size to MEASURED utilization — a fleet at 8% CPU is paying a ~90% idle tax that autoscaling + smaller instances reclaim',
        explanation:
          'Overprovisioning is fear priced in dollars. Measure p95 utilization, size for it with headroom, autoscale for peaks, and use reserved/savings plans for the steady baseline. Utilization dashboards pay for themselves monthly.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'chaos-engineering',
    phase: 2,
    questions: [
      {
        question: 'Chaos engineering is best defined as…',
        type: 'MCQ',
        options: [
          'Randomly breaking production for fun',
          'Controlled experiments that inject failure to TEST a hypothesis about resilience ("if a node dies, users see no errors") with a defined blast radius and abort switch',
          'Skipping tests to move faster',
          'A monitoring vendor category',
        ],
        correctAnswer:
          'Controlled experiments that inject failure to TEST a hypothesis about resilience ("if a node dies, users see no errors") with a defined blast radius and abort switch',
        explanation:
          'It’s the scientific method applied to resilience: steady-state metric, hypothesis, minimal experiment, measure, widen or fix. Without hypothesis and blast-radius control it’s not chaos engineering — it’s vandalism.',
        order: 0,
      },
      {
        question:
          'Why run chaos experiments in production (eventually) rather than only staging?',
        type: 'MCQ',
        options: [
          'Staging is too expensive',
          'Staging never matches production’s scale, data, traffic mix, and config — the failure modes that matter often exist ONLY in prod; start in staging, graduate carefully',
          'To create incidents for practice',
          'Production has better dashboards',
        ],
        correctAnswer:
          'Staging never matches production’s scale, data, traffic mix, and config — the failure modes that matter often exist ONLY in prod; start in staging, graduate carefully',
        explanation:
          'The retry storm that kills you needs real traffic volume; the misconfigured timeout exists only in prod’s config. Netflix’s Chaos Monkey ran in production precisely because that’s where truth lives — with small blast radii and instant aborts.',
        order: 1,
      },
      {
        question:
          'Which is the classic FIRST chaos experiment for a service with replicas?',
        type: 'MCQ',
        options: [
          'Delete the production database',
          'Kill one instance and verify: traffic reroutes, a replacement spawns, and users see no errors — validating the redundancy you already believe you have',
          'Disable all monitoring',
          'Block all network traffic for an hour',
        ],
        correctAnswer:
          'Kill one instance and verify: traffic reroutes, a replacement spawns, and users see no errors — validating the redundancy you already believe you have',
        explanation:
          'Start by testing claims you’re ALREADY making ("we’re N+1 redundant"). Instance-kill is bounded, recovery is automatic in theory — and the number of teams who discover their health checks or connection draining were broken is humbling.',
        order: 2,
      },
      {
        question:
          'Injecting LATENCY into a dependency often reveals worse failures than killing it outright.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Dead dependencies fail fast and trip circuit breakers. SLOW dependencies hold threads and connection pools hostage — back-pressure cascades and the whole system seizes. Timeout/latency experiments expose missing deadlines and pool limits that kill-tests never touch.',
        order: 3,
      },
      {
        question: 'A game day is…',
        type: 'MCQ',
        options: [
          'A company gaming tournament',
          'A scheduled exercise where a team responds to injected failures — testing not just systems but runbooks, alerts, paging, and human coordination',
          'A day without deployments',
          'Load testing on Fridays',
        ],
        correctAnswer:
          'A scheduled exercise where a team responds to injected failures — testing not just systems but runbooks, alerts, paging, and human coordination',
        explanation:
          'Incidents are sociotechnical: stale runbooks, missing dashboard links, and unclear ownership cost more minutes than the technical fault. Game days rehearse the HUMAN half of reliability before a real 3am page grades it for you.',
        order: 4,
      },
    ],
  },
  {
    topicSlug: 'system-design-case-studies',
    phase: 2,
    questions: [
      {
        question:
          'In a URL-shortener design, why is generating codes from a counter encoded in base62 preferred over hashing the URL?',
        type: 'MCQ',
        options: [
          'Base62 is more secure',
          'A counter guarantees uniqueness with NO collision checking — hashing requires a read-and-retry loop on every collision',
          'Hashing cannot produce short strings',
          'Counters compress better',
        ],
        correctAnswer:
          'A counter guarantees uniqueness with NO collision checking — hashing requires a read-and-retry loop on every collision',
        explanation:
          'Hash → check-if-exists → retry adds a read to every write and degrades as the keyspace fills. A (range-allocated) counter is collision-free by construction; base62 keeps codes short. Classic lesson: remove the problem, don’t handle it.',
        order: 0,
      },
      {
        question:
          'In the social-feed case study, the celebrity problem forces which hybrid?',
        type: 'MCQ',
        options: [
          'Celebrities cannot post',
          'Fan-out-on-write for normal users (precompute followers’ feeds) but fan-out-on-read for celebrities (merge their posts at request time) — avoiding millions of writes per celebrity post',
          'All users get fan-out-on-read',
          'Feeds update only nightly',
        ],
        correctAnswer:
          'Fan-out-on-write for normal users (precompute followers’ feeds) but fan-out-on-read for celebrities (merge their posts at request time) — avoiding millions of writes per celebrity post',
        explanation:
          'Pure write-fanout: one celebrity post = 100M timeline writes. Pure read-fanout: every feed load queries 500 followees. The hybrid keeps reads cheap for the common case and writes sane for the extreme case — THE canonical "no pure strategy survives scale" lesson.',
        order: 1,
      },
      {
        question:
          'Ride-matching (find drivers within 5km, updating constantly) is made feasible by…',
        type: 'MCQ',
        options: [
          'Scanning all driver rows per request',
          'Geospatial indexing (geohash/quadtree/H3 cells): nearby candidates come from the rider’s cell + neighbors — thousands of candidates, not millions',
          'Asking drivers to refresh a page',
          'Storing locations as strings',
        ],
        correctAnswer:
          'Geospatial indexing (geohash/quadtree/H3 cells): nearby candidates come from the rider’s cell + neighbors — thousands of candidates, not millions',
        explanation:
          'Divide the map into cells; index drivers by cell (in memory, high write rate); query = rider’s cell + neighbors, then rank. Every location-based system (Uber, DoorDash, Tinder) rests on this same spatial-partitioning trick.',
        order: 2,
      },
      {
        question:
          'Strong interview answers START with requirements and scale estimates (users, QPS, read/write ratio, storage) BEFORE drawing any boxes.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'The numbers DECIDE the architecture: 100:1 read ratio screams cache-first; 500M links/month sizes the keyspace; p99 < 50ms globally demands edge presence. Boxes drawn before numbers are decoration — and interviewers know it.',
        order: 3,
      },
      {
        question:
          'The deepest cross-cutting lesson from the classic case studies is…',
        type: 'MCQ',
        options: [
          'Always use microservices and Kafka',
          'Identify the dominant access pattern and optimize the architecture around IT — accepting explicit tradeoffs everywhere else',
          'Buy bigger servers until problems vanish',
          'Copy Netflix’s architecture for every product',
        ],
        correctAnswer:
          'Identify the dominant access pattern and optimize the architecture around IT — accepting explicit tradeoffs everywhere else',
        explanation:
          'Shortener: read-heavy redirects → cache/CDN everything. Feed: write-amplified fan-out → hybrid strategies. Chat: persistent connections → gateway + registry. The skill being graded is never the boxes — it’s deriving them from the workload and owning the tradeoffs aloud.',
        order: 4,
      },
    ],
  },
];
