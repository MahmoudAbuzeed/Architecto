import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── ACHIEVEMENTS ─────────────────────────────────────────────────────

const ACHIEVEMENTS = [
  // Learning
  { slug: 'first-steps', title: 'First Steps', description: 'Complete your first topic', icon: '🎯', category: 'LEARNING', xpReward: 25 },
  { slug: 'topic-5', title: 'Getting Started', description: 'Complete 5 topics', icon: '📚', category: 'LEARNING', xpReward: 50 },
  { slug: 'topic-10', title: 'Momentum', description: 'Complete 10 topics', icon: '📈', category: 'LEARNING', xpReward: 75 },
  { slug: 'topic-20', title: 'Knowledge Seeker', description: 'Complete 20 topics', icon: '🧠', category: 'LEARNING', xpReward: 100 },
  { slug: 'deep-diver', title: 'Deep Diver', description: 'Complete your first deep dive', icon: '🤿', category: 'LEARNING', xpReward: 60 },
  { slug: 'sprint-week', title: 'Sprint Week', description: 'Complete 5 topics in a single week', icon: '🏃', category: 'LEARNING', xpReward: 80 },
  { slug: 'topic-50', title: 'Scholar', description: 'Complete 50 topics', icon: '🎓', category: 'LEARNING', xpReward: 200 },
  { slug: 'category-champion', title: 'Category Champion', description: 'Complete all topics in a category', icon: '🏆', category: 'LEARNING', xpReward: 300 },
  { slug: 'speed-demon', title: 'Speed Demon', description: 'Complete a topic in under 15 minutes', icon: '⚡', category: 'LEARNING', xpReward: 50 },
  { slug: 'assessment-ace', title: 'Assessment Ace', description: 'Score ADVANCED on your first assessment', icon: '🌟', category: 'LEARNING', xpReward: 150 },
  // Coding
  { slug: 'first-solve', title: 'First Blood', description: 'Solve your first coding challenge', icon: '💻', category: 'CODING', xpReward: 30 },
  { slug: 'challenge-5', title: 'Code Warrior', description: 'Solve 5 coding challenges', icon: '⚔️', category: 'CODING', xpReward: 75 },
  { slug: 'challenge-20', title: 'Code Crusher', description: 'Solve 20 coding challenges', icon: '🔥', category: 'CODING', xpReward: 150 },
  { slug: 'challenge-50', title: 'Algorithm Master', description: 'Solve 50 coding challenges', icon: '🤖', category: 'CODING', xpReward: 300 },
  { slug: 'perfect-submission', title: 'Perfect Score', description: 'Submit a solution that passes all test cases on the first try', icon: '💯', category: 'CODING', xpReward: 100 },
  // Streaks
  { slug: 'streak-3', title: 'On a Roll', description: 'Maintain a 3-day learning streak', icon: '🔥', category: 'STREAK', xpReward: 30 },
  { slug: 'streak-7', title: 'Week Warrior', description: 'Maintain a 7-day learning streak', icon: '🗓️', category: 'STREAK', xpReward: 75 },
  { slug: 'streak-14', title: 'Fortnight Focus', description: 'Maintain a 14-day learning streak', icon: '📆', category: 'STREAK', xpReward: 140 },
  { slug: 'streak-30', title: 'Unstoppable', description: 'Maintain a 30-day learning streak', icon: '🚀', category: 'STREAK', xpReward: 250 },
  // Quizzes
  { slug: 'quiz-first', title: 'Quiz Starter', description: 'Complete your first quiz', icon: '❓', category: 'LEARNING', xpReward: 20 },
  { slug: 'quiz-master', title: 'Quiz Master', description: 'Achieve 90%+ accuracy over 20 quiz questions', icon: '🎖️', category: 'LEARNING', xpReward: 200 },
  { slug: 'perfect-quiz', title: 'Flawless', description: 'Answer all questions correctly in a quiz', icon: '✨', category: 'LEARNING', xpReward: 50 },
  // Mastery
  { slug: 'mastery-silver', title: 'Silver Sage', description: 'Reach Silver mastery on 5 topics', icon: '🥈', category: 'MASTERY', xpReward: 100 },
  { slug: 'mastery-gold', title: 'Golden Mind', description: 'Reach Gold mastery on 5 topics', icon: '🥇', category: 'MASTERY', xpReward: 250 },
  { slug: 'first-review', title: 'Coming Back', description: 'Complete your first spaced-repetition review', icon: '🔁', category: 'MASTERY', xpReward: 30 },
  { slug: 'review-regular', title: 'Review Regular', description: 'Complete 10 spaced repetition reviews', icon: '🔄', category: 'MASTERY', xpReward: 75 },
  // Special
  { slug: 'xp-1000', title: 'Experience Gained', description: 'Earn 1,000 total XP', icon: '⭐', category: 'SPECIAL', xpReward: 0 },
  { slug: 'xp-5000', title: 'XP Millionaire', description: 'Earn 5,000 total XP', icon: '💫', category: 'SPECIAL', xpReward: 0 },
  { slug: 'coop-quest-1', title: 'Better Together', description: 'Complete a cooperative weekly quest with a study buddy', icon: '🤝', category: 'SPECIAL', xpReward: 50 },
];

