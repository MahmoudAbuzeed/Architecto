export type AccountType = 'SOLO' | 'ENTERPRISE';

export type LearningTrack =
  | 'SYSTEM_DESIGN'
  | 'WEB_DEVELOPMENT'
  | 'MOBILE_DEVELOPMENT'
  | 'DATA_AI'
  | 'INFRASTRUCTURE'
  | 'QUALITY_TESTING'
  | 'AGILE_PROCESS'
  | 'PRODUCT_MANAGEMENT'
  | 'UX_DESIGN'
  | 'FUNDAMENTALS';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  credits: number;
  totalCreditsUsed: number;
  isEmailVerified?: boolean;
  isAdmin?: boolean;
  gender?: 'male' | 'female' | null;
  /** Arabic TTS voice style. null/undefined = auto (backend picks: multilingual for ar-EG/ar-SA, dialect for long-tail). */
  arabicVoiceStyle?: 'dialect' | 'multilingual' | null;
  accountType?: AccountType;
  primaryTrack?: LearningTrack;
  additionalTracks?: LearningTrack[];
  companyName?: string | null;
  createdAt?: string;
  /** Present when profile is loaded from /auth/me or login; used for plan-gated features (e.g. generateTopics). */
  subscription?: { planSlug: string; status: string; currentPeriodEnd?: string | null } | null;
  /** True for a free-tier user who has spent their one free design — the Design tool is locked behind an upgrade. */
  freeDesignLocked?: boolean;
  /** True for a free-tier user who has spent their one free AI career path — the generator is locked behind an upgrade. */
  freeCareerPathLocked?: boolean;
  /** True for a free-tier user who has spent their one free interview-prep session — Interview Prep is locked behind an upgrade. */
  freeInterviewPrepLocked?: boolean;
  /** True for a free-tier user who has spent their one free mock interview — Mock Interview is locked behind an upgrade. */
  freeMockInterviewLocked?: boolean;
  /** True for a free-tier user who has spent their one free AI-generated topic — topic generation is locked behind an upgrade. */
  freeTopicLocked?: boolean;
}

// ─── Credits & Subscriptions ────────────────────────────────────────

export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'PAST_DUE' | 'PAUSED' | 'EXPIRED';
export type CreditTransactionType = 'INITIAL_GRANT' | 'SUBSCRIPTION_GRANT' | 'SUBSCRIPTION_RESET' | 'TOP_UP' | 'USAGE' | 'ADMIN_ADJUSTMENT';

export interface PlanLimits {
  designs: number;
  analyses: number;
  interviewsPerMonth: number;
  learnTopics: boolean;
  learnTracks: number;
  iacExport: boolean;
  teamSeats: number;
  cicdIntegration: boolean;
  sharedWorkspace: boolean;
  adrLog: boolean;
  priorityAi: boolean;
}

export type PaymentProviderId = 'LEMON_SQUEEZY' | 'STRIPE' | 'PADDLE' | 'PAYMOB';

export interface ProviderPricing {
  currency: string;
  monthlyAmount?: number;
  offerMonthlyAmount?: number; // discounted monthly price (mirrors USD offerPrice)
  annualAmount?: number;
  amount?: number; // top-ups
}

export interface ProviderInfo {
  id: PaymentProviderId;
  supportsAutoRenew: boolean;
  supportsPortal: boolean;
}

export interface Plan {
  slug: string;
  name: string;
  description: string;
  price: number;
  offerPrice?: number;
  annualPrice?: number;
  credits: number;
  creditsPerSeat?: number;
  features: string[];
  limits?: PlanLimits;
  providerPricing?: Partial<Record<PaymentProviderId, ProviderPricing>>;
}

export interface TopUp {
  slug: string;
  name: string;
  price: number;
  /** Days of full Pro access this pass grants (top-ups are day passes, not credit bundles). */
  days: number;
  providerPricing?: Partial<Record<PaymentProviderId, ProviderPricing>>;
}

export type BillingCycle = 'MONTHLY' | 'ANNUAL';

