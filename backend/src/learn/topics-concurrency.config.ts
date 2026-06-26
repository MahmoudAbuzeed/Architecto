import type { TopicConfig } from './topics.config';

export const CONCURRENCY_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'concurrency-processes-threads',
    title: 'Processes, Threads & Concurrency Basics',
    description:
      'Understand the difference between processes and threads, how the OS schedules them, and why concurrency is hard.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the difference between a process and a thread',
      'Describe how the OS scheduler switches between threads (context switching)',
      'Explain why shared mutable state creates concurrency bugs',
      'Define concurrency vs parallelism',
      'Understand CPU cores and how they map to parallelism',
    ],
  },
  {
    slug: 'concurrency-async-await',
    title: 'Async/Await & the Event Loop',
    description:
      'Master asynchronous programming with async/await, Promises, and the JavaScript/Node.js event loop model.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the JavaScript event loop and call stack',
      'Write async functions using async/await correctly',
      'Handle errors in async code with try/catch',
      'Avoid common async pitfalls: not awaiting, sequential vs parallel',
      'Use Promise.all and Promise.allSettled for parallel async operations',
    ],
  },
  {
    slug: 'concurrency-race-conditions',
    title: 'Race Conditions & Deadlocks',
    description:
      'Recognize and prevent the two most common concurrency bugs: race conditions and deadlocks.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define a race condition with a concrete example',
      'Explain what a deadlock is and how it occurs',
      'Identify livelock and starvation as related problems',
      'Describe the necessary conditions for deadlock (Coffman conditions)',
      'Apply simple strategies to prevent deadlocks (lock ordering)',
    ],
  },
  {
    slug: 'concurrency-locks-mutexes',
    title: 'Mutexes, Locks & Semaphores',
    description:
      'Use synchronization primitives to protect shared state in multi-threaded programs.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain what a mutex is and how to use it',
      'Use a semaphore to control access to a shared resource pool',
      'Implement a thread-safe counter using locks',
      'Explain the difference between a mutex and a semaphore',
      'Understand lock granularity and its impact on performance vs safety',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'concurrency-thread-safe-patterns',
    title: 'Thread-Safe Design Patterns',
    description:
      'Design thread-safe systems using immutability, thread-local storage, and producer-consumer patterns.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply immutability to avoid synchronization altogether',
      'Use thread-local storage for per-thread state',
      'Implement the producer-consumer pattern with blocking queues',
      'Apply the read-write lock pattern for read-heavy workloads',
      'Use copy-on-write for safe concurrent data structures',
    ],
  },
  {
    slug: 'concurrency-java-concurrency',
    title: 'Java Concurrency Utilities',
    description:
      "Master Java's java.util.concurrent package — ExecutorService, futures, atomic types, and concurrent collections.",
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use ExecutorService and thread pools to manage threads',
      'Submit tasks and retrieve results with Future and CompletableFuture',
      'Use AtomicInteger and LongAdder for lock-free counters',
      'Apply ConcurrentHashMap and CopyOnWriteArrayList safely',
      'Use CountDownLatch and CyclicBarrier for thread coordination',
    ],
  },
  {
    slug: 'concurrency-actor-model',
    title: 'The Actor Model',
    description:
      'Use the actor model (Akka, Erlang, Elixir) to write concurrent programs without shared mutable state.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the actor model: actors communicate only via messages',
      'Create actors that process messages from a mailbox sequentially',
      'Use supervision hierarchies for fault tolerance',
      'Model concurrent workflows with actors',
      'Compare the actor model to thread-based concurrency',
    ],
  },
  {
    slug: 'concurrency-go-goroutines',
    title: 'Go Goroutines & Channels',
    description:
      "Use Go's lightweight goroutines and channels for elegant concurrent programming.",
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Launch goroutines and understand how Go schedules them',
      'Use channels to communicate between goroutines',
      'Apply buffered vs unbuffered channels correctly',
      'Use select for non-blocking channel operations',
      "Apply Go's concurrency patterns: fan-out, fan-in, done channel",
    ],
  },
  {
    slug: 'concurrency-async-python',
    title: 'Python asyncio & Async Frameworks',
    description:
      'Write efficient async Python with asyncio, coroutines, and async web frameworks like FastAPI.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      "Explain Python's asyncio event loop and coroutines",
      'Write async/await Python code correctly',
      'Use asyncio.gather for parallel coroutines',
      'Distinguish CPU-bound (use multiprocessing) vs IO-bound (use asyncio) workloads',
      'Apply async patterns in FastAPI or aiohttp',
    ],
  },
  // ADVANCED
  {
    slug: 'concurrency-lock-free',
    title: 'Lock-Free & Wait-Free Data Structures',
    description:
      'Master compare-and-swap, memory ordering, and lock-free algorithms for high-performance concurrent systems.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain compare-and-swap (CAS) and its use in lock-free algorithms',
      'Implement a lock-free stack using CAS',
      'Understand the ABA problem and how to prevent it',
      'Apply memory ordering (acquire/release/sequential consistency)',
      'Benchmark lock-based vs lock-free implementations',
    ],
  },
  {
    slug: 'concurrency-reactive-systems',
    title: 'Reactive Systems & Backpressure',
    description:
      'Design systems that remain responsive under load using reactive programming and backpressure mechanisms.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the Reactive Manifesto (responsive, resilient, elastic, message-driven)',
      'Implement backpressure to prevent consumer overload',
      'Use Project Reactor or RxJava for reactive streams',
      'Apply the bulkhead pattern to isolate concurrent workloads',
      'Design a system that gracefully handles traffic spikes',
    ],
  },
  {
    slug: 'concurrency-distributed',
    title: 'Distributed Concurrency Patterns',
    description:
      'Handle concurrency across multiple nodes — distributed locks, MVCC, optimistic vs pessimistic concurrency.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement distributed locking with Redis SETNX or ZooKeeper',
      'Explain MVCC (Multi-Version Concurrency Control) in databases',
      'Compare optimistic vs pessimistic concurrency control',
      'Handle lost updates and write skew in distributed transactions',
      'Apply two-phase locking (2PL) and snapshot isolation',
    ],
  },
  {
    slug: 'concurrency-structured-concurrency',
    title: 'Structured Concurrency & Cancellation',
    description:
      'Scope concurrent tasks to a lexical block so child tasks cannot outlive their parent, and propagate cancellation and errors deterministically.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how structured concurrency binds task lifetimes to a scope to eliminate leaked and orphaned tasks',
      "Use scope abstractions such as Java's StructuredTaskScope (Project Loom), Kotlin coroutineScope, and Trio nurseries",
      'Propagate cancellation cooperatively and handle cancellation points without leaking resources',
      'Aggregate child failures with fail-fast vs collect-all (ShutdownOnFailure vs ShutdownOnSuccess) join policies',
      'Contrast structured concurrency with fire-and-forget thread pools and unscoped futures in terms of error visibility and resource safety',
    ],
  },
];
