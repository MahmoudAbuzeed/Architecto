import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CodingQuestion {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  interviewCategory: 'PROBLEM_SOLVING' | 'DATA_STRUCTURES' | 'DESIGN_PATTERNS';
  estimatedMinutes: number;
  keyTopics: string[];
  interviewerNotes: string;
  isCodingQuestion: true;
  functionSignature: string;
  constraints: string;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: Record<string, string>;
  solutionCode: Record<string, string>;
  testCases: { input: string; expectedOutput: string; isHidden: boolean; order: number; explanation?: string }[];
}

const codingQuestions: CodingQuestion[] = [
  // ─── PROBLEM SOLVING ─────────────────────────────────────────────
  {
    slug: 'two-sum-coding',
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.',
    difficulty: 'easy',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 20,
    keyTopics: ['Hash Map', 'Arrays', 'Two Pointers'],
    interviewerNotes: 'Classic warm-up. Look for O(n) hash map solution vs O(n²) brute force.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[], target: number) -> number[]',
    constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9',
    examples: [
      { input: '{"nums": [2,7,11,15], "target": 9}', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: '{"nums": [3,2,4], "target": 6}', output: '[1,2]' },
    ],
    starterCode: {
      javascript: `function solution(nums, target) {\n  // Your code here\n}`,
      python: `def solution(nums, target):\n    # Your code here\n    pass`,
      typescript: `function solution(nums: number[], target: number): number[] {\n  // Your code here\n  return [];\n}`,
    },
    solutionCode: {
      javascript: `function solution(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) return [map.get(complement), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def solution(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        comp = target - n\n        if comp in seen:\n            return [seen[comp], i]\n        seen[n] = i\n    return []`,
    },
    testCases: [
      { input: '{"nums": [2,7,11,15], "target": 9}', expectedOutput: '[0,1]', isHidden: false, order: 0, explanation: '2 + 7 = 9' },
      { input: '{"nums": [3,2,4], "target": 6}', expectedOutput: '[1,2]', isHidden: false, order: 1 },
      { input: '{"nums": [3,3], "target": 6}', expectedOutput: '[0,1]', isHidden: false, order: 2 },
      { input: '{"nums": [1,5,3,7,2], "target": 9}', expectedOutput: '[1,3]', isHidden: true, order: 3 },
      { input: '{"nums": [-1,-2,-3,-4,-5], "target": -8}', expectedOutput: '[2,4]', isHidden: true, order: 4 },
      { input: '{"nums": [0,4,3,0], "target": 0}', expectedOutput: '[0,3]', isHidden: true, order: 5 },
      { input: '{"nums": [1,2,3,4,5,6,7,8,9,10], "target": 19}', expectedOutput: '[8,9]', isHidden: true, order: 6 },
    ],
  },
  {
    slug: 'valid-parentheses-coding',
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid. A string is valid if: open brackets are closed by the same type, and in the correct order.',
    difficulty: 'easy',
    category: 'Stack',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 15,
    keyTopics: ['Stack', 'String', 'Hash Map'],
    interviewerNotes: 'Look for stack-based approach. Ask about edge cases like empty strings.',
    isCodingQuestion: true,
    functionSignature: 'solution(s: string) -> boolean',
    constraints: '1 <= s.length <= 10^4',
    examples: [
      { input: '"()"', output: 'true' },
      { input: '"()[]{}"', output: 'true' },
      { input: '"(]"', output: 'false' },
    ],
    starterCode: {
      javascript: `function solution(s) {\n  // Your code here\n}`,
      python: `def solution(s):\n    # Your code here\n    pass`,
      typescript: `function solution(s: string): boolean {\n  // Your code here\n  return false;\n}`,
    },
    solutionCode: {
      javascript: `function solution(s) {\n  const stack = [];\n  const map = { ')': '(', '}': '{', ']': '[' };\n  for (const c of s) {\n    if ('({['.includes(c)) stack.push(c);\n    else if (stack.pop() !== map[c]) return false;\n  }\n  return stack.length === 0;\n}`,
    },
    testCases: [
      { input: '"()"', expectedOutput: 'true', isHidden: false, order: 0 },
      { input: '"()[]{}"', expectedOutput: 'true', isHidden: false, order: 1 },
      { input: '"(]"', expectedOutput: 'false', isHidden: false, order: 2 },
      { input: '"([)]"', expectedOutput: 'false', isHidden: true, order: 3 },
      { input: '"{[]}"', expectedOutput: 'true', isHidden: true, order: 4 },
      { input: '""', expectedOutput: 'true', isHidden: true, order: 5 },
      { input: '"((("', expectedOutput: 'false', isHidden: true, order: 6 },
      { input: '")))((("', expectedOutput: 'false', isHidden: true, order: 7 },
    ],
  },
  {
    slug: 'max-subarray-coding',
    title: 'Maximum Subarray',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 25,
    keyTopics: ['Dynamic Programming', 'Kadane\'s Algorithm', 'Divide and Conquer'],
    interviewerNotes: 'Look for Kadane\'s algorithm. Ask about divide-and-conquer approach as follow-up.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[]) -> number',
    constraints: '1 <= nums.length <= 10^5, -10^4 <= nums[i] <= 10^4',
    examples: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] has the largest sum 6' },
      { input: '[1]', output: '1' },
      { input: '[5,4,-1,7,8]', output: '23' },
    ],
    starterCode: {
      javascript: `function solution(nums) {\n  // Your code here\n}`,
      python: `def solution(nums):\n    # Your code here\n    pass`,
      typescript: `function solution(nums: number[]): number {\n  // Your code here\n  return 0;\n}`,
    },
    solutionCode: {
      javascript: `function solution(nums) {\n  let maxSum = nums[0], currentSum = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    currentSum = Math.max(nums[i], currentSum + nums[i]);\n    maxSum = Math.max(maxSum, currentSum);\n  }\n  return maxSum;\n}`,
    },
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6', isHidden: false, order: 0, explanation: '[4,-1,2,1] = 6' },
      { input: '[1]', expectedOutput: '1', isHidden: false, order: 1 },
      { input: '[5,4,-1,7,8]', expectedOutput: '23', isHidden: false, order: 2 },
      { input: '[-1]', expectedOutput: '-1', isHidden: true, order: 3 },
      { input: '[-2,-1]', expectedOutput: '-1', isHidden: true, order: 4 },
      { input: '[1,2,3,4,5]', expectedOutput: '15', isHidden: true, order: 5 },
      { input: '[-1,-2,-3,-4]', expectedOutput: '-1', isHidden: true, order: 6 },
      { input: '[0,0,0,0]', expectedOutput: '0', isHidden: true, order: 7 },
    ],
  },
  {
    slug: 'merge-intervals-coding',
    title: 'Merge Intervals',
    description: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals.',
    difficulty: 'medium',
    category: 'Sorting',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 25,
    keyTopics: ['Sorting', 'Arrays', 'Intervals'],
    interviewerNotes: 'Sort by start time, then merge. O(n log n) optimal.',
    isCodingQuestion: true,
    functionSignature: 'solution(intervals: number[][]) -> number[][]',
    constraints: '1 <= intervals.length <= 10^4',
    examples: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: '[[1,4],[4,5]]', output: '[[1,5]]' },
    ],
    starterCode: {
      javascript: `function solution(intervals) {\n  // Your code here\n}`,
      python: `def solution(intervals):\n    # Your code here\n    pass`,
      typescript: `function solution(intervals: number[][]): number[][] {\n  // Your code here\n  return [];\n}`,
    },
    solutionCode: {
      javascript: `function solution(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const merged = [intervals[0]];\n  for (let i = 1; i < intervals.length; i++) {\n    const last = merged[merged.length - 1];\n    if (intervals[i][0] <= last[1]) {\n      last[1] = Math.max(last[1], intervals[i][1]);\n    } else {\n      merged.push(intervals[i]);\n    }\n  }\n  return merged;\n}`,
    },
    testCases: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]', isHidden: false, order: 0 },
      { input: '[[1,4],[4,5]]', expectedOutput: '[[1,5]]', isHidden: false, order: 1 },
      { input: '[[1,4],[0,4]]', expectedOutput: '[[0,4]]', isHidden: false, order: 2 },
      { input: '[[1,4],[2,3]]', expectedOutput: '[[1,4]]', isHidden: true, order: 3 },
      { input: '[[1,4],[0,0]]', expectedOutput: '[[0,0],[1,4]]', isHidden: true, order: 4 },
      { input: '[[1,2]]', expectedOutput: '[[1,2]]', isHidden: true, order: 5 },
      { input: '[[1,10],[2,3],[4,5],[6,7],[8,9]]', expectedOutput: '[[1,10]]', isHidden: true, order: 6 },
    ],
  },
  {
    slug: 'binary-search-coding',
    title: 'Binary Search',
    description: 'Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return -1.',
    difficulty: 'easy',
    category: 'Binary Search',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 15,
    keyTopics: ['Binary Search', 'Arrays'],
    interviewerNotes: 'Fundamental algorithm. Watch for off-by-one errors in boundaries.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[], target: number) -> number',
    constraints: '1 <= nums.length <= 10^4, nums is sorted in ascending order',
    examples: [
      { input: '{"nums": [-1,0,3,5,9,12], "target": 9}', output: '4' },
      { input: '{"nums": [-1,0,3,5,9,12], "target": 2}', output: '-1' },
    ],
    starterCode: {
      javascript: `function solution(nums, target) {\n  // Your code here\n}`,
      python: `def solution(nums, target):\n    # Your code here\n    pass`,
      typescript: `function solution(nums: number[], target: number): number {\n  // Your code here\n  return -1;\n}`,
    },
    solutionCode: {
      javascript: `function solution(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}`,
    },
    testCases: [
      { input: '{"nums": [-1,0,3,5,9,12], "target": 9}', expectedOutput: '4', isHidden: false, order: 0 },
      { input: '{"nums": [-1,0,3,5,9,12], "target": 2}', expectedOutput: '-1', isHidden: false, order: 1 },
      { input: '{"nums": [5], "target": 5}', expectedOutput: '0', isHidden: false, order: 2 },
      { input: '{"nums": [5], "target": -5}', expectedOutput: '-1', isHidden: true, order: 3 },
      { input: '{"nums": [1,2,3,4,5], "target": 1}', expectedOutput: '0', isHidden: true, order: 4 },
      { input: '{"nums": [1,2,3,4,5], "target": 5}', expectedOutput: '4', isHidden: true, order: 5 },
    ],
  },
  {
    slug: 'climbing-stairs-coding',
    title: 'Climbing Stairs',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    difficulty: 'easy',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 20,
    keyTopics: ['Dynamic Programming', 'Fibonacci', 'Memoization'],
    interviewerNotes: 'Fibonacci pattern. Ask about optimizing space from O(n) to O(1).',
    isCodingQuestion: true,
    functionSignature: 'solution(n: number) -> number',
    constraints: '1 <= n <= 45',
    examples: [
      { input: '2', output: '2', explanation: '1+1 or 2' },
      { input: '3', output: '3', explanation: '1+1+1 or 1+2 or 2+1' },
    ],
    starterCode: {
      javascript: `function solution(n) {\n  // Your code here\n}`,
      python: `def solution(n):\n    # Your code here\n    pass`,
      typescript: `function solution(n: number): number {\n  // Your code here\n  return 0;\n}`,
    },
    solutionCode: {
      javascript: `function solution(n) {\n  if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) {\n    [a, b] = [b, a + b];\n  }\n  return b;\n}`,
    },
    testCases: [
      { input: '2', expectedOutput: '2', isHidden: false, order: 0 },
      { input: '3', expectedOutput: '3', isHidden: false, order: 1 },
      { input: '1', expectedOutput: '1', isHidden: false, order: 2 },
      { input: '5', expectedOutput: '8', isHidden: true, order: 3 },
      { input: '10', expectedOutput: '89', isHidden: true, order: 4 },
      { input: '20', expectedOutput: '10946', isHidden: true, order: 5 },
      { input: '45', expectedOutput: '1836311903', isHidden: true, order: 6 },
    ],
  },
  {
    slug: 'reverse-linked-list-coding',
    title: 'Reverse Linked List',
    description: 'Given the head of a singly linked list as an array, reverse the list, and return the reversed list as an array.',
    difficulty: 'easy',
    category: 'Linked List',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 15,
    keyTopics: ['Linked List', 'Pointers'],
    interviewerNotes: 'Simple but tests pointer manipulation. Ask about iterative vs recursive.',
    isCodingQuestion: true,
    functionSignature: 'solution(list: number[]) -> number[]',
    constraints: '0 <= list.length <= 5000',
    examples: [
      { input: '[1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: '[1,2]', output: '[2,1]' },
    ],
    starterCode: {
      javascript: `function solution(list) {\n  // Your code here\n}`,
      python: `def solution(list):\n    # Your code here\n    pass`,
      typescript: `function solution(list: number[]): number[] {\n  // Your code here\n  return [];\n}`,
    },
    solutionCode: {
      javascript: `function solution(list) {\n  return list.reverse();\n}`,
    },
    testCases: [
      { input: '[1,2,3,4,5]', expectedOutput: '[5,4,3,2,1]', isHidden: false, order: 0 },
      { input: '[1,2]', expectedOutput: '[2,1]', isHidden: false, order: 1 },
      { input: '[]', expectedOutput: '[]', isHidden: false, order: 2 },
      { input: '[1]', expectedOutput: '[1]', isHidden: true, order: 3 },
      { input: '[1,1,1]', expectedOutput: '[1,1,1]', isHidden: true, order: 4 },
    ],
  },
  {
    slug: 'coin-change-coding',
    title: 'Coin Change',
    description: 'Given an array of coin denominations and a total amount, return the fewest number of coins needed to make up that amount. If it cannot be made, return -1.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Dynamic Programming', 'BFS', 'Greedy'],
    interviewerNotes: 'Classic DP problem. Ask about greedy not working and why DP is needed.',
    isCodingQuestion: true,
    functionSignature: 'solution(coins: number[], amount: number) -> number',
    constraints: '1 <= coins.length <= 12, 0 <= amount <= 10^4',
    examples: [
      { input: '{"coins": [1,5,10,25], "amount": 30}', output: '2', explanation: '25 + 5 = 30' },
      { input: '{"coins": [2], "amount": 3}', output: '-1' },
      { input: '{"coins": [1], "amount": 0}', output: '0' },
    ],
    starterCode: {
      javascript: `function solution(coins, amount) {\n  // Your code here\n}`,
      python: `def solution(coins, amount):\n    # Your code here\n    pass`,
      typescript: `function solution(coins: number[], amount: number): number {\n  // Your code here\n  return -1;\n}`,
    },
    solutionCode: {
      javascript: `function solution(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n      if (i >= coin) dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}`,
    },
    testCases: [
      { input: '{"coins": [1,5,10,25], "amount": 30}', expectedOutput: '2', isHidden: false, order: 0 },
      { input: '{"coins": [2], "amount": 3}', expectedOutput: '-1', isHidden: false, order: 1 },
      { input: '{"coins": [1], "amount": 0}', expectedOutput: '0', isHidden: false, order: 2 },
      { input: '{"coins": [1,2,5], "amount": 11}', expectedOutput: '3', isHidden: true, order: 3 },
      { input: '{"coins": [186,419,83,408], "amount": 6249}', expectedOutput: '20', isHidden: true, order: 4 },
      { input: '{"coins": [1], "amount": 1}', expectedOutput: '1', isHidden: true, order: 5 },
      { input: '{"coins": [1,2147483647], "amount": 2}', expectedOutput: '2', isHidden: true, order: 6 },
    ],
  },
  {
    slug: 'longest-substring-coding',
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    difficulty: 'medium',
    category: 'Sliding Window',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 25,
    keyTopics: ['Sliding Window', 'Hash Set', 'Two Pointers'],
    interviewerNotes: 'Classic sliding window. Ask about edge cases: empty string, all same chars.',
    isCodingQuestion: true,
    functionSignature: 'solution(s: string) -> number',
    constraints: '0 <= s.length <= 5 * 10^4',
    examples: [
      { input: '"abcabcbb"', output: '3', explanation: 'abc' },
      { input: '"bbbbb"', output: '1' },
      { input: '"pwwkew"', output: '3' },
    ],
    starterCode: {
      javascript: `function solution(s) {\n  // Your code here\n}`,
      python: `def solution(s):\n    # Your code here\n    pass`,
      typescript: `function solution(s: string): number {\n  // Your code here\n  return 0;\n}`,
    },
    solutionCode: {
      javascript: `function solution(s) {\n  const set = new Set();\n  let l = 0, maxLen = 0;\n  for (let r = 0; r < s.length; r++) {\n    while (set.has(s[r])) set.delete(s[l++]);\n    set.add(s[r]);\n    maxLen = Math.max(maxLen, r - l + 1);\n  }\n  return maxLen;\n}`,
    },
    testCases: [
      { input: '"abcabcbb"', expectedOutput: '3', isHidden: false, order: 0 },
      { input: '"bbbbb"', expectedOutput: '1', isHidden: false, order: 1 },
      { input: '"pwwkew"', expectedOutput: '3', isHidden: false, order: 2 },
      { input: '""', expectedOutput: '0', isHidden: true, order: 3 },
      { input: '" "', expectedOutput: '1', isHidden: true, order: 4 },
      { input: '"abcdefg"', expectedOutput: '7', isHidden: true, order: 5 },
      { input: '"dvdf"', expectedOutput: '3', isHidden: true, order: 6 },
    ],
  },
  {
    slug: 'product-except-self-coding',
    title: 'Product of Array Except Self',
    description: 'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all elements of nums except nums[i]. You must write an algorithm that runs in O(n) time and without using division.',
    difficulty: 'medium',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 25,
    keyTopics: ['Prefix Product', 'Arrays'],
    interviewerNotes: 'No division allowed. Look for prefix/suffix product approach.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[]) -> number[]',
    constraints: '2 <= nums.length <= 10^5',
    examples: [
      { input: '[1,2,3,4]', output: '[24,12,8,6]' },
      { input: '[-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
    ],
    starterCode: {
      javascript: `function solution(nums) {\n  // Your code here\n}`,
      python: `def solution(nums):\n    # Your code here\n    pass`,
      typescript: `function solution(nums: number[]): number[] {\n  // Your code here\n  return [];\n}`,
    },
    solutionCode: {
      javascript: `function solution(nums) {\n  const n = nums.length;\n  const result = new Array(n).fill(1);\n  let prefix = 1;\n  for (let i = 0; i < n; i++) {\n    result[i] = prefix;\n    prefix *= nums[i];\n  }\n  let suffix = 1;\n  for (let i = n - 1; i >= 0; i--) {\n    result[i] *= suffix;\n    suffix *= nums[i];\n  }\n  return result;\n}`,
    },
    testCases: [
      { input: '[1,2,3,4]', expectedOutput: '[24,12,8,6]', isHidden: false, order: 0 },
      { input: '[-1,1,0,-3,3]', expectedOutput: '[0,0,9,0,0]', isHidden: false, order: 1 },
      { input: '[2,3]', expectedOutput: '[3,2]', isHidden: false, order: 2 },
      { input: '[1,1,1,1]', expectedOutput: '[1,1,1,1]', isHidden: true, order: 3 },
      { input: '[0,0]', expectedOutput: '[0,0]', isHidden: true, order: 4 },
      { input: '[1,2,3,4,5]', expectedOutput: '[120,60,40,30,24]', isHidden: true, order: 5 },
    ],
  },
  // ─── DATA STRUCTURES ──────────────────────────────────────────────
  {
    slug: 'implement-stack-coding',
    title: 'Implement a Stack',
    description: 'Implement a stack with push, pop, peek, and isEmpty operations. Given an array of operations, return an array of results for peek and pop operations. Operations: ["push X", "pop", "peek", "isEmpty"]',
    difficulty: 'easy',
    category: 'Stack',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 20,
    keyTopics: ['Stack', 'LIFO', 'Array'],
    interviewerNotes: 'Fundamental DS. Ask about time complexity of each operation.',
    isCodingQuestion: true,
    functionSignature: 'solution(operations: string[]) -> (number|boolean|null)[]',
    constraints: '1 <= operations.length <= 1000',
    examples: [
      { input: '["push 1","push 2","peek","pop","isEmpty"]', output: '[2,2,false]' },
    ],
    starterCode: {
      javascript: `function solution(operations) {\n  // Implement stack operations and return results\n  // Return values for peek, pop, isEmpty only\n}`,
      python: `def solution(operations):\n    # Implement stack operations and return results\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(operations) {\n  const stack = [];\n  const results = [];\n  for (const op of operations) {\n    if (op.startsWith('push')) {\n      stack.push(parseInt(op.split(' ')[1]));\n    } else if (op === 'pop') {\n      results.push(stack.length > 0 ? stack.pop() : null);\n    } else if (op === 'peek') {\n      results.push(stack.length > 0 ? stack[stack.length - 1] : null);\n    } else if (op === 'isEmpty') {\n      results.push(stack.length === 0);\n    }\n  }\n  return results;\n}`,
    },
    testCases: [
      { input: '["push 1","push 2","peek","pop","isEmpty"]', expectedOutput: '[2,2,false]', isHidden: false, order: 0 },
      { input: '["push 5","push 3","pop","pop","isEmpty"]', expectedOutput: '[3,5,true]', isHidden: false, order: 1 },
      { input: '["isEmpty","push 1","isEmpty"]', expectedOutput: '[true,false]', isHidden: false, order: 2 },
      { input: '["pop"]', expectedOutput: '[null]', isHidden: true, order: 3 },
      { input: '["push 1","push 2","push 3","pop","pop","pop","isEmpty"]', expectedOutput: '[3,2,1,true]', isHidden: true, order: 4 },
    ],
  },
  {
    slug: 'min-stack-coding',
    title: 'Min Stack',
    description: 'Design a stack that supports push, pop, top, and retrieving the minimum element in constant time. Operations: ["push X", "pop", "top", "getMin"]',
    difficulty: 'medium',
    category: 'Stack',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 25,
    keyTopics: ['Stack', 'Design', 'Optimization'],
    interviewerNotes: 'The key insight is maintaining a parallel min stack. O(1) getMin.',
    isCodingQuestion: true,
    functionSignature: 'solution(operations: string[]) -> (number|null)[]',
    constraints: '1 <= operations.length <= 3 * 10^4',
    examples: [
      { input: '["push -2","push 0","push -3","getMin","pop","top","getMin"]', output: '[-3,0,-2]' },
    ],
    starterCode: {
      javascript: `function solution(operations) {\n  // Implement MinStack and return results\n}`,
      python: `def solution(operations):\n    # Implement MinStack and return results\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(operations) {\n  const stack = [];\n  const minStack = [];\n  const results = [];\n  for (const op of operations) {\n    if (op.startsWith('push')) {\n      const val = parseInt(op.split(' ')[1]);\n      stack.push(val);\n      minStack.push(minStack.length === 0 ? val : Math.min(val, minStack[minStack.length - 1]));\n    } else if (op === 'pop') {\n      stack.pop();\n      minStack.pop();\n    } else if (op === 'top') {\n      results.push(stack[stack.length - 1] ?? null);\n    } else if (op === 'getMin') {\n      results.push(minStack[minStack.length - 1] ?? null);\n    }\n  }\n  return results;\n}`,
    },
    testCases: [
      { input: '["push -2","push 0","push -3","getMin","pop","top","getMin"]', expectedOutput: '[-3,0,-2]', isHidden: false, order: 0 },
      { input: '["push 1","push 2","top","getMin"]', expectedOutput: '[2,1]', isHidden: false, order: 1 },
      { input: '["push 5","push 3","push 7","getMin","pop","getMin"]', expectedOutput: '[3,3]', isHidden: true, order: 2 },
      { input: '["push 0","push 0","getMin","pop","getMin"]', expectedOutput: '[0,0]', isHidden: true, order: 3 },
    ],
  },
  {
    slug: 'lru-cache-coding',
    title: 'LRU Cache',
    description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Operations: ["put K V", "get K"]. Capacity is the first number in the ops array.',
    difficulty: 'hard',
    category: 'Hash Map + Linked List',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 35,
    keyTopics: ['Hash Map', 'Doubly Linked List', 'Cache', 'Design'],
    interviewerNotes: 'O(1) get/put requires HashMap + DLL. Ask about eviction policy.',
    isCodingQuestion: true,
    functionSignature: 'solution(capacity: number, operations: string[]) -> (number)[]',
    constraints: '1 <= capacity <= 3000',
    examples: [
      { input: '{"capacity": 2, "operations": ["put 1 1","put 2 2","get 1","put 3 3","get 2","put 4 4","get 1","get 3","get 4"]}', output: '[1,-1,-1,3,4]' },
    ],
    starterCode: {
      javascript: `function solution(capacity, operations) {\n  // Implement LRU Cache\n  // Return results for 'get' operations (-1 if not found)\n}`,
      python: `def solution(capacity, operations):\n    # Implement LRU Cache\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(capacity, operations) {\n  const cache = new Map();\n  const results = [];\n  for (const op of operations) {\n    const parts = op.split(' ');\n    if (parts[0] === 'get') {\n      const key = parseInt(parts[1]);\n      if (cache.has(key)) {\n        const val = cache.get(key);\n        cache.delete(key);\n        cache.set(key, val);\n        results.push(val);\n      } else {\n        results.push(-1);\n      }\n    } else {\n      const key = parseInt(parts[1]);\n      const val = parseInt(parts[2]);\n      if (cache.has(key)) cache.delete(key);\n      cache.set(key, val);\n      if (cache.size > capacity) {\n        const first = cache.keys().next().value;\n        cache.delete(first);\n      }\n    }\n  }\n  return results;\n}`,
    },
    testCases: [
      { input: '{"capacity": 2, "operations": ["put 1 1","put 2 2","get 1","put 3 3","get 2","put 4 4","get 1","get 3","get 4"]}', expectedOutput: '[1,-1,-1,3,4]', isHidden: false, order: 0 },
      { input: '{"capacity": 1, "operations": ["put 1 1","put 2 2","get 1","get 2"]}', expectedOutput: '[-1,2]', isHidden: false, order: 1 },
      { input: '{"capacity": 2, "operations": ["get 1"]}', expectedOutput: '[-1]', isHidden: true, order: 2 },
      { input: '{"capacity": 2, "operations": ["put 1 1","get 1","put 2 2","get 2"]}', expectedOutput: '[1,2]', isHidden: true, order: 3 },
      { input: '{"capacity": 1, "operations": ["put 1 1","put 1 2","get 1"]}', expectedOutput: '[2]', isHidden: true, order: 4 },
    ],
  },
  {
    slug: 'max-heap-coding',
    title: 'Find Kth Largest Element',
    description: 'Given an integer array nums and an integer k, return the kth largest element in the array. Note that it is the kth largest element in the sorted order, not the kth distinct element.',
    difficulty: 'medium',
    category: 'Heap',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 25,
    keyTopics: ['Heap', 'Quick Select', 'Sorting'],
    interviewerNotes: 'Min-heap of size k, or QuickSelect for O(n) average. Discuss tradeoffs.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[], k: number) -> number',
    constraints: '1 <= k <= nums.length <= 10^5',
    examples: [
      { input: '{"nums": [3,2,1,5,6,4], "k": 2}', output: '5' },
      { input: '{"nums": [3,2,3,1,2,4,5,5,6], "k": 4}', output: '4' },
    ],
    starterCode: {
      javascript: `function solution(nums, k) {\n  // Your code here\n}`,
      python: `def solution(nums, k):\n    # Your code here\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(nums, k) {\n  nums.sort((a, b) => b - a);\n  return nums[k - 1];\n}`,
    },
    testCases: [
      { input: '{"nums": [3,2,1,5,6,4], "k": 2}', expectedOutput: '5', isHidden: false, order: 0 },
      { input: '{"nums": [3,2,3,1,2,4,5,5,6], "k": 4}', expectedOutput: '4', isHidden: false, order: 1 },
      { input: '{"nums": [1], "k": 1}', expectedOutput: '1', isHidden: false, order: 2 },
      { input: '{"nums": [7,6,5,4,3,2,1], "k": 5}', expectedOutput: '3', isHidden: true, order: 3 },
      { input: '{"nums": [1,1,1,1], "k": 2}', expectedOutput: '1', isHidden: true, order: 4 },
      { input: '{"nums": [-1,-2,-3], "k": 1}', expectedOutput: '-1', isHidden: true, order: 5 },
    ],
  },
  // ─── DESIGN PATTERNS ──────────────────────────────────────────────
  {
    slug: 'observer-pattern-coding',
    title: 'Implement Observer Pattern',
    description: 'Implement an EventEmitter class with on(event, callback), emit(event, ...args), and off(event, callback) methods. Given a sequence of operations, return the outputs.',
    difficulty: 'medium',
    category: 'Behavioral Patterns',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 25,
    keyTopics: ['Observer Pattern', 'Event Emitter', 'Pub/Sub'],
    interviewerNotes: 'Core behavioral pattern. Ask about memory leaks from unremoved listeners.',
    isCodingQuestion: true,
    functionSignature: 'solution(operations: string[]) -> string[]',
    constraints: 'Up to 1000 operations',
    examples: [
      { input: '["on click logA","on click logB","emit click hello","off click logA","emit click world"]', output: '["logA:hello","logB:hello","logB:world"]' },
    ],
    starterCode: {
      javascript: `function solution(operations) {\n  // Implement EventEmitter with on/emit/off\n  // Callbacks just return "callbackName:args"\n  const results = [];\n  // Your code here\n  return results;\n}`,
      python: `def solution(operations):\n    # Implement EventEmitter with on/emit/off\n    results = []\n    # Your code here\n    return results`,
    },
    solutionCode: {
      javascript: `function solution(operations) {\n  const listeners = {};\n  const results = [];\n  for (const op of operations) {\n    const parts = op.split(' ');\n    const cmd = parts[0];\n    if (cmd === 'on') {\n      const event = parts[1];\n      const cb = parts[2];\n      if (!listeners[event]) listeners[event] = [];\n      listeners[event].push(cb);\n    } else if (cmd === 'emit') {\n      const event = parts[1];\n      const args = parts.slice(2).join(' ');\n      if (listeners[event]) {\n        for (const cb of listeners[event]) {\n          results.push(cb + ':' + args);\n        }\n      }\n    } else if (cmd === 'off') {\n      const event = parts[1];\n      const cb = parts[2];\n      if (listeners[event]) {\n        const idx = listeners[event].indexOf(cb);\n        if (idx >= 0) listeners[event].splice(idx, 1);\n      }\n    }\n  }\n  return results;\n}`,
    },
    testCases: [
      { input: '["on click logA","on click logB","emit click hello","off click logA","emit click world"]', expectedOutput: '["logA:hello","logB:hello","logB:world"]', isHidden: false, order: 0 },
      { input: '["emit click test"]', expectedOutput: '[]', isHidden: false, order: 1 },
      { input: '["on data handler","emit data x","emit data y"]', expectedOutput: '["handler:x","handler:y"]', isHidden: false, order: 2 },
      { input: '["on e cb","off e cb","emit e test"]', expectedOutput: '[]', isHidden: true, order: 3 },
      { input: '["on e a","on e b","on e c","emit e x"]', expectedOutput: '["a:x","b:x","c:x"]', isHidden: true, order: 4 },
    ],
  },
  {
    slug: 'strategy-pattern-coding',
    title: 'Implement Strategy Pattern',
    description: 'Implement a calculator that uses interchangeable sorting strategies. Given an array and a strategy name ("bubble", "selection", "insertion"), sort the array using that strategy and return the sorted result.',
    difficulty: 'medium',
    category: 'Behavioral Patterns',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 25,
    keyTopics: ['Strategy Pattern', 'Sorting', 'Open/Closed Principle'],
    interviewerNotes: 'The pattern matters more than sorting efficiency. Ask about adding new strategies.',
    isCodingQuestion: true,
    functionSignature: 'solution(nums: number[], strategy: string) -> number[]',
    constraints: '1 <= nums.length <= 1000',
    examples: [
      { input: '{"nums": [5,3,1,4,2], "strategy": "bubble"}', output: '[1,2,3,4,5]' },
    ],
    starterCode: {
      javascript: `function solution(nums, strategy) {\n  // Implement sorting using Strategy pattern\n  // Strategies: "bubble", "selection", "insertion"\n}`,
      python: `def solution(nums, strategy):\n    # Implement sorting using Strategy pattern\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(nums, strategy) {\n  const arr = [...nums];\n  const strategies = {\n    bubble: (a) => {\n      for (let i = 0; i < a.length; i++)\n        for (let j = 0; j < a.length - i - 1; j++)\n          if (a[j] > a[j+1]) [a[j], a[j+1]] = [a[j+1], a[j]];\n      return a;\n    },\n    selection: (a) => {\n      for (let i = 0; i < a.length; i++) {\n        let min = i;\n        for (let j = i+1; j < a.length; j++) if (a[j] < a[min]) min = j;\n        [a[i], a[min]] = [a[min], a[i]];\n      }\n      return a;\n    },\n    insertion: (a) => {\n      for (let i = 1; i < a.length; i++) {\n        let key = a[i], j = i - 1;\n        while (j >= 0 && a[j] > key) { a[j+1] = a[j]; j--; }\n        a[j+1] = key;\n      }\n      return a;\n    }\n  };\n  return (strategies[strategy] || strategies.bubble)(arr);\n}`,
    },
    testCases: [
      { input: '{"nums": [5,3,1,4,2], "strategy": "bubble"}', expectedOutput: '[1,2,3,4,5]', isHidden: false, order: 0 },
      { input: '{"nums": [9,7,5,3,1], "strategy": "selection"}', expectedOutput: '[1,3,5,7,9]', isHidden: false, order: 1 },
      { input: '{"nums": [3,1,4,1,5], "strategy": "insertion"}', expectedOutput: '[1,1,3,4,5]', isHidden: false, order: 2 },
      { input: '{"nums": [1], "strategy": "bubble"}', expectedOutput: '[1]', isHidden: true, order: 3 },
      { input: '{"nums": [1,2,3], "strategy": "selection"}', expectedOutput: '[1,2,3]', isHidden: true, order: 4 },
      { input: '{"nums": [-1,5,-3,2,0], "strategy": "insertion"}', expectedOutput: '[-3,-1,0,2,5]', isHidden: true, order: 5 },
    ],
  },
  {
    slug: 'singleton-pattern-coding',
    title: 'Implement Singleton Counter',
    description: 'Implement a singleton counter. Multiple "getInstance" calls should return the same instance. Operations: ["getInstance id", "increment id", "getCount id"]. Return counts for getCount operations.',
    difficulty: 'easy',
    category: 'Creational Patterns',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 15,
    keyTopics: ['Singleton Pattern', 'Encapsulation', 'Global State'],
    interviewerNotes: 'Simple pattern but discuss thread safety and testing difficulties.',
    isCodingQuestion: true,
    functionSignature: 'solution(operations: string[]) -> number[]',
    constraints: 'Up to 1000 operations',
    examples: [
      { input: '["getInstance A","increment A","increment A","getCount A","getInstance B","getCount B"]', output: '[2,2]' },
    ],
    starterCode: {
      javascript: `function solution(operations) {\n  // Implement Singleton Counter\n  // All instances should share the same count\n}`,
      python: `def solution(operations):\n    # Implement Singleton Counter\n    pass`,
    },
    solutionCode: {
      javascript: `function solution(operations) {\n  let instance = null;\n  let count = 0;\n  const results = [];\n  for (const op of operations) {\n    const parts = op.split(' ');\n    if (parts[0] === 'getInstance') {\n      if (!instance) instance = { count };\n    } else if (parts[0] === 'increment') {\n      count++;\n    } else if (parts[0] === 'getCount') {\n      results.push(count);\n    }\n  }\n  return results;\n}`,
    },
    testCases: [
      { input: '["getInstance A","increment A","increment A","getCount A","getInstance B","getCount B"]', expectedOutput: '[2,2]', isHidden: false, order: 0 },
      { input: '["getCount A"]', expectedOutput: '[0]', isHidden: false, order: 1 },
      { input: '["getInstance A","increment A","getInstance B","increment B","getCount A"]', expectedOutput: '[2]', isHidden: true, order: 2 },
      { input: '["increment X","increment X","increment X","getCount X"]', expectedOutput: '[3]', isHidden: true, order: 3 },
    ],
  },
];