export interface Subscription {
  id: string;
  userId: string;
  planSlug: string;
  status: SubscriptionStatus;
  provider: PaymentProviderId;
  providerSubscriptionId: string;
  providerCustomerId: string;
  providerOrderId?: string | null;
  billingCycle: BillingCycle;
  creditsPerPeriod: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
  supportsPortal?: boolean;
  supportsAutoRenew?: boolean;
  plan?: Plan | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  type: CreditTransactionType;
  description?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  creditsUsed: number;
  model: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  requiresTwoFactor?: boolean;
  userId?: string;
  requiresVerification?: boolean;
  email?: string;
  message?: string;
}

// ─── Two-Factor Auth ────────────────────────────────────────────────

export interface TwoFactorSetup {
  secret: string;
  otpauthUri: string;
}

// ─── API Keys ───────────────────────────────────────────────────────

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface ApiKeyCreated extends ApiKey {
  key: string;
}

// ─── Webhooks ───────────────────────────────────────────────────────

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
}

export interface WebhookDelivery {
  id: string;
  event: string;
  statusCode: number | null;
  success: boolean;
  createdAt: string;
}

export type SessionStatus = 'INTERVIEWING' | 'GENERATING' | 'COMPLETED';
export type SessionMode = 'DESIGN' | 'LEARN' | 'ANALYZE' | 'INTERVIEW';
export type MessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface MessageAttachment {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  sessionId: string;
  createdAt: string;
  attachments?: MessageAttachment[];
}

export interface DesignSession {
  id: string;
  title: string;
  description?: string;
  status: SessionStatus;
  mode: SessionMode;
  topicSlug?: string;
  language?: string;
  userId: string;
  messages: Message[];
  design?: Design | null;
  mockPhase?: { phaseType: string } | null;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
}

export interface DesignComponent {
  name: string;
  type: string;
  description: string;
  technology: string;
  responsibilities: string[];
  communicatesWith: string[];
  scalingApproach?: string;
  failureMode?: string;
}

export interface DesignDiagrams {
  architecture: string;
  sequence: string;
  dataFlow: string;
}

export interface DatabaseInfo {
  name: string;
  type: string;
  purpose: string;
  schema: string;
  scalingStrategy: string;
  backupStrategy?: string;
}

export interface DatabaseDesign {
  recommendation: string;
  databases: DatabaseInfo[];
}

export interface ApiContract {
  endpoint: string;
  method: string;
  description: string;
  service: string;
  authentication?: string;
  requestBody: string;
  responseBody: string;
  errorCases?: string;
}

export interface ScalingNotes {
  strategy: string;
  bottlenecks: string[];
  caching: string;
  loadBalancing: string;
  estimatedCapacity: string;
  growthPath?: string;
}

export interface Tradeoff {
  decision: string;
  alternatives: string[];
  reasoning: string;
  risks: string;
  reversibility?: string;
}

export interface TechStack {
  frontend: string;
  backend: string;
  databases: string;
  infrastructure: string;
  monitoring: string;
  security?: string;
  cicd?: string;
  reasoning: string;
}

export interface Design {
  id: string;
  sessionId: string;
  summary: string;
  components: DesignComponent[];
  diagrams: DesignDiagrams;
  databaseDesign: DatabaseDesign;
  apiContracts: ApiContract[];
  scalingNotes: ScalingNotes;
  tradeoffs: Tradeoff[];
  techStack: TechStack;
  createdAt: string;
  updatedAt: string;
}

// ─── Templates ───────────────────────────────────────────────────────

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  difficulty: string;
  tags: string[];
  designJson?: Design;
  isFeatured?: boolean;
  usageCount: number;
  createdAt: string;
}

// ─── Design Scoring ──────────────────────────────────────────────────

export interface DesignScore {
  id: string;
  designId: string;
  overallScore: number;
  reliability: number;
  scalability: number;
  security: number;
  costEfficiency: number;
  maintainability: number;
  performance: number;
  feedback: Record<string, string>;
  recommendations: string[];
  rubricResults?: RubricResult[] | null;
  /** Per-dimension actionable steps to raise the score. */
  improvements?: Record<string, string[]> | null;
  createdAt: string;
}

export interface RubricResult {
  requirement: string;
  status: 'met' | 'partial' | 'unmet';
  note?: string;
}

// ─── Design Versioning ───────────────────────────────────────────────