// ─── LEARN CHALLENGES ────────────────────────────────────────────────

const CHALLENGES = [
  // SYSTEM DESIGN challenges
  {
    slug: 'lru-cache-impl',
    topicSlug: 'caching-strategies',
    title: 'Implement LRU Cache',
    description: 'Design and implement a Least Recently Used (LRU) cache that supports O(1) get and put operations.',
    difficulty: 'medium',
    hints: [
      'Use a HashMap + Doubly Linked List for O(1) operations',
      'The most recently accessed item goes to the front',
      'When capacity is full, remove the item at the back (least recently used)',
    ],
    starterCode: {
      javascript: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    // Initialize your data structures here
  }

  get(key) {
    // Return value if found, -1 if not
  }

  put(key, value) {
    // Insert or update key-value pair
  }
}`,
      python: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # Initialize your data structures here

    def get(self, key: int) -> int:
        # Return value if found, -1 if not
        pass

    def put(self, key: int, value: int) -> None:
        # Insert or update key-value pair
        pass`,
    },
    testCases: [
      { input: 'cache = LRUCache(2); cache.put(1,1); cache.put(2,2); cache.get(1)', expectedOutput: '1', isHidden: false, order: 0 },
      { input: 'cache = LRUCache(2); cache.put(1,1); cache.put(2,2); cache.put(3,3); cache.get(2)', expectedOutput: '2', isHidden: false, order: 1 },
      { input: 'cache = LRUCache(1); cache.put(1,1); cache.put(2,2); cache.get(1)', expectedOutput: '-1', isHidden: true, order: 2 },
    ],
  },
  {
    slug: 'rate-limiter-impl',
    topicSlug: 'rate-limiting',
    title: 'Token Bucket Rate Limiter',
    description: 'Implement a token bucket rate limiter that allows at most N requests per second.',
    difficulty: 'medium',
    hints: [
      'Tokens refill at a constant rate',
      'Each request consumes one token',
      'Track the last refill time to calculate how many tokens to add',
    ],
    starterCode: {
      javascript: `class RateLimiter {
  constructor(maxTokens, refillRate) {
    // maxTokens: max tokens in bucket
    // refillRate: tokens per second
    this.maxTokens = maxTokens;
    this.refillRate = refillRate;
    // Initialize state here
  }

  allowRequest() {
    // Return true if request is allowed, false if rate limited
  }
}`,
      python: `import time

class RateLimiter:
    def __init__(self, max_tokens: int, refill_rate: float):
        # max_tokens: max tokens in bucket
        # refill_rate: tokens per second
        self.max_tokens = max_tokens
        self.refill_rate = refill_rate
        # Initialize state here

    def allow_request(self) -> bool:
        # Return True if request is allowed, False if rate limited
        pass`,
    },
    testCases: [
      { input: 'limiter = RateLimiter(5, 1); [limiter.allowRequest() for _ in range(5)]', expectedOutput: '[True, True, True, True, True]', isHidden: false, order: 0 },
      { input: 'limiter = RateLimiter(2, 1); limiter.allowRequest(); limiter.allowRequest(); limiter.allowRequest()', expectedOutput: 'False', isHidden: false, order: 1 },
    ],
  },
  // PROBLEM SOLVING challenges
  {
    slug: 'two-sum',
    topicSlug: 'hash-maps',
    title: 'Two Sum',
    description: 'Given an array of integers and a target, return indices of two numbers that add up to the target.',
    difficulty: 'easy',
    hints: [
      'Think about what complement each number needs',
      'A HashMap lets you check for the complement in O(1)',
      'Store number → index as you iterate',
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Return [i, j] where nums[i] + nums[j] === target
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Return [i, j] where nums[i] + nums[j] == target
    pass`,
      java: `public int[] twoSum(int[] nums, int target) {
    // Return {i, j} where nums[i] + nums[j] == target
}`,
    },
    testCases: [
      { input: 'twoSum([2,7,11,15], 9)', expectedOutput: '[0,1]', isHidden: false, order: 0, explanation: '2+7=9' },
      { input: 'twoSum([3,2,4], 6)', expectedOutput: '[1,2]', isHidden: false, order: 1 },
      { input: 'twoSum([3,3], 6)', expectedOutput: '[0,1]', isHidden: true, order: 2 },
    ],
  },
  {
    slug: 'longest-substring-no-repeat',
    topicSlug: 'sliding-window',
    title: 'Longest Substring Without Repeating Characters',
    description: 'Find the length of the longest substring without repeating characters.',
    difficulty: 'medium',
    hints: [
      'Use two pointers (left and right) to form a sliding window',
      'Expand right, shrink left when a duplicate is found',
      'A HashMap tracks the last seen index of each character',
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {
  // Return the length of the longest substring without repeating chars
}`,
      python: `def length_of_longest_substring(s: str) -> int:
    # Return the length of the longest substring without repeating chars
    pass`,
    },
    testCases: [
      { input: 'lengthOfLongestSubstring("abcabcbb")', expectedOutput: '3', isHidden: false, order: 0, explanation: '"abc"' },
      { input: 'lengthOfLongestSubstring("bbbbb")', expectedOutput: '1', isHidden: false, order: 1 },
      { input: 'lengthOfLongestSubstring("pwwkew")', expectedOutput: '3', isHidden: true, order: 2 },
    ],
  },
  {
    slug: 'valid-parentheses',
    topicSlug: 'stacks-queues',
    title: 'Valid Parentheses',
    description: 'Given a string with brackets, determine if the brackets are valid (properly opened and closed).',
    difficulty: 'easy',
    hints: [
      'Use a stack — push opening brackets, pop for closing brackets',
      "If the stack is empty when you see a closing bracket, it's invalid",
      'At the end, the stack should be empty',
    ],
    starterCode: {
      javascript: `function isValid(s) {
  // Return true if brackets are valid, false otherwise
}`,
      python: `def is_valid(s: str) -> bool:
    # Return True if brackets are valid, False otherwise
    pass`,
    },
    testCases: [
      { input: 'isValid("()")', expectedOutput: 'true', isHidden: false, order: 0 },
      { input: 'isValid("()[]{}")', expectedOutput: 'true', isHidden: false, order: 1 },
      { input: 'isValid("(]")', expectedOutput: 'false', isHidden: false, order: 2 },
      { input: 'isValid("{[]}")', expectedOutput: 'true', isHidden: true, order: 3 },
    ],
  },
  // DATA STRUCTURES challenges
  {
    slug: 'binary-search-impl',
    topicSlug: 'binary-search',
    title: 'Binary Search',
    description: 'Implement binary search on a sorted array. Return the index of target, or -1 if not found.',
    difficulty: 'easy',
    hints: [
      'Maintain left and right pointers',
      'Check the middle element each iteration',
      'Narrow the search range based on comparison with target',
    ],
    starterCode: {
      javascript: `function binarySearch(nums, target) {
  // Return index of target in sorted nums, or -1 if not found
}`,
      python: `def binary_search(nums: list[int], target: int) -> int:
    # Return index of target in sorted nums, or -1 if not found
    pass`,
    },
    testCases: [
      { input: 'binarySearch([-1,0,3,5,9,12], 9)', expectedOutput: '4', isHidden: false, order: 0 },
      { input: 'binarySearch([-1,0,3,5,9,12], 2)', expectedOutput: '-1', isHidden: false, order: 1 },
      { input: 'binarySearch([1], 1)', expectedOutput: '0', isHidden: true, order: 2 },
    ],
  },
  {
    slug: 'bst-insert',
    topicSlug: 'binary-search-trees',
    title: 'BST Insertion',
    description: 'Insert a value into a Binary Search Tree and return the root node.',
    difficulty: 'medium',
    hints: [
      'If root is null, create a new node',
      'Go left if value < root.val, right if value > root.val',
      'Recursion makes this elegant',
    ],
    starterCode: {
      javascript: `class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = this.right = null;
  }
}

function insertIntoBST(root, val) {
  // Insert val into BST rooted at root, return new root
}`,
      python: `class TreeNode:
    def __init__(self, val=0):
        self.val = val
        self.left = self.right = None

def insert_into_bst(root, val: int):
    # Insert val into BST rooted at root, return new root
    pass`,
    },
    testCases: [
      { input: 'insert into BST [4,2,7,1,3] value 5', expectedOutput: '[4,2,7,1,3,5]', isHidden: false, order: 0 },
    ],
  },
  // DESIGN PATTERNS challenges
  {
    slug: 'singleton-pattern',
    topicSlug: 'creational-patterns',
    title: 'Thread-Safe Singleton',
    description: 'Implement a thread-safe Singleton pattern that ensures only one instance is created.',
    difficulty: 'easy',
    hints: [
      'Use a class-level variable to store the single instance',
      'The constructor should be private or use a factory method',
      'Lazy initialization: create the instance only when first requested',
    ],
    starterCode: {
      javascript: `class Database {
  // Implement singleton pattern
  // Only one Database connection should ever exist

  static getInstance() {
    // Return the single instance
  }

  query(sql) {
    return \`Executing: \${sql}\`;
  }
}`,
      python: `class Database:
    _instance = None

    def __new__(cls):
        # Ensure only one instance is created
        pass

    def query(self, sql: str) -> str:
        return f"Executing: {sql}"`,
    },
    testCases: [
      { input: 'Database.getInstance() === Database.getInstance()', expectedOutput: 'true', isHidden: false, order: 0, explanation: 'Same instance returned' },
      { input: 'db1 = Database.getInstance(); db2 = Database.getInstance(); db1 is db2', expectedOutput: 'True', isHidden: true, order: 1 },
    ],
  },
  {
    slug: 'observer-pattern',
    topicSlug: 'behavioral-patterns',
    title: 'Event System (Observer Pattern)',
    description: 'Implement a simple event system using the Observer pattern with subscribe, unsubscribe, and emit methods.',
    difficulty: 'medium',
    hints: [
      'Maintain a dictionary of event → list of callbacks',
      'subscribe adds a callback to the event list',
      'emit calls all callbacks for that event with the data',
    ],
    starterCode: {
      javascript: `class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    // Subscribe to an event
  }

  off(event, callback) {
    // Unsubscribe from an event
  }

  emit(event, data) {
    // Trigger all callbacks for this event
  }
}`,
      python: `class EventEmitter:
    def __init__(self):
        self.events = {}

    def on(self, event: str, callback) -> None:
        # Subscribe to an event
        pass

    def off(self, event: str, callback) -> None:
        # Unsubscribe from an event
        pass

    def emit(self, event: str, data=None) -> None:
        # Trigger all callbacks for this event
        pass`,
    },
    testCases: [
      { input: 'emitter = new EventEmitter(); results=[]; emitter.on("data", (d) => results.push(d)); emitter.emit("data", 42); results[0]', expectedOutput: '42', isHidden: false, order: 0 },
      { input: 'emitter = new EventEmitter(); count=0; fn=()=>count++; emitter.on("click",fn); emitter.emit("click"); emitter.off("click",fn); emitter.emit("click"); count', expectedOutput: '1', isHidden: false, order: 1 },
    ],
  },
];

