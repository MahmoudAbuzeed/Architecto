import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// BEGINNER — Foundational data structures every developer must know:
//            arrays, lists, stacks, queues, hash tables, and more.
// ═══════════════════════════════════════════════════════════════════════

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'ds-arrays-dynamic-arrays',
    title: 'Arrays & Dynamic Arrays',
    description:
      'Understand contiguous memory allocation, fixed-size arrays, and how dynamic arrays (ArrayList, Vec, std::vector) grow by amortized doubling. Arrays are the most fundamental data structure underpinning nearly every program.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain how arrays store elements in contiguous memory and enable O(1) random access',
      'Analyze amortized time complexity of dynamic array resizing',
      'Compare fixed-size arrays vs dynamic arrays and their memory trade-offs',
      'Implement common array operations: insertion, deletion, and rotation',
      'Identify when arrays are preferable over linked structures',
    ],
  },
  {
    slug: 'ds-linked-lists',
    title: 'Linked Lists (Singly & Doubly)',
    description:
      'Explore node-based linked data structures where each element points to the next (and optionally previous) node. Linked lists enable efficient insertion and deletion at arbitrary positions without shifting elements.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement singly and doubly linked lists from scratch with insert, delete, and search',
      'Compare time complexity of linked list operations vs array operations',
      'Apply the runner (fast/slow pointer) technique for cycle detection and midpoint finding',
      'Design sentinel/dummy node patterns to simplify edge cases',
      'Identify real-world use cases such as undo histories and memory allocators',
    ],
  },
  {
    slug: 'ds-stacks',
    title: 'Stacks',
    description:
      'Master the Last-In-First-Out (LIFO) data structure used in function call management, expression evaluation, and backtracking algorithms. Stacks are simple yet power critical system operations from recursion to parsing.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a stack using both arrays and linked lists',
      'Apply stacks to evaluate postfix expressions and validate balanced parentheses',
      'Explain how the call stack manages function invocations and recursion',
      'Solve monotonic stack problems for next-greater-element patterns',
      'Design an efficient min-stack that supports O(1) minimum retrieval',
    ],
  },
  {
    slug: 'ds-queues-deques',
    title: 'Queues & Deques',
    description:
      'Learn First-In-First-Out (FIFO) queues and double-ended queues (deques) that support insertion and removal from both ends. These structures are essential for BFS, task scheduling, and buffering.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a queue using arrays (circular buffer) and linked lists',
      'Differentiate between queues, deques, and priority queues',
      'Apply queues in breadth-first search and level-order traversal',
      'Design a sliding window maximum using a monotonic deque',
    ],
  },
  {
    slug: 'ds-hash-tables',
    title: 'Hash Tables',
    description:
      'Understand how hash functions, buckets, and collision resolution strategies (chaining, open addressing) enable average O(1) lookups. Hash tables are the backbone of dictionaries, sets, and caches in every major language.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how hash functions map keys to bucket indices',
      'Compare collision resolution strategies: separate chaining vs open addressing (linear probing, quadratic probing)',
      'Analyze load factor, rehashing triggers, and amortized insertion cost',
      'Implement a hash table from scratch with dynamic resizing',
      'Identify worst-case O(n) scenarios and how to mitigate them',
    ],
  },
  {
    slug: 'ds-sets',
    title: 'Sets & Multisets',
    description:
      'Explore unordered and ordered set abstractions that enforce uniqueness (or count multiplicity). Sets support fast membership testing, intersection, union, and difference operations critical for deduplication and filtering.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Differentiate hash sets (unordered) from tree sets (sorted) and their complexity trade-offs',
      'Implement set operations: union, intersection, difference, and symmetric difference',
      'Explain how multisets (bags) track element counts',
      'Apply sets to solve problems like duplicate detection and two-sum variants',
    ],
  },
  {
    slug: 'ds-strings-builders',
    title: 'Strings & StringBuilder',
    description:
      'Understand string immutability, character encoding (ASCII, UTF-8, UTF-16), and why naive string concatenation is O(n²). StringBuilder and rope-like patterns enable efficient mutable string construction.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain why strings are immutable in most languages and the performance implications',
      'Compare character encodings: ASCII, UTF-8, and UTF-16',
      'Use StringBuilder or equivalent to achieve O(n) string construction',
      'Implement common string algorithms: reversal, palindrome check, and anagram detection',
    ],
  },
  {
    slug: 'ds-matrices',
    title: '2D Arrays & Matrices',
    description:
      'Work with two-dimensional arrays for grids, images, and mathematical matrices. Understand row-major vs column-major storage, traversal patterns, and sparse matrix representations.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain row-major vs column-major memory layout and cache performance implications',
      'Implement matrix traversal patterns: spiral, diagonal, and layer-by-layer',
      'Perform in-place matrix rotation and transposition',
      'Compare dense vs sparse matrix representations (CSR, COO) and when to use each',
      'Apply matrices in graph problems using adjacency matrix representation',
    ],
  },
  {
    slug: 'ds-circular-buffers',
    title: 'Circular Buffers',
    description:
      'Learn how circular (ring) buffers use fixed-size arrays with wrap-around indexing to provide efficient FIFO behavior. They are widely used in I/O buffering, audio processing, and producer-consumer scenarios.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement a circular buffer with head/tail pointers and modular arithmetic',
      'Handle full vs empty buffer detection strategies',
      'Compare circular buffers to dynamic queues for bounded-size use cases',
      'Apply circular buffers in streaming data and log rotation scenarios',
    ],
  },
  {
    slug: 'ds-records-tuples',
    title: 'Records & Tuples',
    description:
      'Understand product types that group heterogeneous fields into a single value. Records (structs) and tuples provide lightweight composition without the overhead of full class hierarchies.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Differentiate records, structs, tuples, and named tuples across languages',
      'Explain memory layout and alignment of structured data types',
      'Apply destructuring and pattern matching on compound values',
      'Design immutable value objects using records for domain modeling',
    ],
  },
  {
    slug: 'ds-enums-tagged-unions',
    title: 'Enums & Tagged Unions',
    description:
      'Explore sum types that represent a value as one of several named variants, each optionally carrying data. Tagged unions (discriminated unions, algebraic data types) enable exhaustive pattern matching and type-safe state modeling.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define enums with and without associated data in TypeScript, Rust, or similar languages',
      'Explain how tagged unions differ from inheritance-based polymorphism',
      'Implement exhaustive matching to handle all variants at compile time',
      'Model domain state machines using tagged unions (e.g., Result, Option, network states)',
    ],
  },
  {
    slug: 'ds-iterators-generators',
    title: 'Iterators & Generators',
    description:
      'Understand lazy evaluation patterns that produce elements on demand without materializing entire collections. Iterators and generators enable memory-efficient processing of large or infinite sequences.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement the iterator protocol (next/hasNext) for custom collections',
      'Write generator functions using yield for lazy sequence production',
      'Chain iterator combinators (map, filter, take, zip) for declarative data pipelines',
      'Compare eager vs lazy evaluation and their memory/performance trade-offs',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// INTERMEDIATE — Tree and graph structures, specialized indexes, and
//                caching data structures for production systems.
// ═══════════════════════════════════════════════════════════════════════

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'ds-binary-trees',
    title: 'Binary Trees',
    description:
      'Learn the fundamentals of binary trees: nodes with at most two children, traversal orders (in-order, pre-order, post-order, level-order), and recursive vs iterative approaches. Binary trees form the basis for BSTs, heaps, and expression trees.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement all four traversal orders both recursively and iteratively',
      'Calculate tree height, depth, size, and diameter',
      'Determine whether a binary tree is balanced, complete, or full',
      'Serialize and deserialize a binary tree for storage or transmission',
      'Apply binary trees to expression parsing and evaluation',
    ],
  },
  {
    slug: 'ds-bst-avl',
    title: 'BST & AVL Trees',
    description:
      'Master binary search trees that maintain sorted order for O(log n) search, insertion, and deletion. AVL trees add height-balancing rotations to guarantee logarithmic performance even in worst-case insertion patterns.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement BST insert, delete, search, and in-order successor operations',
      'Explain why unbalanced BSTs degrade to O(n) and how AVL trees prevent this',
      'Perform single and double rotations (LL, RR, LR, RL) to restore AVL balance',
      'Analyze the height guarantees and memory overhead of AVL trees',
      'Compare AVL trees to other self-balancing trees (Red-Black, Splay)',
    ],
  },
  {
    slug: 'ds-heaps-priority-queues',
    title: 'Heaps & Priority Queues',
    description:
      'Understand the min-heap and max-heap properties that enable O(1) access to the extremal element and O(log n) insertion and extraction. Priority queues built on heaps power scheduling, Dijkstra\'s algorithm, and event-driven simulations.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a binary heap using an array with sift-up and sift-down operations',
      'Build a priority queue abstraction supporting insert, peek, and extractMin/Max',
      'Apply heaps to find top-K elements and merge K sorted lists efficiently',
      'Explain heapify and its O(n) time complexity for building a heap from an array',
    ],
  },
  {
    slug: 'ds-graphs',
    title: 'Graphs (Adjacency List/Matrix)',
    description:
      'Represent and traverse graphs using adjacency lists and adjacency matrices. Graphs model relationships in networks, social connections, dependencies, and maps, making them one of the most versatile data structures.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare adjacency list vs adjacency matrix in terms of space and time complexity',
      'Implement BFS and DFS for both directed and undirected graphs',
      'Detect cycles in directed graphs using coloring and topological sort',
      'Apply graph traversal to solve shortest-path and connected-component problems',
      'Represent weighted, directed, and bipartite graphs effectively',
    ],
  },
  {
    slug: 'ds-tries',
    title: 'Tries (Prefix Trees)',
    description:
      'Explore the trie data structure optimized for prefix-based lookups on strings. Tries enable autocomplete, spell checking, and IP routing with time complexity proportional to key length rather than collection size.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a trie with insert, search, and prefix-match operations',
      'Optimize trie memory usage with compressed (Patricia/Radix) tries',
      'Build an autocomplete system using trie traversal with ranking',
      'Compare trie performance to hash map lookups for string-keyed data',
    ],
  },
  {
    slug: 'ds-disjoint-sets',
    title: 'Disjoint Sets (Union-Find)',
    description:
      'Learn the Union-Find data structure that efficiently tracks connected components through union and find operations. With path compression and union by rank, it achieves near-constant amortized time per operation.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement Union-Find with path compression and union by rank optimizations',
      'Analyze the inverse Ackermann amortized time complexity',
      'Apply Union-Find to Kruskal\'s MST algorithm and dynamic connectivity queries',
      'Detect cycles in undirected graphs using disjoint sets',
    ],
  },
  {
    slug: 'ds-skip-lists',
    title: 'Skip Lists',
    description:
      'Understand the probabilistic alternative to balanced trees that uses multiple layers of linked lists with random promotion. Skip lists provide expected O(log n) search, insert, and delete with simpler implementation than tree balancing.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the multi-level structure of skip lists and how search narrows top-down',
      'Implement insert and delete with randomized level promotion',
      'Analyze expected time and space complexity under random coin-flip promotion',
      'Compare skip lists to balanced BSTs in terms of simplicity, concurrency, and cache behavior',
    ],
  },
  {
    slug: 'ds-segment-trees',
    title: 'Segment Trees',
    description:
      'Build segment trees for efficient range query and point/range update operations on arrays. Segment trees support sum, min, max, and GCD queries in O(log n) and are essential for competitive programming and database indexing.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build a segment tree from an array and answer range queries in O(log n)',
      'Implement lazy propagation for efficient range updates',
      'Apply segment trees to range-min, range-sum, and range-GCD queries',
      'Compare segment trees to Fenwick trees and sparse tables for different query patterns',
    ],
  },
  {
    slug: 'ds-fenwick-trees',
    title: 'Binary Indexed Trees (Fenwick)',
    description:
      'Master Fenwick trees (BITs) that use clever bit manipulation to support prefix sum queries and point updates in O(log n) with minimal memory overhead. They are simpler and more cache-friendly than segment trees for cumulative frequency problems.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the bit-manipulation trick behind Fenwick tree parent/child navigation',
      'Implement point update and prefix sum query operations',
      'Extend a 1D Fenwick tree to handle range updates with range queries',
      'Apply Fenwick trees to count inversions and compute order statistics',
    ],
  },
  {
    slug: 'ds-lru-lfu-caches',
    title: 'LRU & LFU Caches',
    description:
      'Design cache eviction data structures that combine hash maps with ordered structures. LRU (Least Recently Used) uses a doubly linked list; LFU (Least Frequently Used) adds frequency tracking. Both achieve O(1) get and put.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement an LRU cache using a hash map and doubly linked list for O(1) operations',
      'Implement an LFU cache with frequency buckets and O(1) eviction',
      'Compare LRU, LFU, and FIFO eviction policies for different access patterns',
      'Design a cache with TTL expiration and size-based eviction',
      'Analyze cache hit rates and choose the right eviction policy for a workload',
    ],
  },
  {
    slug: 'ds-bloom-filters',
    title: 'Bloom Filters',
    description:
      'Learn the space-efficient probabilistic data structure that tests set membership with no false negatives but possible false positives. Bloom filters are used in databases, network routers, and web crawlers to avoid expensive lookups.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain how multiple hash functions map elements into a bit array',
      'Calculate optimal bit array size and hash count for a target false positive rate',
      'Implement a Bloom filter with configurable error rate',
      'Apply Bloom filters in real systems: database reads, spell checking, CDN cache routing',
    ],
  },
  {
    slug: 'ds-sparse-tables',
    title: 'Sparse Tables',
    description:
      'Build sparse tables for O(1) static range-minimum (or maximum) queries after O(n log n) preprocessing. Sparse tables exploit the idempotent property of min/max operations and are ideal for immutable arrays with frequent queries.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 25,
    learningObjectives: [
      'Construct a sparse table using dynamic programming over power-of-two intervals',
      'Answer range-minimum and range-maximum queries in O(1)',
      'Explain why sparse tables work for idempotent functions but not for sum queries',
      'Compare sparse tables to segment trees for static vs dynamic data',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// ADVANCED — Specialized and research-grade data structures for
//            high-performance systems, concurrency, and distributed data.
// ═══════════════════════════════════════════════════════════════════════

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'ds-red-black-trees',
    title: 'Red-Black Trees',
    description:
      'Deep dive into the self-balancing BST used by Java TreeMap, C++ std::map, and the Linux kernel scheduler. Red-Black trees guarantee O(log n) operations with at most two rotations per insertion and three per deletion.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 35,
    learningObjectives: [
      'State and verify the five Red-Black tree invariants',
      'Perform insertion with recoloring and rotation fixups',
      'Perform deletion with double-black resolution and sibling cases',
      'Compare Red-Black trees to AVL trees in terms of rotation frequency and lookup speed',
      'Explain why Red-Black trees are preferred in standard library implementations',
    ],
  },
  {
    slug: 'ds-b-trees',
    title: 'B-Trees & B+ Trees',
    description:
      'Understand the disk-optimized multi-way search trees that underpin every major database and file system. B-Trees minimize disk I/O by keeping nodes page-aligned, while B+ Trees add linked leaf nodes for efficient range scans.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how B-Tree node fan-out reduces tree height and disk seeks',
      'Implement search, insertion with node splitting, and deletion with merging',
      'Differentiate B-Trees from B+ Trees and why databases prefer B+ Trees',
      'Analyze the relationship between page size, fan-out, and tree height',
      'Design a B+ Tree index for a database table with range query support',
    ],
  },
  {
    slug: 'ds-persistent-ds',
    title: 'Persistent Data Structures',
    description:
      'Explore data structures that preserve previous versions after modification using structural sharing. Persistent trees, lists, and maps enable efficient undo/redo, functional programming idioms, and time-travel debugging.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 30,
    learningObjectives: [
      'Differentiate ephemeral, partially persistent, and fully persistent data structures',
      'Implement a persistent balanced BST using path copying',
      'Explain structural sharing and its space efficiency versus full copying',
      'Apply persistent data structures in version control and undo systems',
    ],
  },
  {
    slug: 'ds-rope',
    title: 'Rope Data Structure',
    description:
      'Learn the balanced binary tree of string fragments designed for efficient editing of very long texts. Ropes support O(log n) insert, delete, and concatenation, making them ideal for text editors and collaborative editing systems.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how ropes store strings as balanced trees of substrings',
      'Implement split, concatenate, and index operations on ropes',
      'Compare rope performance to gap buffers and piece tables for text editing',
      'Apply ropes in building a text editor with efficient undo and large-file support',
    ],
  },
  {
    slug: 'ds-suffix-structures',
    title: 'Suffix Arrays & Suffix Trees',
    description:
      'Master the string-indexing data structures that enable O(m log n) or O(m) substring search, longest common substring, and other advanced string algorithms. Suffix structures are foundational in bioinformatics and text processing.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Construct a suffix array using the O(n log n) prefix-doubling algorithm',
      'Build an LCP (Longest Common Prefix) array from a suffix array',
      'Explain Ukkonen\'s algorithm for online suffix tree construction',
      'Apply suffix structures to substring search, longest repeated substring, and genome analysis',
    ],
  },
  {
    slug: 'ds-van-emde-boas',
    title: 'Van Emde Boas Trees',
    description:
      'Explore the integer-universe data structure that achieves O(log log u) for search, insert, delete, predecessor, and successor queries. Van Emde Boas trees exploit recursive decomposition of the key universe for sub-logarithmic performance.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the recursive cluster-and-summary decomposition of the universe',
      'Implement insert, delete, successor, and predecessor in O(log log u)',
      'Analyze the O(u) space cost and techniques to reduce it (x-fast and y-fast tries)',
      'Compare Van Emde Boas trees to balanced BSTs and hash tables for integer keys',
    ],
  },
  {
    slug: 'ds-treaps',
    title: 'Treaps',
    description:
      'Learn the randomized BST that combines tree and heap properties by assigning random priorities to nodes. Treaps provide expected O(log n) operations with simpler code than deterministic balanced trees and support efficient split and merge.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how treaps maintain BST order on keys and heap order on random priorities',
      'Implement insert and delete using rotations driven by priority',
      'Build split and merge operations for implicit treaps (order-statistic trees)',
      'Compare treaps to skip lists and other randomized data structures',
    ],
  },
  {
    slug: 'ds-cuckoo-hashing',
    title: 'Cuckoo Hashing',
    description:
      'Understand the open-addressing hash table variant that uses two (or more) hash functions and displaces existing keys on collision. Cuckoo hashing guarantees worst-case O(1) lookups with amortized O(1) insertions.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the cuckoo displacement chain and when rehashing is triggered',
      'Implement a cuckoo hash table with two hash functions and eviction logic',
      'Analyze insertion failure probability and table load factor thresholds',
      'Compare cuckoo hashing to linear probing and Robin Hood hashing',
    ],
  },
  {
    slug: 'ds-crdts',
    title: 'CRDTs (Conflict-free Replicated Data Types)',
    description:
      'Explore data structures designed for distributed systems that allow concurrent updates on multiple replicas and merge deterministically without coordination. CRDTs power real-time collaboration tools, distributed databases, and offline-first apps.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 35,
    learningObjectives: [
      'Differentiate state-based (CvRDT) and operation-based (CmRDT) CRDTs',
      'Implement common CRDTs: G-Counter, PN-Counter, LWW-Register, OR-Set',
      'Explain the mathematical properties (commutativity, idempotency) that guarantee convergence',
      'Apply CRDTs in collaborative editing and distributed shopping cart scenarios',
    ],
  },
  {
    slug: 'ds-lock-free',
    title: 'Lock-Free Data Structures',
    description:
      'Design concurrent data structures that use atomic compare-and-swap (CAS) operations instead of locks. Lock-free queues, stacks, and lists provide progress guarantees and eliminate deadlock in multi-threaded systems.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain lock-free, wait-free, and obstruction-free progress guarantees',
      'Implement a lock-free stack using atomic CAS operations',
      'Design a lock-free queue (Michael-Scott queue) with linearizability',
      'Identify and solve the ABA problem using tagged pointers or hazard pointers',
      'Compare lock-free structures to mutex-based designs in throughput and latency',
    ],
  },
  {
    slug: 'ds-spatial-trees',
    title: 'Spatial Trees (KD-Tree, R-Tree)',
    description:
      'Master multi-dimensional spatial indexing structures used for nearest-neighbor search, range queries, and geographic data. KD-Trees partition space by alternating dimensions; R-Trees group spatial objects in bounding rectangles.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a KD-Tree and perform nearest-neighbor search with pruning',
      'Explain R-Tree construction using minimum bounding rectangles and node splitting',
      'Apply spatial trees to geographic queries: find all restaurants within 5 km',
      'Compare KD-Trees, R-Trees, and quadtrees for different spatial workloads',
      'Analyze curse of dimensionality and when spatial trees degrade',
    ],
  },
  {
    slug: 'ds-succinct-ds',
    title: 'Succinct Data Structures',
    description:
      'Explore data structures that use space close to the information-theoretic minimum while still supporting fast queries. Succinct representations of bit vectors, trees, and text indexes enable massive-scale data processing within memory constraints.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define succinct, compact, and implicit data structure space bounds',
      'Implement rank and select operations on bit vectors using superblock indexing',
      'Build a succinct tree representation using balanced parentheses or LOUDS encoding',
      'Apply succinct data structures in compressed full-text indexes (FM-index, wavelet trees)',
    ],
  },
];

// ─── Exports ────────────────────────────────────────────────────────

export const DATA_STRUCTURES_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