export interface DesignVersion {
  id: string;
  version: number;
  label?: string;
  designJson?: Design;
  changeNote?: string;
  createdAt: string;
}

// ─── Public Gallery ──────────────────────────────────────────────────

export interface PublishedDesign {
  id: string;
  sessionId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  designJson: Design;
  viewCount: number;
  forkCount: number;
  likeCount: number;
  slug: string;
  author?: { name: string };
  createdAt: string;
  updatedAt: string;
  /** AI grade badge — present when the design was scored (social proof). */
  score?: {
    overallScore: number;
    rubricMet: number;
    rubricTotal: number;
    challengeTitle: string | null;
  } | null;
}

// ─── Export ──────────────────────────────────────────────────────────

export type ExportFormat = 'docker-compose' | 'terraform' | 'kubernetes' | 'github-actions';

export interface ExportResult {
  format: ExportFormat;
  code: string;
  filename: string;
}

// ─── Learn Mode ─────────────────────────────────────────────────────

export type LearnerLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type LearnCategory =
  | 'SYSTEM_DESIGN'
  | 'PROBLEM_SOLVING'
  | 'DATA_STRUCTURES'
  | 'DESIGN_PATTERNS'
  | 'DEVOPS'
  | 'FRONTEND'
  | 'BACKEND'
  | 'MOBILE'
  | 'AI_ML'
  | 'SECURITY'
  | 'DATA_ENGINEERING'
  | 'IOS'
  | 'ANDROID'
  | 'MICROSERVICES'
  | 'TESTING'
  | 'CROSS_PLATFORM'
  // Fundamentals branch
  | 'ALGORITHMS'
  | 'OOP'
  | 'FUNCTIONAL_PROGRAMMING'
  | 'CONCURRENCY'
  | 'DATABASES_FUNDAMENTALS'
  | 'CLEAN_CODE'
  | 'SOFTWARE_ENGINEERING'
  | 'COMPUTER_NETWORKS'
  // Web Development branch
  | 'WEB_PERFORMANCE'
  | 'ACCESSIBILITY'
  | 'GRAPHQL'
  | 'FULLSTACK'
  | 'PWA'
  | 'TYPESCRIPT'
  | 'CSS_ARCHITECTURE'
  | 'REACT_ECOSYSTEM'
  | 'REALTIME_WEB'
  // Mobile Development branch
  | 'FLUTTER'
  | 'MOBILE_PERFORMANCE'
  | 'AR_VR'
  | 'REACT_NATIVE'
  | 'KOTLIN_MULTIPLATFORM'
  | 'MOBILE_ARCHITECTURE'
  | 'MOBILE_CI_CD'
  // Architecture branch
  | 'DISTRIBUTED_SYSTEMS'
  | 'EVENT_DRIVEN'
  | 'CLOUD_ARCHITECTURE'
  | 'DDD'
  | 'API_DESIGN'
  | 'DATABASE_DESIGN'
  | 'MESSAGING_SYSTEMS'
  | 'SERVERLESS'
  | 'CACHING_STRATEGIES'
  // Data & AI branch
  | 'NLP'
  | 'COMPUTER_VISION'
  | 'MLOPS'
  | 'BIG_DATA'
  | 'DEEP_LEARNING'
  | 'GENERATIVE_AI'
  | 'DATA_SCIENCE'
  | 'DATA_VISUALIZATION'
  | 'RECOMMENDER_SYSTEMS'
  // Infrastructure branch
  | 'KUBERNETES'
  | 'CLOUD_PLATFORMS'
  | 'NETWORKING'
  | 'OBSERVABILITY'
  | 'SRE'
  | 'TERRAFORM'
  | 'DOCKER'
  | 'LINUX'
  | 'SERVICE_MESH'
  // Quality & Testing branch
  | 'MANUAL_TESTING'
  | 'AUTOMATION'
  | 'API_TESTING'
  | 'PERFORMANCE_TESTING'
  | 'MOBILE_QA'
  | 'TDD'
  | 'CI_CD'
  | 'SECURITY_TESTING'
  | 'ACCESSIBILITY_TESTING'
  | 'TEST_MANAGEMENT'
  | 'DATABASE_TESTING'
  // Agile & Process branch
  | 'SCRUM_MASTER'
  | 'PRODUCT_OWNER'
  | 'AGILE_COACHING'
  | 'KANBAN'
  | 'LEAN'
  | 'PROJECT_MANAGEMENT'
  // Product Management branch
  | 'UX_RESEARCH'
  | 'PRODUCT_ANALYTICS'
  | 'GROWTH'
  // UX & Design branch
  | 'UI_DESIGN'
  | 'INTERACTION_DESIGN'
  | 'UX_DESIGN'
  | 'DESIGN_SYSTEMS'
  // Agile & Process (expanded)
  | 'SAFE'
  | 'SPRINT_PLANNING'
  | 'RETROSPECTIVES'
  | 'AGILE_METRICS'
  | 'RELEASE_MANAGEMENT'
  | 'STAKEHOLDER_MANAGEMENT'
  // Product Management (expanded)
  | 'PRODUCT_STRATEGY'
  | 'PRODUCT_DISCOVERY'
  | 'ROADMAPPING'
  | 'USER_STORY_MAPPING'
  | 'PRIORITIZATION'
  | 'AB_TESTING'
  | 'PRODUCT_LED_GROWTH'
  | 'MARKET_RESEARCH'
  // UX & Design (expanded)
  | 'USER_TESTING'
  | 'INFORMATION_ARCHITECTURE'
  | 'ACCESSIBILITY_DESIGN'
  | 'MOTION_DESIGN'
  | 'DESIGN_THINKING'
  | 'CONTENT_STRATEGY';