// ─── LEARN QUIZZES ────────────────────────────────────────────────────

const QUIZZES = [
  {
    topicSlug: 'caching-strategies',
    phase: 2,
    questions: [
      {
        question: 'Which caching strategy writes data to cache AND database simultaneously?',
        type: 'MCQ',
        options: ['Cache-Aside', 'Write-Through', 'Write-Back', 'Refresh-Ahead'],
        correctAnswer: 'Write-Through',
        explanation: 'Write-Through writes to both cache and database at the same time, ensuring consistency but at higher write latency.',
        order: 0,
      },
      {
        question: 'What does "cache eviction policy" LRU stand for?',
        type: 'MCQ',
        options: ['Last Recently Used', 'Least Recently Used', 'Least Required Utilization', 'Last Required Update'],
        correctAnswer: 'Least Recently Used',
        explanation: 'LRU (Least Recently Used) evicts the item that was accessed least recently when the cache is full.',
        order: 1,
      },
      {
        question: 'Cache-Aside (Lazy Loading) loads data into cache only when requested.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Correct! Cache-Aside loads data on cache miss — the application checks cache first, and on miss, loads from DB and populates cache.',
        order: 2,
      },
    ],
  },
  {
    topicSlug: 'load-balancing',
    phase: 2,
    questions: [
      {
        question: 'Which load balancing algorithm sends each new request to the next server in rotation?',
        type: 'MCQ',
        options: ['Least Connections', 'Round Robin', 'IP Hash', 'Random'],
        correctAnswer: 'Round Robin',
        explanation: 'Round Robin distributes requests evenly by cycling through servers in order. Simple and effective for uniform request loads.',
        order: 0,
      },
      {
        question: 'What is a "sticky session" in load balancing?',
        type: 'MCQ',
        options: [
          'Sessions that never expire',
          'Routing the same user to the same server on every request',
          'Sessions stored in a shared database',
          'Sessions encrypted with SSL',
        ],
        correctAnswer: 'Routing the same user to the same server on every request',
        explanation: 'Sticky sessions (session affinity) ensure a user always hits the same server, useful for stateful applications but can cause uneven load.',
        order: 1,
      },
    ],
  },
  {
    topicSlug: 'two-pointers',
    phase: 2,
    questions: [
      {
        question: 'What is the time complexity of the Two Pointers technique for finding a pair with a given sum in a sorted array?',
        type: 'MCQ',
        options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'],
        correctAnswer: 'O(n)',
        explanation: 'Two pointers scan from both ends toward the middle, requiring only one pass through the array — O(n) time complexity.',
        order: 0,
      },
      {
        question: 'What does this code output?\n```js\nconst nums = [1,2,3,4,5];\nlet l = 0, r = nums.length - 1;\nwhile(l < r) { l++; r--; }\nconsole.log(l);\n```',
        type: 'CODE_OUTPUT',
        codeSnippet: 'const nums = [1,2,3,4,5];\nlet l = 0, r = nums.length - 1;\nwhile(l < r) { l++; r--; }\nconsole.log(l);',
        options: ['1', '2', '3', '4'],
        correctAnswer: '2',
        explanation: 'The pointers meet at index 2 (the middle of a 5-element array). l starts at 0 and r at 4; after 2 iterations l=2, r=2.',
        order: 1,
      },
    ],
  },
  {
    topicSlug: 'sliding-window',
    phase: 2,
    questions: [
      {
        question: 'The sliding window technique is most useful when the problem involves:',
        type: 'MCQ',
        options: [
          'Finding the shortest path in a graph',
          'Contiguous subarrays or substrings',
          'Sorting an array',
          'Balanced parentheses',
        ],
        correctAnswer: 'Contiguous subarrays or substrings',
        explanation: 'Sliding window works on contiguous sequences — you maintain a window (range of indices) and slide it across the array/string.',
        order: 0,
      },
    ],
  },
  {
    topicSlug: 'arrays-and-strings',
    phase: 2,
    questions: [
      {
        question: 'What is the time complexity to access an element by index in an array?',
        type: 'MCQ',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
        correctAnswer: 'O(1)',
        explanation: 'Arrays store elements in contiguous memory, so index-based access is constant time — the memory address is computed directly.',
        order: 0,
      },
      {
        question: 'String concatenation using += in a loop has O(n²) time complexity in most languages.',
        type: 'TRUE_FALSE',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Each concatenation creates a new string, copying all existing characters. Use array join or StringBuilder for O(n) concatenation.',
        order: 1,
      },
    ],
  },
  {
    topicSlug: 'singleton-pattern',
    phase: 2,
    questions: [
      {
        question: 'Which problem does the Singleton pattern solve?',
        type: 'MCQ',
        options: [
          'Creating families of related objects',
          'Ensuring only one instance of a class exists',
          'Adding behavior to objects dynamically',
          'Defining a family of algorithms',
        ],
        correctAnswer: 'Ensuring only one instance of a class exists',
        explanation: 'Singleton ensures a class has only one instance and provides a global access point to it — common for database connections, config managers.',
        order: 0,
      },
      {
        question: 'Singleton is considered an anti-pattern in unit testing because:',
        type: 'MCQ',
        options: [
          'It uses too much memory',
          'It makes tests slow',
          'Global state makes tests interdependent and hard to isolate',
          'Singletons cannot be mocked',
        ],
        correctAnswer: 'Global state makes tests interdependent and hard to isolate',
        explanation: 'Singletons hold global state that persists between tests, making tests order-dependent and difficult to isolate. Use dependency injection instead.',
        order: 1,
      },
    ],
  },
];

