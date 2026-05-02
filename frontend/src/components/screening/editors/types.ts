export interface QuizQuestion {
  id?: string;
  type: 'mcq' | 'open';
  text: string;
  options?: string[];
  correctAnswer?: number;
  explanation?: string;
  modelAnswer?: string;
  expectedKeywords?: string[];
  weight?: number;
}

export interface QuizContent {
  instructions?: string;
  questions?: QuizQuestion[];
  passingScore?: number;
}

export interface CodingContent {
  title?: string;
  language?: string;
  problemStatement?: string;
  inputFormat?: string;
  outputFormat?: string;
  constraints?: string[];
  examples?: Array<{ input: string; output: string; explanation?: string }>;
  starterCode?: string;
  publicTestCases?: Array<{ input: string; expected: string }>;
  hiddenTestCases?: Array<{ input: string; expected: string }>;
  edgeCases?: string[];
  timeLimitSeconds?: number;
  memoryLimitMb?: number;
  expectedTimeComplexity?: string;
  allowedLibraries?: string[];
}

export interface ChatContent {
  interviewerPersona?: string;
  openingPrompt?: string;
  conversationPlan?: Array<{ topic: string; questions: string[]; depth?: string }>;
  trapQuestions?: string[];
  rapidFireQuestions?: string[];
  wrapUpPrompt?: string;
  expectedDurationMinutes?: number;
}

export interface DocumentReviewFinding {
  id: string;
  category: string;
  summary: string;
  severity: string;
}

export interface DocumentReviewContent {
  documentTitle?: string;
  documentType?: string;
  documentMarkdown?: string;
  reviewPrompt?: string;
  expectedFindings?: DocumentReviewFinding[];
  submissionFormat?: string;
}

export interface CustomContent {
  instructions?: string;
  deliverableFormat?: string;
  prompts?: string[];
  rubricVisibleToCandidate?: string;
}

export interface RefactoringContent {
  title?: string;
  language?: string;
  scenario?: string;
  startingCode?: string;
  smells?: string[];
  refactorGoals?: string[];
  behaviorMustPreserve?: string[];
  constraints?: string[];
  publicTestCases?: Array<{ input: string; expected: string }>;
  hiddenTestCases?: Array<{ input: string; expected: string }>;
  timeLimitSeconds?: number;
  memoryLimitMb?: number;
}

export interface SystemDesignContent {
  title?: string;
  scenario?: string;
  scaleHints?: string[];
  functionalRequirements?: string[];
  nonFunctionalRequirements?: string[];
  mustCover?: string[];
  outOfScope?: string[];
  evaluationDimensions?: string[];
  /** Internal-only — visible to HR/reviewer in the editor, not shown to the candidate. */
  referenceArchitectureNotes?: string;
  expectedDurationMinutes?: number;
}