export interface CategoryMeta {
  slug: LearnCategory;
  name: string;
  description: string;
  icon: string;
  tutorName: string;
  tutorTitle: string;
  locked?: boolean;
}

export interface CategoryBranchResponse {
  slug: string;
  label: string;
  icon: string;
  hex: string;
  categories: CategoryMeta[];
}

export interface CategoriesResponse {
  branches: CategoryBranchResponse[];
}

export interface LearnerProfile {
  id: string;
  category: LearnCategory;
  level: LearnerLevel;
  assessmentCompleted: boolean;
  assessmentSummary?: {
    skipped?: boolean;
    level: string;
    strengths?: string[];
    weaknesses?: string[];
    recommendedTopics?: string[];
    notes?: string;
  } | null;
  completedTopics: string[];
  currentTopicSlug?: string | null;
  customTopicOrder: string[];
  xp: number;
  currentStreak?: number;
  longestStreak?: number;
  lastActivityAt?: string | null;
  language?: string;
  dialect?: string | null;
}

export interface FreeSessionQuota {
  used: number;
  limit: number;
  remaining: number;
}

export interface LearnerProgress {
  profile: LearnerProfile;
  stats: {
    topicsCompleted: number;
    topicsTotal: number;
    topicsAvailable: number;
    percentComplete: number;
  };
  /**
   * Free-tier daily session quota. Present only for free users; undefined for
   * subscribers (no daily cap). Drives the "this is your free session for today"
   * confirm shown before starting a lesson/walkthrough.
   */
  freeSessions?: {
    lesson: FreeSessionQuota;
    walkthrough: FreeSessionQuota;
  };
}

export interface LearningTopic {
  slug: string;
  title: string;
  description: string;
  level: LearnerLevel;
  order: number;
  estimatedMinutes: number;
  learningObjectives: string[];
  category: LearnCategory;
  status: 'locked' | 'available' | 'completed';
  /** True if user has an in-progress session for this topic */
  inProgress?: boolean;
  /** Progress data for in-progress topics */
  progressData?: { messageCount: number; exercisesCompleted: number; exercisesCorrect: number };
  /** True if this topic was AI-generated by the user */
  isGenerated?: boolean;
  /** Prerequisite topic slugs (curriculum dependency graph) */
  prerequisites?: string[];
  /** Prerequisites not yet completed — present when locked by prerequisites */
  missingPrerequisites?: { slug: string; title: string }[];
  /** True when this topic is locked specifically because prerequisites are unmet */
  lockedByPrerequisites?: boolean;
}

// ─── Learn Gamification ─────────────────────────────────────────────

export interface LearnTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  order: number;
  explanation: string | null;
}