async function main() {
  console.log('Seeding gamification data...');

  // Achievements
  console.log('Seeding achievements...');
  let achCreated = 0;
  for (const ach of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug: ach.slug },
      create: ach,
      update: { title: ach.title, description: ach.description, icon: ach.icon, category: ach.category, xpReward: ach.xpReward },
    });
    achCreated++;
  }
  console.log(`✓ ${achCreated} achievements seeded`);

  // Learn Challenges
  console.log('Seeding learn challenges...');
  let chalCreated = 0;
  for (const chal of CHALLENGES) {
    const { testCases, ...chalData } = chal;
    const created = await prisma.learnChallenge.upsert({
      where: { slug: chalData.slug },
      create: { ...chalData, order: chalCreated },
      update: { title: chalData.title, description: chalData.description, difficulty: chalData.difficulty, hints: chalData.hints, starterCode: chalData.starterCode },
    });

    // Upsert test cases
    await prisma.learnTestCase.deleteMany({ where: { challengeId: created.id } });
    for (const tc of testCases) {
      await prisma.learnTestCase.create({
        data: { challengeId: created.id, ...tc },
      });
    }
    chalCreated++;
  }
  console.log(`✓ ${chalCreated} challenges seeded`);

  // Learn Quizzes
  console.log('Seeding learn quizzes...');
  let quizCreated = 0;
  for (const quiz of QUIZZES) {
    const { questions, topicSlug, phase } = quiz;

    // Find or create quiz (LearnQuiz has no unique slug, so use findFirst + upsert-style logic)
    let quizRecord = await prisma.learnQuiz.findFirst({ where: { topicSlug, phase } });
    if (!quizRecord) {
      quizRecord = await prisma.learnQuiz.create({ data: { topicSlug, phase, order: 0 } });
    }

    // Quiz questions are pure seed data with no natural unique key — delete+recreate is safe
    await prisma.learnQuizQuestion.deleteMany({ where: { quizId: quizRecord.id } });
    for (const q of questions) {
      await prisma.learnQuizQuestion.create({ data: { quizId: quizRecord.id, ...q } });
    }
    quizCreated++;
  }
  console.log(`✓ ${quizCreated} quizzes seeded`);

  console.log('\nGameification seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error seeding gamification:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
