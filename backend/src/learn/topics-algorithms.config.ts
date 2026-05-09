import type { TopicConfig } from './topics.config';

export const ALGORITHMS_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'algo-big-o-notation',
    title: 'Big-O Notation & Complexity Analysis',
    description:
      'Understand how to measure algorithm efficiency with Big-O, Big-Theta, and Big-Omega notation and analyze time/space complexity.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain what Big-O notation measures and why it matters',
      'Analyze the time complexity of simple loops and nested loops',
      'Identify common complexity classes: O(1), O(log n), O(n), O(n log n), O(n²)',
      'Distinguish between best-case, average-case, and worst-case complexity',
      'Calculate space complexity alongside time complexity',
    ],
  },
  {
    slug: 'algo-sorting-basics',
    title: 'Sorting Algorithms: Bubble, Selection & Insertion',
    description:
      'Learn the foundational sorting algorithms, understand their trade-offs, and know when to use each.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement bubble sort and explain its O(n²) complexity',
      'Implement selection sort and compare it with bubble sort',
      'Implement insertion sort and identify when it performs well',
      'Trace through a sort algorithm step-by-step on a small array',
      'Explain what a "stable" sort means and why it matters',
    ],
  },
  {
    slug: 'algo-binary-search',
    title: 'Binary Search',
    description:
      'Master binary search — the O(log n) algorithm that halves the search space at each step.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the precondition for binary search (sorted array)',
      'Implement iterative and recursive binary search',
      'Analyze why binary search is O(log n)',
      'Apply binary search to real-world problems beyond simple array lookup',
      'Identify off-by-one errors in binary search implementations',
    ],
  },
  {
    slug: 'algo-two-pointers',
    title: 'Two Pointers Technique',
    description:
      'Use two pointers to solve array and string problems efficiently — a fundamental technique for coding interviews.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the two-pointer technique and when to apply it',
      'Solve the two-sum problem with two pointers on a sorted array',
      'Detect a palindrome using two pointers',
      'Apply the fast/slow pointer pattern for cycle detection',
      'Compare two-pointer solutions vs brute-force approaches',
    ],
  },
  {
    slug: 'algo-sliding-window',
    title: 'Sliding Window Pattern',
    description:
      'Solve subarray and substring problems efficiently with the sliding window technique.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify problems that can be solved with a sliding window',
      'Implement fixed-size and variable-size sliding windows',
      'Solve the maximum sum subarray of size k problem',
      'Find the longest substring without repeating characters',
      'Analyze the O(n) time complexity of sliding window solutions',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'algo-merge-quick-sort',
    title: 'Merge Sort & Quick Sort',
    description:
      'Master the two most important O(n log n) sorting algorithms — their divide-and-conquer strategies, trade-offs, and real-world use.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement merge sort using divide-and-conquer',
      'Explain why merge sort is O(n log n) and O(n) space',
      'Implement quick sort with pivot selection strategies',
      'Explain the O(n²) worst case of quick sort and how to mitigate it',
      'Compare merge sort vs quick sort for different data patterns',
    ],
  },
  {
    slug: 'algo-recursion-backtracking',
    title: 'Recursion & Backtracking',
    description:
      'Master recursion, understand the call stack, and use backtracking to solve constraint-satisfaction problems.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write recursive solutions with proper base cases',
      'Analyze the time and space complexity of recursive algorithms',
      'Apply backtracking to solve permutations and combinations',
      'Solve the N-Queens problem with backtracking',
      'Recognize when to use backtracking vs dynamic programming',
    ],
  },
  {
    slug: 'algo-graph-bfs-dfs',
    title: 'Graph Traversal: BFS & DFS',
    description:
      'Learn breadth-first and depth-first search — the foundation for solving most graph problems.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Represent graphs with adjacency lists and adjacency matrices',
      'Implement BFS iteratively using a queue',
      'Implement DFS recursively and iteratively using a stack',
      'Apply BFS to find the shortest path in an unweighted graph',
      'Apply DFS for topological sorting and cycle detection',
    ],
  },
  {
    slug: 'algo-dynamic-programming-intro',
    title: 'Dynamic Programming: Introduction',
    description:
      'Understand memoization, tabulation, and the overlapping subproblems / optimal substructure conditions for DP.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Identify the two properties needed for DP: overlapping subproblems and optimal substructure',
      'Solve the Fibonacci sequence with memoization (top-down)',
      'Solve the coin change problem with tabulation (bottom-up)',
      'Convert a recursive solution to a DP solution',
      'Analyze the time and space complexity improvements from DP',
    ],
  },
  {
    slug: 'algo-greedy',
    title: 'Greedy Algorithms',
    description:
      'Master the greedy paradigm — make locally optimal choices to achieve globally optimal results.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the greedy choice property and when it applies',
      'Solve the activity selection / interval scheduling problem',
      'Apply greedy to the fractional knapsack problem',
      'Implement Huffman coding',
      'Distinguish greedy problems from DP problems',
    ],
  },
  // ADVANCED
  {
    slug: 'algo-advanced-dp',
    title: 'Advanced Dynamic Programming',
    description:
      'Tackle hard DP problems — 2D DP, DP on trees, interval DP, and bitmask DP.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 40,
    learningObjectives: [
      'Solve longest common subsequence with 2D DP',
      'Apply DP to tree problems (rerooting technique)',
      'Use interval DP for problems like matrix chain multiplication',
      'Apply bitmask DP for problems involving subsets',
      'Optimize space with the rolling array technique',
    ],
  },
  {
    slug: 'algo-shortest-paths',
    title: 'Shortest Path Algorithms',
    description:
      'Master Dijkstra, Bellman-Ford, and Floyd-Warshall for weighted graph shortest path problems.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      "Implement Dijkstra's algorithm with a priority queue",
      'Explain why Dijkstra fails with negative edges and when Bellman-Ford is needed',
      'Use Floyd-Warshall for all-pairs shortest paths',
      'Apply SPFA (Bellman-Ford optimization) for dense graphs',
      'Solve real-world routing and network flow problems',
    ],
  },
  {
    slug: 'algo-advanced-data-structures',
    title: 'Advanced Algorithm Techniques',
    description:
      'Master segment trees, union-find, tries, and other advanced structures used in competitive programming and production systems.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement and query a segment tree for range sum and range min',
      'Use union-find (disjoint set union) with path compression and union by rank',
      'Build a trie for efficient string prefix search',
      'Apply the KMP algorithm for substring matching',
      'Solve problems combining multiple algorithmic techniques',
    ],
  },
];