export interface LearnChallenge {
  id: string;
  slug: string;
  topicSlug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  starterCode: Record<string, string>;
  hints: string[];
  order: number;
  testCases: LearnTestCase[];
  userSubmission?: { status: string; testCasesPassed: number; totalTestCases: number; xpAwarded: number } | null;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'MCQ' | 'TRUE_FALSE' | 'CODE_OUTPUT' | 'FILL_BLANK';
  options: string[];
  codeSnippet?: string | null;
  order: number;
}

export interface QuizWithQuestions {
  id: string;
  topicSlug: string;
  phase: number;
  questions: QuizQuestion[];
  userAttempt?: { score: number; total: number; answers: Record<string, string> } | null;
}

export interface QuizSubmitResult {
  score: number;
  total: number;
  xpAwarded: number;
  results: Array<{ questionId: string; correct: boolean; correctAnswer: string; explanation: string }>;
}

export interface TopicMastery {
  masteryLevel: 'LEARNED' | 'REVIEWED' | 'MASTERED';
  nextReviewAt: string | null;
  reviewCount: number;
}

export interface LearnLeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalXp: number;
  topicsCompleted: number;
  challengesSolved: number;
  currentStreak: number;
  quizAccuracy: number;
}

export interface AchievementWithStatus {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface LearnAnalytics {
  totalXp: number;
  totalTopicsCompleted: number;
  totalChallengesSolved: number;
  quizAccuracy: number;
  categoryBreakdown: Array<{ category: string; xp: number; topicsCompleted: number; totalTopics: number; percentComplete: number }>;
  weeklyActivity: Array<{ date: string; topicsCompleted: number; xpEarned: number }>;
  velocity: { topicsThisWeek: number; topicsLastWeek: number };
  learningGaps: Array<{ category: string; percentComplete: number; topicsCompleted: number; totalTopics: number }>;
  reviewsDue: number;
  masteryBreakdown: { learned: number; reviewed: number; mastered: number };
}

// ─── Analyze Mode ───────────────────────────────────────────────────

export interface AnalysisReportSummary {
  id: string;
  projectName: string;
  overallScore: number | null;
  architecture: number | null;
  scalability: number | null;
  security: number | null;
  reliability: number | null;
  maintainability: number | null;
  devops: number | null;
  performance: number | null;
  createdAt: string;
  sessionId: string;
}

export interface ComponentFinding {
  name: string;
  status: 'good' | 'needs-improvement' | 'missing' | 'not-applicable';
  score: number;
  summary: string;
  details: string;
  recommendation: string;
}

export interface AnalysisStrength {
  component: string;
  finding: string;
  impact: string;
}

export interface AnalysisIssue {
  component: string;
  severity: 'critical' | 'warning' | 'info';
  finding: string;
  impact: string;
  suggestion: string;
  tradeoffs: string;
}

export interface AnalysisFindings {
  strengths: AnalysisStrength[];
  issues: AnalysisIssue[];
  componentAnalysis: ComponentFinding[];
}

export interface AnalysisRecommendation {
  priority: number;
  title: string;
  description: string;
  effort: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  tradeoffs: string;
  components: string[];
}

export interface AnalysisReport extends AnalysisReportSummary {
  projectReport: Record<string, unknown>;
  findings: AnalysisFindings | null;
  recommendations: AnalysisRecommendation[] | null;
  session: {
    id: string;
    userId: string;
    createdAt: string;
  };
}

// ─── Interview Mode ─────────────────────────────────────────────────

export interface InterviewQuestion {
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  interviewCategory: LearnCategory;
  estimatedMinutes: number;
  keyTopics: string[];
  attemptsCount: number;
  bestScore: number | null;
  lastAttemptAt: string | null;
  isCodingQuestion?: boolean;
  functionSignature?: string | null;
  constraints?: string | null;
  examples?: { input: string; output: string; explanation?: string }[];
  starterCode?: Record<string, string>;
}

export interface InterviewResult {
  id: string;
  sessionId: string;
  questionSlug: string;
  interviewCategory: LearnCategory;
  overallScore: number | null;
  requirements: number | null;
  highLevelDesign: number | null;
  deepDive: number | null;
  tradeoffs: number | null;
  communication: number | null;
  diagramQuality: number | null;
  feedback: Record<string, string> | null;
  strengths: string[];
  improvements: string[];
  durationSeconds: number | null;
  completedAt: string | null;
  createdAt: string;
  session?: { title: string };
}

// ─── Team & Collaboration ───────────────────────────────────────────

export interface TeamSettings {
  hideInterview?: boolean;
  learningPath?: { category: string; topicOrder: string[] }[];
}

export type TeamRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
export type DecisionStatus = 'PROPOSED' | 'ACCEPTED' | 'DEPRECATED' | 'SUPERSEDED';
export type ReviewStatus = 'DRAFT' | 'PENDING_REVIEW' | 'IN_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED';

export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
  inviteCode: string;
  settings?: TeamSettings | null;
  owner: { name: string; email: string };
  members: TeamMember[];
  enterprise?: { id: string; name: string; status: string; creditsPerSeat: number; maxSeats: number } | null;
  _count: { members: number; sessions: number; decisions: number };
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamRole;
  joinedAt: string;
  user: { id: string; name: string; email: string };
}

