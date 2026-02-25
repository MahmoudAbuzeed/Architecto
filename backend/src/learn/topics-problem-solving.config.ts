import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// BEGINNER — Foundations: core data structures, common patterns, and
//            essential techniques that appear in every coding interview.
// ═══════════════════════════════════════════════════════════════════════

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'arrays-fundamentals',
    title: 'Arrays Fundamentals',
    description:
      'Master array traversal, in-place manipulation, and subarray problems. Arrays are the most common data structure in interviews — nearly every problem starts with one.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Traverse and manipulate arrays in-place without extra space',
      'Solve subarray problems using brute force and optimized approaches',
      'Apply common patterns like prefix products and Dutch National Flag',
      'Analyze time and space complexity of array operations',
      'Handle edge cases such as empty arrays and single-element inputs',
    ],
  },
  {
    slug: 'strings-manipulation',
    title: 'String Manipulation',
    description:
      'Learn to work with strings efficiently — reversal, palindromes, anagrams, and substring searches. String problems are interview staples that test attention to detail and edge-case handling.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Reverse strings and check for palindromes in O(n) time',
      'Detect anagrams using frequency counting techniques',
      'Implement substring search and pattern matching',
      'Handle Unicode, whitespace, and case-sensitivity edge cases',
      'Convert between string representations and numeric values',
    ],
  },
  {
    slug: 'hash-maps-and-sets',
    title: 'Hash Maps & Sets',
    description:
      'Unlock O(1) lookups to dramatically speed up brute-force solutions. Hash maps are the single most useful tool for turning O(n²) problems into O(n) — interviewers expect you to reach for them instinctively.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use hash maps to convert brute-force O(n²) solutions to O(n)',
      'Solve frequency counting and grouping problems',
      'Detect duplicates and find pairs with target sums',
      'Implement custom hashing for composite keys',
      'Choose between hash maps and hash sets based on the problem',
    ],
  },
  {
    slug: 'two-pointers-technique',
    title: 'Two Pointers Technique',
    description:
      'A versatile pattern for sorted arrays, linked lists, and string problems. Two pointers eliminate nested loops and are a must-know for problems like 3Sum, container with most water, and removing duplicates.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the two-pointer pattern to sorted array problems',
      'Solve the classic 3Sum and container-with-most-water problems',
      'Use fast and slow pointers for cycle detection',
      'Remove duplicates in-place using read/write pointers',
    ],
  },
  {
    slug: 'sliding-window',
    title: 'Sliding Window',
    description:
      'Master the sliding window technique for substring and subarray optimization problems. This pattern transforms brute-force O(n·k) solutions into elegant O(n) passes — a favorite in technical interviews.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify when a problem can be solved with a sliding window',
      'Implement fixed-size and variable-size sliding windows',
      'Solve maximum sum subarray and minimum window substring problems',
      'Combine sliding windows with hash maps for character frequency tracking',
    ],
  },
  {
    slug: 'recursion-basics',
    title: 'Recursion Basics',
    description:
      'Build a solid mental model for recursive thinking — base cases, recursive cases, and the call stack. Recursion is the foundation for trees, graphs, dynamic programming, and backtracking.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify base cases and recursive cases in problem decomposition',
      'Trace the call stack to understand execution order',
      'Convert iterative solutions to recursive ones and vice versa',
      'Recognize and eliminate redundant recursive calls',
      'Apply recursion to generate permutations and combinations',
    ],
  },
  {
    slug: 'binary-search',
    title: 'Binary Search',
    description:
      'Go beyond simple sorted-array lookups. Binary search applies to rotated arrays, search spaces, and answer-validation problems — it is one of the most versatile O(log n) techniques.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement binary search correctly with proper boundary handling',
      'Find the first and last occurrence of a target value',
      'Apply binary search to rotated sorted arrays',
      'Use binary search on the answer space for optimization problems',
    ],
  },
  {
    slug: 'sorting-algorithms',
    title: 'Sorting Algorithms',
    description:
      'Understand merge sort, quicksort, counting sort, and their trade-offs. Knowing how sorting works under the hood helps you choose the right approach and recognize when custom sort orders solve a problem.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement merge sort and quicksort from scratch',
      'Analyze best, average, and worst-case time complexities',
      'Apply counting sort and radix sort for integer-specific problems',
      'Use custom comparators to solve sorting-based interview problems',
      'Recognize when partial sorting (quickselect) is more efficient',
    ],
  },
  {
    slug: 'stacks-for-problems',
    title: 'Stacks for Problem Solving',
    description:
      'Use stacks to solve parentheses matching, expression evaluation, and next-greater-element problems. The stack is deceptively simple but powers elegant solutions to many medium-difficulty interview questions.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Validate balanced parentheses and nested structures',
      'Evaluate arithmetic expressions using operator stacks',
      'Solve next-greater-element and daily-temperatures problems',
      'Implement a min-stack with O(1) getMin operation',
    ],
  },
  {
    slug: 'queues-for-problems',
    title: 'Queues for Problem Solving',
    description:
      'Apply queues and deques to BFS traversals, sliding window maximums, and task scheduling. Understanding FIFO processing is essential for level-order tree traversal and graph exploration.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Implement BFS using a queue for level-order traversal',
      'Solve the sliding window maximum problem with a monotonic deque',
      'Design a task scheduler using queue-based simulation',
      'Implement a queue using two stacks and analyze amortized cost',
    ],
  },
  {
    slug: 'linked-list-problems',
    title: 'Linked List Problems',
    description:
      'Tackle reversal, merging, cycle detection, and intersection problems on linked lists. These problems test pointer manipulation skills and appear frequently in interviews at top tech companies.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Reverse a linked list iteratively and recursively',
      'Detect cycles using Floyd\'s tortoise and hare algorithm',
      'Merge two sorted linked lists in O(n) time',
      'Find the middle node and the kth-from-end node efficiently',
      'Remove duplicates and handle edge cases in singly linked lists',
    ],
  },
  {
    slug: 'math-and-bit-manipulation',
    title: 'Math & Bit Manipulation',
    description:
      'Solve problems using modular arithmetic, prime factorization, GCD, and bitwise operations. These techniques unlock constant-space solutions and appear in problems that seem impossible at first glance.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use XOR to find single numbers and detect duplicates without extra space',
      'Apply bit shifting for multiplication, division, and power-of-two checks',
      'Solve problems with modular arithmetic and avoid integer overflow',
      'Implement GCD, LCM, and sieve of Eratosthenes',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// INTERMEDIATE — Deeper patterns: trees, graphs, dynamic programming,
//                and the techniques that separate good from great.
// ═══════════════════════════════════════════════════════════════════════

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'tree-traversals',
    title: 'Tree Traversals & Problems',
    description:
      'Master inorder, preorder, postorder, and level-order traversals. Tree problems are the backbone of technical interviews — nearly every FAANG interview includes at least one.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement inorder, preorder, and postorder traversals iteratively and recursively',
      'Solve depth, diameter, and path-sum problems on binary trees',
      'Serialize and deserialize binary trees',
      'Construct trees from traversal sequences (inorder + preorder)',
      'Apply DFS and BFS strategies to tree-specific problems',
    ],
  },
  {
    slug: 'binary-search-trees',
    title: 'Binary Search Tree Problems',
    description:
      'Leverage the BST property for efficient search, validation, and in-order traversal problems. BSTs bridge the gap between arrays and balanced trees, and interviewers love testing your understanding of their invariants.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 25,
    learningObjectives: [
      'Validate whether a binary tree is a valid BST',
      'Insert, delete, and search nodes while maintaining BST properties',
      'Find the kth smallest element using in-order traversal',
      'Convert a sorted array into a balanced BST',
      'Find the lowest common ancestor in a BST efficiently',
    ],
  },
  {
    slug: 'graph-bfs-dfs',
    title: 'Graph BFS & DFS',
    description:
      'Navigate graphs using breadth-first and depth-first search. From social networks to maps, graph traversal powers real-world systems and is a staple of mid-to-senior-level interviews.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Represent graphs using adjacency lists and adjacency matrices',
      'Implement BFS for shortest path in unweighted graphs',
      'Implement DFS for cycle detection and connected components',
      'Solve island counting, clone graph, and course schedule problems',
      'Handle directed vs undirected graph traversal differences',
    ],
  },
  {
    slug: 'dynamic-programming-intro',
    title: 'Dynamic Programming Introduction',
    description:
      'Break the DP barrier with systematic approaches: identify subproblems, define recurrences, and build solutions bottom-up. DP is the most feared interview topic — this module makes it approachable.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 35,
    learningObjectives: [
      'Identify overlapping subproblems and optimal substructure',
      'Convert top-down memoization to bottom-up tabulation',
      'Solve classic problems: climbing stairs, coin change, longest common subsequence',
      'Optimize space complexity by reducing DP tables to rolling arrays',
      'Recognize common DP patterns: knapsack, LIS, and grid traversal',
    ],
  },
  {
    slug: 'greedy-algorithms',
    title: 'Greedy Algorithms',
    description:
      'Learn when locally optimal choices lead to globally optimal solutions. Greedy algorithms solve scheduling, interval, and optimization problems with elegant simplicity — but proving correctness is the challenge.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify problems where greedy choices yield optimal solutions',
      'Solve activity selection, jump game, and task scheduler problems',
      'Prove greedy correctness using exchange arguments',
      'Distinguish greedy-solvable problems from those requiring DP',
    ],
  },
  {
    slug: 'backtracking',
    title: 'Backtracking',
    description:
      'Systematically explore all possibilities while pruning invalid paths. Backtracking solves constraint satisfaction problems like N-Queens, Sudoku, and word search — problems where brute force is too slow.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the backtracking template: choose, explore, unchoose',
      'Solve permutations, combinations, and subset generation problems',
      'Implement pruning strategies to reduce the search space',
      'Tackle classic problems: N-Queens, Sudoku solver, word search',
      'Analyze time complexity of backtracking solutions with branching factor',
    ],
  },
  {
    slug: 'heap-problems',
    title: 'Heap & Priority Queue Problems',
    description:
      'Use heaps to efficiently track minimums, maximums, and medians in streaming data. Priority queues power merge-k-lists, top-k-elements, and median-of-stream — high-frequency interview problems.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement min-heap and max-heap operations from scratch',
      'Solve top-k elements and kth largest element problems',
      'Merge k sorted lists using a min-heap in O(n log k) time',
      'Find the running median using two heaps',
    ],
  },
  {
    slug: 'trie-problems',
    title: 'Trie Problems',
    description:
      'Build and query prefix trees for autocomplete, spell checking, and word search problems. Tries are the go-to data structure when you need fast prefix-based lookups across large dictionaries.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a trie with insert, search, and startsWith operations',
      'Design an autocomplete system using a trie',
      'Solve word search II using a trie combined with backtracking',
      'Analyze space-time trade-offs between tries and hash maps',
    ],
  },
  {
    slug: 'union-find',
    title: 'Union-Find (Disjoint Sets)',
    description:
      'Track connected components efficiently with union-find. This data structure shines in problems involving dynamic connectivity, redundant connections, and Kruskal\'s minimum spanning tree.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement union-find with path compression and union by rank',
      'Detect cycles in undirected graphs using union-find',
      'Count connected components and track component sizes',
      'Apply union-find to redundant connection and accounts merge problems',
    ],
  },
  {
    slug: 'interval-problems',
    title: 'Interval Problems',
    description:
      'Merge, insert, and schedule intervals — a problem category that appears in calendar apps, meeting rooms, and resource allocation. Sorting by start time is usually the key insight.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 20,
    learningObjectives: [
      'Merge overlapping intervals after sorting by start time',
      'Insert a new interval into a sorted non-overlapping list',
      'Determine the minimum number of meeting rooms required',
      'Solve interval scheduling maximization problems',
    ],
  },
  {
    slug: 'matrix-problems',
    title: 'Matrix Problems',
    description:
      'Navigate 2D grids with DFS, BFS, and dynamic programming. Matrix problems simulate real-world scenarios like image processing, game boards, and pathfinding — and they test your ability to think in two dimensions.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Traverse matrices using DFS and BFS with direction vectors',
      'Rotate and spiral-order traverse matrices in-place',
      'Solve shortest path problems in weighted grids',
      'Apply DP on matrices for maximal square and unique paths',
      'Handle boundary conditions and visited-state tracking',
    ],
  },
  {
    slug: 'prefix-sum-techniques',
    title: 'Prefix Sum Techniques',
    description:
      'Precompute cumulative sums to answer range queries in O(1). Prefix sums turn repeated subarray sum computations from O(n) each into instant lookups — a technique that unlocks many medium-level problems.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 20,
    learningObjectives: [
      'Build prefix sum arrays for 1D and 2D range sum queries',
      'Solve subarray sum equals k using prefix sums with hash maps',
      'Apply prefix XOR for range XOR queries',
      'Combine prefix sums with binary search for advanced range problems',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// ADVANCED — Competition-level: complex DP, advanced graphs, specialized
//            data structures, and strategies for the hardest problems.
// ═══════════════════════════════════════════════════════════════════════

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'advanced-dynamic-programming',
    title: 'Advanced Dynamic Programming',
    description:
      'Tackle bitmask DP, digit DP, DP on trees, and multi-dimensional state transitions. These patterns appear in the hardest LeetCode problems and competitive programming contests.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      'Solve subset problems using bitmask DP with O(2^n · n) complexity',
      'Apply digit DP to count numbers with specific digit properties',
      'Implement DP on trees for subtree aggregation problems',
      'Optimize DP transitions using convex hull trick and divide-and-conquer',
      'Recognize when to apply profile DP for grid-based problems',
    ],
  },
  {
    slug: 'advanced-graph-algorithms',
    title: 'Advanced Graph Algorithms',
    description:
      'Go beyond BFS/DFS with Dijkstra, Bellman-Ford, Floyd-Warshall, and minimum spanning trees. These algorithms solve weighted shortest paths, negative cycles, and network optimization problems.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement Dijkstra\'s algorithm with a priority queue for shortest paths',
      'Detect negative cycles using Bellman-Ford algorithm',
      'Compute all-pairs shortest paths with Floyd-Warshall',
      'Build minimum spanning trees using Kruskal\'s and Prim\'s algorithms',
      'Apply A* search for heuristic-guided pathfinding',
    ],
  },
  {
    slug: 'segment-tree-problems',
    title: 'Segment Tree Problems',
    description:
      'Handle range queries and point updates in O(log n) with segment trees. This advanced data structure is essential for competitive programming and appears in problems involving dynamic range aggregation.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a segment tree for range sum and range minimum queries',
      'Implement lazy propagation for efficient range updates',
      'Solve problems requiring dynamic order statistics',
      'Extend segment trees to handle range assignment and range addition',
    ],
  },
  {
    slug: 'monotonic-stack-queue',
    title: 'Monotonic Stack & Queue',
    description:
      'Maintain sorted invariants in linear time to solve next-greater-element, largest-rectangle-in-histogram, and sliding-window problems. Monotonic structures turn quadratic brute force into elegant O(n) solutions.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build monotonic increasing and decreasing stacks for range problems',
      'Solve largest rectangle in histogram and maximal rectangle in matrix',
      'Implement a monotonic deque for sliding window min/max queries',
      'Apply monotonic stacks to trapping rain water and stock span problems',
    ],
  },
  {
    slug: 'topological-sort',
    title: 'Topological Sort',
    description:
      'Order directed acyclic graph nodes so dependencies come first. Topological sort powers build systems, course scheduling, and task dependency resolution — and interviewers use it to test graph intuition.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement topological sort using Kahn\'s algorithm (BFS-based)',
      'Implement topological sort using DFS with finish-time ordering',
      'Detect cycles in directed graphs during topological sorting',
      'Solve course schedule, alien dictionary, and build order problems',
    ],
  },
  {
    slug: 'network-flow',
    title: 'Network Flow',
    description:
      'Solve maximum flow, minimum cut, and bipartite matching problems using Ford-Fulkerson and Edmonds-Karp algorithms. Network flow models resource allocation, transportation, and assignment problems.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement the Ford-Fulkerson method with BFS (Edmonds-Karp)',
      'Apply the max-flow min-cut theorem to optimization problems',
      'Solve bipartite matching using maximum flow reduction',
      'Model real-world problems as flow networks with capacities',
    ],
  },
  {
    slug: 'string-algorithms-advanced',
    title: 'Advanced String Algorithms',
    description:
      'Master KMP, Rabin-Karp, Z-algorithm, and suffix arrays for efficient pattern matching. These algorithms handle large-scale text processing where naive O(n·m) approaches are too slow.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement the KMP algorithm with failure function for O(n+m) matching',
      'Apply Rabin-Karp rolling hash for multi-pattern search',
      'Build and query suffix arrays for substring problems',
      'Use the Z-algorithm for pattern matching and string periodicity',
    ],
  },
  {
    slug: 'computational-geometry',
    title: 'Computational Geometry',
    description:
      'Solve geometric problems algorithmically: convex hulls, line intersections, closest pair of points, and polygon area calculations. These problems appear in robotics, gaming, and spatial computing interviews.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Compute convex hulls using Graham scan and Andrew\'s monotone chain',
      'Determine line segment intersection using cross products',
      'Find the closest pair of points in O(n log n) time',
      'Calculate polygon area and determine point-in-polygon membership',
    ],
  },
  {
    slug: 'game-theory',
    title: 'Game Theory',
    description:
      'Analyze optimal strategies for two-player games using minimax, Sprague-Grundy theorem, and nim-value computation. Game theory problems test your ability to think adversarially and reason about optimal play.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the minimax algorithm with alpha-beta pruning',
      'Compute Grundy numbers using the Sprague-Grundy theorem',
      'Solve nim and combinatorial game theory problems',
      'Identify winning and losing positions in stone game variants',
    ],
  },
  {
    slug: 'probabilistic-data-structures',
    title: 'Probabilistic Data Structures',
    description:
      'Trade perfect accuracy for massive space savings with Bloom filters, Count-Min Sketch, and HyperLogLog. These structures power real-world systems at companies like Google, Facebook, and Redis.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement a Bloom filter and analyze false positive probability',
      'Use Count-Min Sketch for approximate frequency estimation',
      'Apply HyperLogLog for cardinality estimation on streaming data',
      'Choose the right probabilistic structure based on accuracy-space trade-offs',
    ],
  },
  {
    slug: 'np-hard-approximation',
    title: 'NP-Hard & Approximation Algorithms',
    description:
      'Recognize NP-hard problems and design practical approximation algorithms. Learn to prove NP-completeness via reduction and build solutions that are provably close to optimal for intractable problems.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 35,
    learningObjectives: [
      'Classify problems as P, NP, NP-complete, and NP-hard',
      'Prove NP-completeness using polynomial-time reductions',
      'Design 2-approximation algorithms for vertex cover and TSP',
      'Apply PTAS and FPTAS frameworks for knapsack-like problems',
    ],
  },
  {
    slug: 'competitive-programming-strategy',
    title: 'Competitive Programming Strategy',
    description:
      'Develop a systematic approach to solving unfamiliar problems under time pressure. Learn problem classification, time management, debugging techniques, and how to handle problems you have never seen before.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 25,
    learningObjectives: [
      'Classify problems by pattern and select the right algorithm quickly',
      'Manage time effectively across multiple problems in a contest',
      'Apply stress testing and brute-force verification for debugging',
      'Develop mental frameworks for approaching novel problem types',
      'Optimize code for competitive programming constraints and edge cases',
    ],
  },
];

// ─── Exports ────────────────────────────────────────────────────────

export const PROBLEM_SOLVING_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