async function main() {
  console.log('Seeding coding questions with test cases...');

  for (const q of codingQuestions) {
    const { testCases, ...questionData } = q;

    const existing = await prisma.interviewQuestion.findUnique({ where: { slug: q.slug } });

    if (existing) {
      await prisma.interviewQuestion.update({
        where: { slug: q.slug },
        data: {
          ...questionData,
          isCodingQuestion: true,
          starterCode: questionData.starterCode as any,
          solutionCode: questionData.solutionCode as any,
          examples: questionData.examples as any,
        },
      });

      await prisma.testCase.deleteMany({ where: { questionId: existing.id } });
      for (const tc of testCases) {
        await prisma.testCase.create({
          data: { ...tc, questionId: existing.id },
        });
      }
      console.log(`  Updated: ${q.title} (${testCases.length} test cases)`);
    } else {
      const created = await prisma.interviewQuestion.create({
        data: {
          ...questionData,
          isCodingQuestion: true,
          starterCode: questionData.starterCode as any,
          solutionCode: questionData.solutionCode as any,
          examples: questionData.examples as any,
        },
      });

      for (const tc of testCases) {
        await prisma.testCase.create({
          data: { ...tc, questionId: created.id },
        });
      }
      console.log(`  Created: ${q.title} (${testCases.length} test cases)`);
    }
  }

  console.log(`\nSeeded ${codingQuestions.length} coding questions successfully.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