export interface TeamSession {
  id: string;
  teamId: string;
  sessionId: string;
  sharedBy: string;
  reviewStatus: ReviewStatus;
  sharedAt: string;
  session: {
    id: string;
    title: string;
    status: SessionStatus;
    mode: SessionMode;
    user: { name: string };
    design?: { id: string; summary: string } | null;
    _count: { messages: number; comments: number };
    createdAt: string;
  };
}

export interface TeamActivityLog {
  id: string;
  teamId: string;
  userId: string;
  action: string;
  targetId?: string | null;
  metadata?: Record<string, unknown> | null;
  user: { id: string; name: string };
  createdAt: string;
}

// ─── Team Analytics ─────────────────────────────────────────────────

export interface TeamAnalytics {
  teamId: string;
  memberCount: number;
  totalSessions: number;
  sessionsByMode: { mode: string; count: number }[];
  totalXp: number;
  totalTopicsCompleted: number;
  recentSessions: number;
  activeLearners: number;
  avgStreak: number;
  memberStats: TeamMemberStat[];
}

export interface TeamMemberStat {
  userId: string;
  name: string;
  role: TeamRole;
  totalXp: number;
  topicsCompleted: number;
  categoriesActive: number;
  currentStreak: number;
  longestStreak: number;
  level: string;
  lastActivityAt: string | null;
}

export interface MemberLearningDetails {
  userId: string;
  name: string;
  email: string;
  totalXp: number;
  totalTopicsCompleted: number;
  categoriesActive: number;
  categories: MemberCategoryProgress[];
}

export interface MemberCategoryProgress {
  category: string;
  level: string;
  xp: number;
  completedTopics: number;
  totalTopics: number;
  completionPercent: number;
  currentTopicSlug: string | null;
  currentStreak: number;
  longestStreak: number;
  lastActivityAt: string | null;
  assessmentCompleted: boolean;
  challengesSolved: number;
  quizAccuracy: number;
}

export interface DesignComment {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  parentId?: string | null;
  user: { id: string; name: string };
  replies?: DesignComment[];
  createdAt: string;
}

export interface ArchitectureDecision {
  id: string;
  teamId: string;
  title: string;
  context: string;
  decision: string;
  alternatives: string[];
  consequences: string[];
  status: DecisionStatus;
  authorId: string;
  sessionId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewStats {
  totalInterviews: number;
  averageScore: number | null;
  bestScore: number | null;
  byDifficulty: {
    easy: { count: number; avgScore: number | null };
    medium: { count: number; avgScore: number | null };
    hard: { count: number; avgScore: number | null };
  };
  recentScores: { score: number; questionSlug: string; createdAt: string }[];
}

// ─── Leaderboard ──────────────────────────────────────────────────────

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  interviewCategory: string;
  totalInterviews: number;
  averageScore: number;
  bestScore: number;
  totalScore: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  currentStreak: number;
  longestStreak: number;
  problemsSolved?: number;
  acceptanceRate?: number;
  lastInterviewAt: string | null;
}

export interface UserRank extends LeaderboardEntry {
  totalParticipants: number;
}

// ─── Generated Topics & Career Paths ────────────────────────────────

export interface GeneratedTopic {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: LearnCategory;
  level: LearnerLevel;
  estimatedMinutes: number;
  learningObjectives: string[];
  createdById: string;
  isActive: boolean;
  createdAt: string;
  existsInCurriculum?: boolean;
  categoryNote?: string | null;
}

export interface TopicSearchResult {
  topics: LearningTopic[];
  generatedTopics: GeneratedTopic[];
}

/** A single topic hit in the dashboard's track-grouped global search. */
export interface GlobalSearchTopic {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: LearnerLevel;
  estimatedMinutes: number;
  learningObjectives: string[];
  category: LearnCategory;
  categoryLabel: string;
  source: 'curriculum' | 'generated';
  status: 'available';
}

/** Matches for one learning track, with the user's access state to that track. */
export interface GlobalSearchGroup {
  track: LearningTrack;
  trackLabel: string;
  icon: string;
  hex: string;
  hasAccess: boolean;
  topics: GlobalSearchTopic[];
}

/** Result of the dashboard "what do you want to learn?" global search. */
export interface GlobalSearchResult {
  query: string;
  totalMatches: number;
  hasMatches: boolean;
  groups: GlobalSearchGroup[];
  canGenerate: boolean;
  generationLocked: boolean;
}

export interface CareerPathTopic {
  id: string;
  careerPathId: string;
  topicSlug: string;
  topicTitle: string;
  topicCategory: string;
  order: number;
  isGenerated: boolean;
  createdAt: string;
}

export interface CareerPathAssignment {
  id: string;
  careerPathId: string;
  userId: string;
  user?: { id: string; name: string; email: string };
  progress: { completedTopics: string[]; currentTopicSlug?: string } | null;
  assignedAt: string;
  updatedAt: string;
}

export type CareerLevel =
  | 'JUNIOR'
  | 'MID_LEVEL'
  | 'SENIOR'
  | 'STAFF'
  | 'LEAD'
  | 'ENGINEERING_MANAGER'
  | 'DIRECTOR'
  | 'VP_ENGINEERING'
  | 'CTO';

export interface GeneratedPathPhase {
  name: string;
  description?: string;
  topics: {
    slug: string;
    title: string;
    isExisting: boolean;
    description?: string;
    estimatedMinutes?: number;
    learningObjectives?: string[];
  }[];
}

export interface GeneratedPathPreview {
  pathName: string;
  description: string;
  estimatedWeeks: number;
  track: LearnCategory;
  currentLevel: CareerLevel;
  targetLevel: CareerLevel;
  goal: string | null;
  phases: GeneratedPathPhase[];
}

export interface CareerPath {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdById: string;
  teamId: string | null;
  isPersonal: boolean;
  topics: CareerPathTopic[];
  assignments?: CareerPathAssignment[];
  createdAt: string;
  updatedAt: string;
}

export interface PlanLimits {
  designs: number;
  analyses: number;
  interviewsPerMonth: number;
  learnTopics: boolean;
  learnTracks: number;
  iacExport: boolean;
  teamSeats: number;
  cicdIntegration: boolean;
  sharedWorkspace: boolean;
  adrLog: boolean;
  priorityAi: boolean;
  generateTopics: boolean;
  careerPaths: boolean;
  voiceListen?: boolean;
}

// ─── Enterprise Accounts ────────────────────────────────────────────

export interface EnterpriseAccount {
  id: string;
  name: string;
  slug: string;
  contactName: string;
  contactEmail: string;
  teamId: string;
  team: {
    id: string;
    name: string;
    inviteCode: string;
    _count: { members: number };
    members?: Array<{
      id: string;
      role: string;
      joinedAt: string;
      user: { id: string; name: string; email: string; credits: number; totalCreditsUsed: number };
    }>;
  };
  maxSeats: number;
  creditsPerSeat: number;
  totalCredits: number;
  billingCycle: string;
  contractStartDate: string;
  contractEndDate: string | null;
  status: 'active' | 'suspended' | string;
  notes: string | null;
  inquiryId: string | null;
  inquiry: { id: string; name: string; email: string; company?: string | null; teamSize?: string | null } | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnterpriseMemberUsage {
  userId: string;
  name: string;
  email: string;
  sessions: number;
  interviews: number;
  creditsUsed: number;
  creditsRemaining: number;
  sessionsByMode: Record<string, number>;
}

export interface EnterpriseUsage {
  totalSessions: number;
  totalInterviews: number;
  totalCreditsUsed: number;
  perMember: EnterpriseMemberUsage[];
}

// ─── Mock Interview Tracks ──────────────────────────────────────────

export type MockInterviewRole =
  | 'FRONTEND_ENGINEER' | 'BACKEND_ENGINEER' | 'FULLSTACK_ENGINEER'
  | 'MOBILE_ENGINEER' | 'DEVOPS_ENGINEER' | 'SRE'
  | 'PLATFORM_ENGINEER' | 'CLOUD_ENGINEER' | 'DATA_ENGINEER'
  | 'ML_AI_ENGINEER' | 'SECURITY_ENGINEER' | 'QA_SDET'
  | 'ENGINEERING_MANAGER' | 'TEAM_LEAD' | 'VP_ENGINEERING'
  | 'CTO' | 'DIRECTOR_ENGINEERING'
  | 'PRODUCT_OWNER' | 'PRODUCT_MANAGER' | 'SCRUM_MASTER'
  | 'AGILE_COACH' | 'PROJECT_MANAGER'
  | 'UI_DESIGNER' | 'UX_DESIGNER' | 'UX_RESEARCHER' | 'DESIGN_LEAD'
  | 'CUSTOM';

export type MockInterviewLevel =
  | 'JUNIOR' | 'MID_LEVEL' | 'SENIOR' | 'STAFF' | 'LEAD' | 'DIRECTOR';

export type MockInterviewPhaseType =
  | 'BEHAVIORAL' | 'TECHNICAL_DEEP_DIVE' | 'SYSTEM_DESIGN'
  | 'CODING' | 'ARCHITECTURE_REVIEW' | 'LEADERSHIP'
  | 'CASE_STUDY' | 'STRATEGY' | 'PROCESS_METHODOLOGY'
  | 'STAKEHOLDER_SCENARIO' | 'PORTFOLIO_REVIEW';

export type MockInterviewStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';

export interface MockTrackInfo {
  role: MockInterviewRole;
  label: string;
  category: 'engineering' | 'management' | 'product_agile' | 'design_ux';
  description: string;
  validLevels: { level: MockInterviewLevel; label: string }[];
  phases: {
    phaseType: MockInterviewPhaseType;
    label: string;
    durationMinutes: number;
  }[];
}

export interface MockInterviewPhase {
  id: string;
  phaseType: MockInterviewPhaseType;
  phaseLabel: string;
  phaseOrder: number;
  durationMinutes: number;
  status: MockInterviewStatus;
  score?: number | null;
  feedback?: Record<string, string> | null;
  strengths?: string[];
  improvements?: string[];
  topicFocus?: string | null;
  durationSeconds?: number | null;
  sessionId?: string | null;
  sessionStatus?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
}

export interface MockInterview {
  id: string;
  role: MockInterviewRole;
  roleLabel: string;
  level: MockInterviewLevel;
  levelLabel: string;
  category?: string;
  status: MockInterviewStatus;
  attemptNumber: number;
  currentPhase: number;
  overallScore?: number | null;
  overallFeedback?: {
    phases: MockInterviewPhase[];
    overallScore: number;
    summary: string;
  } | null;
  completedAt?: string | null;
  createdAt: string;
  phases: MockInterviewPhase[];
}

export interface MockInterviewStats {
  totalCompleted: number;
  averageScore: number | null;
  bestScore: number | null;
  byRole: Record<string, { count: number; avgScore: number | null; bestScore: number | null }>;
  recent: {
    role: MockInterviewRole;
    roleLabel: string;
    level: MockInterviewLevel;
    levelLabel: string;
    score: number | null;
    completedAt: string | null;
  }[];
}

export interface CustomRoleValidation {
  valid: boolean;
  reason?: string;
  track?: {
    label: string;
    category: 'engineering' | 'management' | 'product_agile' | 'design_ux';
    description: string;
    validLevels: { level: MockInterviewLevel; label: string }[];
    phases: { phaseType: MockInterviewPhaseType; label: string; durationMinutes: number; weight: number }[];
  };
}
