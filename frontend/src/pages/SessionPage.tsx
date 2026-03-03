import { useEffect, useRef, useMemo, useState, useCallback, lazy, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { learnService } from '@/services/learn.service';
import { interviewService } from '@/services/interview.service';
import { teamService } from '@/services/team.service';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { DesignPanel } from '@/components/design/DesignPanel';
import { InterviewResultPanel } from '@/components/interview/InterviewResultPanel';
import { CodingWorkspace } from '@/components/code/CodingWorkspace';
import { LearnChallengePanel } from '@/components/learn/LearnChallengePanel';
import { QuizCard } from '@/components/learn/QuizCard';
import { SkillTree } from '@/components/learn/SkillTree';
import { FlashcardDeck } from '@/components/learn/FlashcardDeck';
import type { Flashcard } from '@/components/learn/FlashcardDeck';
import type { LearnChallenge, QuizWithQuestions } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { LearningTopic, InterviewResult } from '@/types';
import type { WhiteboardHandle } from '@/components/interview/InterviewWhiteboard';
import { ShareWithTeamDialog } from '@/components/team/ShareWithTeamDialog';
import {
  ArrowLeft,
  Loader2,
  GraduationCap,
  BookOpen,
  Target,
  CheckCircle,
  ScanSearch,
  Swords,
  PenTool,
  Code2,
  Trophy,
  Share2,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// Lazy-load the heavy Excalidraw component
const InterviewWhiteboard = lazy(() =>
  import('@/components/interview/InterviewWhiteboard').then((m) => ({
    default: m.InterviewWhiteboard,
  })),

);

const CODING_CATEGORIES = ['PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];

// ─── Resizable Split Hook ────────────────────────────────────────────
function useResizablePanel(defaultPercent = 50, min = 25, max = 75) {
  const [splitPercent, setSplitPercent] = useState(defaultPercent);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(max, Math.max(min, pct)));
    };

    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [min, max]);

  return { splitPercent, onMouseDown, containerRef };
}

interface AdrNavState {
  teamId: string;
  teamName?: string;
  title: string;
  context: string;
}

export function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // ADR context passed from TeamPage via navigate state
  const adrCtx = (location.state as { adrContext?: AdrNavState } | null)?.adrContext ?? null;

  // Prevent /session/undefined or missing id
  useEffect(() => {
    if (!id || id === 'undefined') {
      navigate('/interview', { replace: true });
      return;
    }
  }, [id, navigate]);

  const {
    currentSession,
    currentDesign,
    isLoading,
    isStreaming,
    messages,
    loadSession,
    streamInitial,
    sendMessage,
    stopStreaming,
    clearCurrentSession,
  } = useChatStore();

  const [topicInfo, setTopicInfo] = useState<LearningTopic | null>(null);
  const [learnChallenges, setLearnChallenges] = useState<LearnChallenge[]>([]);
  const [learnQuiz, setLearnQuiz] = useState<QuizWithQuestions | null>(null);
  const [activeLearnTab, setActiveLearnTab] = useState<'objectives' | 'challenges' | 'quiz' | 'skilltree' | 'flashcards'>('objectives');
  const [categoryTopics, setCategoryTopics] = useState<LearningTopic[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [interviewResult, setInterviewResult] = useState<InterviewResult | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // ADR save panel state
  const [showAdrPanel, setShowAdrPanel] = useState(!!adrCtx);
  const [adrPanelExpanded, setAdrPanelExpanded] = useState(false);
  const [adrForm, setAdrForm] = useState({
    title: adrCtx?.title ?? '',
    context: adrCtx?.context ?? '',
    decision: '',
    alternatives: '',
    consequences: '',
  });
  const [adrSaving, setAdrSaving] = useState(false);
  const [adrSaved, setAdrSaved] = useState(false);
  const [codingQuestionInfo, setCodingQuestionInfo] = useState<{
    /** null = discussion question in coding category (free editor, no test cases) */
    questionId: string | null;
    starterCode?: Record<string, string>;
    functionSignature?: string | null;
    constraints?: string | null;
    examples?: { input: string; output: string; explanation?: string }[];
  } | null>(null);
  const hasTriggeredInitial = useRef(false);
  const whiteboardRef = useRef<WhiteboardHandle>(null);
  const { splitPercent, onMouseDown, containerRef } = useResizablePanel(50, 25, 75);

  // Interview mode: capture whiteboard screenshot and send with message
  const handleInterviewSend = useCallback(
    async (content: string) => {
      let screenshotBase64: string | undefined;
      if (whiteboardRef.current) {
        try {
          const img = await whiteboardRef.current.getScreenshot();
          if (img) screenshotBase64 = img;
        } catch {
          // If screenshot fails, proceed without it
        }
      }
      sendMessage(content, screenshotBase64);
    },
    [sendMessage],
  );

  const handleSaveAdr = async () => {
    if (!adrCtx?.teamId || !adrForm.title.trim()) return;
    try {
      setAdrSaving(true);
      await teamService.createDecision(adrCtx.teamId, {
        title: adrForm.title.trim(),
        context: adrForm.context.trim(),
        decision: adrForm.decision.trim(),
        alternatives: adrForm.alternatives.split('\n').filter(Boolean),
        consequences: adrForm.consequences.split('\n').filter(Boolean),
        sessionId: id,
      });
      setAdrSaved(true);
      setShowAdrPanel(false);
    } catch { /* ignore */ }
    finally { setAdrSaving(false); }
  };

  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';
  const isCodingInterview = isInterviewMode && codingQuestionInfo !== null;
  // Show code editor in Learn mode for coding-category topics
  const isCodingLearn = isLearnMode && topicInfo !== null && CODING_CATEGORIES.includes(topicInfo.category);

  // Memoize visible messages so the reference stays stable
  const visibleMessages = useMemo(
    () => messages.filter((m) => m.role !== 'SYSTEM'),
    [messages],
  );

  const isValidId = id && id !== 'undefined';

  useEffect(() => {
    hasTriggeredInitial.current = false;
    if (isValidId) {
      const timer = setTimeout(() => {
        stopStreaming();
        loadSession(id!);
      }, 50);
      return () => {
        clearTimeout(timer);
        clearCurrentSession();
      };
    }
    return () => {
      clearCurrentSession();
    };
  }, [id, isValidId, loadSession, stopStreaming, clearCurrentSession]);

  // Load topic info for learn mode sessions.
  // Priority: sessionStorage (set by LearnPage on start) → API by slug → fallback
  useEffect(() => {
    if (!currentSession || currentSession.mode !== 'LEARN' || !currentSession.topicSlug) return;
    if (topicInfo) return;

    const cacheKey = `learn-topic-${currentSession.id}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        const topic = JSON.parse(cached);
        setTopicInfo(topic);
        // Load challenges, quiz, and category topics for skill tree
        learnService.getChallenges(topic.slug).then(setLearnChallenges).catch(() => {});
        learnService.getQuiz(topic.slug, 2).then(setLearnQuiz).catch(() => {});
        learnService.getTopics(topic.category).then(setCategoryTopics).catch(() => {});
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {});
        return;
      } catch {
        sessionStorage.removeItem(cacheKey);
      }
    }

    // API fallback: fetch topic directly by slug (no profile lookup, works for any category)
    learnService.getTopicBySlug(currentSession.topicSlug).then((topic) => {
      if (topic) {
        setTopicInfo(topic);
        sessionStorage.setItem(cacheKey, JSON.stringify(topic));
        // Load challenges and quiz for this topic
        learnService.getChallenges(topic.slug).then(setLearnChallenges).catch(() => {});
        learnService.getQuiz(topic.slug, 2).then(setLearnQuiz).catch(() => {});
        // Load all topics in category for the skill tree
        learnService.getTopics(topic.category).then(setCategoryTopics).catch(() => {});
        // Load AI-generated flashcards
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {});
      }
    }).catch(() => {});
  }, [currentSession, topicInfo]);

  // Detect if this is a coding-category interview and load question info.
  // For PROBLEM_SOLVING / DATA_STRUCTURES / DESIGN_PATTERNS we always show the
  // code editor. If the specific question has isCodingQuestion=true we also
  // load test cases; otherwise the editor runs in "free coding" mode.
  // Priority: sessionStorage → API (covers page refresh / direct URL).
  useEffect(() => {
    if (!currentSession || currentSession.mode !== 'INTERVIEW' || codingQuestionInfo !== null) return;

    const cacheKey = `interview-question-${currentSession.id}`;

    // Try sessionStorage first (instant, no network)
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        const q = JSON.parse(cached);
        if (CODING_CATEGORIES.includes(q.interviewCategory)) {
          setCodingQuestionInfo({
            questionId: q.isCodingQuestion ? q.slug : null,
            starterCode: q.starterCode,
            functionSignature: q.functionSignature,
            constraints: q.constraints,
            examples: q.examples,
          });
        }
        return;
      } catch {
        sessionStorage.removeItem(cacheKey);
      }
    }

    // Fall back to API (covers direct navigation / page refresh)
    interviewService.getSessionQuestion(currentSession.id).then((q) => {
      if (q && CODING_CATEGORIES.includes(q.interviewCategory)) {
        setCodingQuestionInfo({
          questionId: q.isCodingQuestion ? q.slug : null,
          starterCode: q.starterCode as Record<string, string> | undefined,
          functionSignature: q.functionSignature,
          constraints: q.constraints,
          examples: q.examples as { input: string; output: string; explanation?: string }[] | undefined,
        });
        // Cache so subsequent renders don't re-fetch
        sessionStorage.setItem(cacheKey, JSON.stringify(q));
      }
    }).catch(() => {});
  }, [currentSession, codingQuestionInfo]);

  // Fetch interview result when the session is completed
  useEffect(() => {
    if (
      currentSession?.mode === 'INTERVIEW' &&
      currentSession?.status === 'COMPLETED' &&
      !interviewResult
    ) {
      interviewService.getResults().then((results) => {
        const match = results.find((r) => r.sessionId === currentSession.id);
        if (match) setInterviewResult(match);
      }).catch(() => {});
    }
  }, [currentSession, interviewResult]);

  // Also detect interview completion from streaming (AI outputs the final JSON)
  // When streaming ends and session reloads as COMPLETED, trigger result fetch
  useEffect(() => {
    if (
      currentSession?.mode === 'INTERVIEW' &&
      !isStreaming &&
      currentSession?.status === 'COMPLETED' &&
      !interviewResult
    ) {
      // Small delay to let the backend process the completion
      const timer = setTimeout(() => {
        interviewService.getResults().then((results) => {
          const match = results.find((r) => r.sessionId === currentSession.id);
          if (match) setInterviewResult(match);
        }).catch(() => {});
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentSession, isStreaming, interviewResult]);

  // Auto-stream the initial AI response — fires exactly once per session
  useEffect(() => {
    if (!currentSession || isStreaming || hasTriggeredInitial.current) return;

    // Design mode: stream if there's exactly 1 user message and no assistant reply yet
    // (For new "New Chat" sessions with 0 messages, we DON'T auto-stream — user types first)
    const shouldStreamDesign =
      currentSession.mode !== 'LEARN' &&
      visibleMessages.length === 1 &&
      visibleMessages[0].role === 'USER';

    // Learn mode: stream if the AI hasn't spoken yet (no visible messages)
    const shouldStreamLearn =
      currentSession.mode === 'LEARN' && visibleMessages.length === 0;

    // Interview mode: stream if the AI hasn't spoken yet (the system prompt triggers the first question)
    const shouldStreamInterview =
      currentSession.mode === 'INTERVIEW' && visibleMessages.length === 0;

    if (shouldStreamDesign || shouldStreamLearn || shouldStreamInterview) {
      hasTriggeredInitial.current = true;
      streamInitial();
    }
  }, [currentSession, visibleMessages, isStreaming, streamInitial]);

  if (!isValidId) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isLoading && !currentSession) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentSession && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] gap-4 px-4">
        <div className="text-center max-w-md">
          <h3 className="font-semibold text-lg mb-2">Session Not Found</h3>
          <p className="text-muted-foreground mb-4">
            This session doesn't exist or you don't have access to it.
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const backPath = isLearnMode
    ? '/learn'
    : isAnalyzeMode
      ? '/analyze'
      : isInterviewMode
        ? '/interview'
        : '/dashboard';

  if (!currentSession) {
    return (
      <div className="h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] flex flex-col items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
      {/* Session Header */}
      <div className="flex items-center gap-3 px-4 py-2 border-b bg-background shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(backPath)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {isLearnMode && <GraduationCap className="h-4 w-4 text-primary shrink-0" />}
            <h1 className="font-semibold truncate">{currentSession.title}</h1>
          </div>
          {currentSession.description && (
            <p className="text-xs text-muted-foreground truncate">
              {currentSession.description}
            </p>
          )}
        </div>
        {/* ADR Save button — shown when session was started from ADR flow */}
        {adrCtx && !adrSaved && (
          <Button
            size="sm"
            className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-white border-0"
            onClick={() => setShowAdrPanel(true)}
          >
            <FileText className="h-3.5 w-3.5" />
            Save as ADR
          </Button>
        )}
        {adrCtx && adrSaved && (
          <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
            <CheckCircle className="h-3 w-3" /> ADR Saved
          </Badge>
        )}
        {/* Share with Team button (Design mode only) */}
        {!isLearnMode && !isAnalyzeMode && !isInterviewMode && currentSession.status === 'COMPLETED' && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowShareDialog(true)}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
        )}

        {isLearnMode ? (
          <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">
            <GraduationCap className="h-3 w-3 mr-1" />
            Learn
          </Badge>
        ) : isAnalyzeMode ? (
          <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 shrink-0 text-xs">
            <ScanSearch className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Analyze</span>
          </Badge>
        ) : isInterviewMode ? (
          <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 shrink-0 text-xs">
            <Swords className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Interview</span>
          </Badge>
        ) : (
          <Badge
            variant={
              currentSession.status === 'COMPLETED' ? 'default' : 'secondary'
            }
            className="shrink-0 text-xs"
          >
            {currentSession.status === 'INTERVIEWING'
              ? 'In Progress'
              : currentSession.status === 'GENERATING'
                ? 'Generating...'
                : 'Completed'}
          </Badge>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 flex min-h-0" ref={containerRef}>
        {isAnalyzeMode ? (
          /* Analyze Mode: Full-width chat */
          <div className="w-full flex flex-col min-h-0">
            <ChatPanel />
          </div>
        ) : isInterviewMode ? (
          /* Interview Mode: Resizable chat + whiteboard/results */
          <>
            <div
              className="flex flex-col min-h-0 overflow-hidden"
              style={{ width: `${splitPercent}%` }}
            >
              <ChatPanel onSendOverride={handleInterviewSend} />
            </div>

            {/* Drag handle */}
            <div
              onMouseDown={onMouseDown}
              className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
            >
              <div className="absolute inset-y-0 -left-1 -right-1" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
            </div>

            {/* Right Panel: Results (completed) or Whiteboard/Code Editor (in progress) */}
            <div
              className="flex flex-col min-h-0 overflow-hidden"
              style={{ width: `${100 - splitPercent}%` }}
            >
              {interviewResult && interviewResult.completedAt ? (
                <>
                  <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-emerald-500/5 shrink-0">
                    <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                    <span className="text-xs font-medium text-foreground">
                      Interview Results
                    </span>
                    <Badge variant="outline" className="text-[10px] ml-auto bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                      Completed
                    </Badge>
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
                    <InterviewResultPanel result={interviewResult} />
                  </div>
                </>
              ) : isCodingInterview ? (
                <>
                  <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-blue-500/5 shrink-0">
                    <Code2 className="h-3.5 w-3.5 text-blue-500" />
                    <span className="text-xs font-medium text-foreground">
                      Code Editor
                    </span>
                    <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
                      — Write and test your solution
                    </span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <CodingWorkspace
                      questionId={codingQuestionInfo.questionId}
                      sessionId={id}
                      starterCode={codingQuestionInfo.starterCode}
                      functionSignature={codingQuestionInfo.functionSignature}
                      constraints={codingQuestionInfo.constraints}
                      examples={codingQuestionInfo.examples}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-muted/30 shrink-0">
                    <PenTool className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">
                      Whiteboard
                    </span>
                    <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
                      — Draw your architecture diagrams here
                    </span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <Suspense
                      fallback={
                        <div className="flex items-center justify-center h-full">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      }
                    >
                      <InterviewWhiteboard ref={whiteboardRef} sessionId={id!} />
                    </Suspense>
                  </div>
                </>
              )}
            </div>
          </>
        ) : isLearnMode ? (
          isCodingLearn ? (
            /* Coding Learn Mode: Resizable chat + code editor (same layout as coding interview) */
            <>
              <div
                className="flex flex-col min-h-0 overflow-hidden"
                style={{ width: `${splitPercent}%` }}
              >
                <ChatPanel
                  topicCategory={topicInfo?.category}
                  topicTitle={topicInfo?.title}
                  onStartNextTopic={() => navigate('/learn')}
                />
              </div>

              {/* Drag handle */}
              <div
                onMouseDown={onMouseDown}
                className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
              >
                <div className="absolute inset-y-0 -left-1 -right-1" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
              </div>

              <div
                className="flex flex-col min-h-0 overflow-hidden"
                style={{ width: `${100 - splitPercent}%` }}
              >
                <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-emerald-500/5 shrink-0">
                  <Code2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-xs font-medium text-foreground">
                    Code Playground
                  </span>
                  <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
                    — Practice what you learn
                  </span>
                  {topicInfo && (
                    <span className="ml-auto text-[10px] text-muted-foreground/60 truncate max-w-[120px]">
                      {topicInfo.title}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto">
                  {learnChallenges.length > 0 ? (
                    <div className="p-3 space-y-3">
                      {learnChallenges.map((challenge) => (
                        <LearnChallengePanel
                          key={challenge.id}
                          challenge={challenge}
                          onSolved={(xp) => {
                            setLearnChallenges(prev => prev.map(c => c.id === challenge.id
                              ? { ...c, userSubmission: { status: 'ACCEPTED', testCasesPassed: c.testCases.length, totalTestCases: c.testCases.length, xpAwarded: xp } }
                              : c
                            ));
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <CodingWorkspace questionId={null} sessionId={id} />
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Non-coding Learn Mode: Full-width chat + optional topic sidebar */}
              <div className={topicInfo ? 'flex-1 min-w-0 border-r flex flex-col min-h-0 overflow-x-hidden' : 'w-full min-w-0 flex flex-col min-h-0 overflow-x-hidden'}>
                <ChatPanel
                  topicCategory={topicInfo?.category}
                  topicTitle={topicInfo?.title}
                  onStartNextTopic={() => navigate('/learn')}
                />
              </div>

              {/* Topic Objectives Sidebar with Challenges, Quiz, Skill Tree & Flashcards */}
              {topicInfo && (
                <div className="w-80 shrink-0 overflow-y-auto border-l bg-muted/20 flex flex-col min-h-0">
                  <Tabs value={activeLearnTab} onValueChange={(v) => setActiveLearnTab(v as typeof activeLearnTab)} className="flex flex-col flex-1 min-h-0">
                    <TabsList className="w-full rounded-none border-b h-9 shrink-0 gap-0">
                      <TabsTrigger value="objectives" className="flex-1 text-[10px] h-8 px-1">Goals</TabsTrigger>
                      {learnChallenges.length > 0 && (
                        <TabsTrigger value="challenges" className="flex-1 text-[10px] h-8 px-1">
                          Code {learnChallenges.filter(c => c.userSubmission?.status === 'ACCEPTED').length > 0 && (
                            <span className="ml-0.5 text-green-500">✓</span>
                          )}
                        </TabsTrigger>
                      )}
                      {learnQuiz && (
                        <TabsTrigger value="quiz" className="flex-1 text-[10px] h-8 px-1">
                          Quiz {learnQuiz.userAttempt && <span className="ml-0.5 text-green-500">✓</span>}
                        </TabsTrigger>
                      )}
                      <TabsTrigger value="skilltree" className="flex-1 text-[10px] h-8 px-1">🌳 Tree</TabsTrigger>
                      <TabsTrigger value="flashcards" className="flex-1 text-[10px] h-8 px-1">🃏 Cards</TabsTrigger>
                    </TabsList>

                    <TabsContent value="objectives" className="flex-1 overflow-y-auto p-4 mt-0">
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold text-sm flex items-center gap-2 mb-1">
                            <BookOpen className="h-4 w-4 text-primary" />
                            {topicInfo.title}
                          </h3>
                          <p className="text-xs text-muted-foreground">{topicInfo.description}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-medium uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                            <Target className="h-3.5 w-3.5" />
                            Learning Objectives
                          </h4>
                          <ul className="space-y-2">
                            {topicInfo.learningObjectives.map((obj, i) => (
                              <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                                <CheckCircle className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                                {obj}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground">Estimated time: {topicInfo.estimatedMinutes} minutes</p>
                        </div>
                      </div>
                    </TabsContent>

                    {learnChallenges.length > 0 && (
                      <TabsContent value="challenges" className="flex-1 overflow-y-auto p-3 mt-0 space-y-3">
                        {learnChallenges.map((challenge) => (
                          <LearnChallengePanel
                            key={challenge.id}
                            challenge={challenge}
                            onSolved={(xp) => {
                              setLearnChallenges(prev => prev.map(c => c.id === challenge.id
                                ? { ...c, userSubmission: { status: 'ACCEPTED', testCasesPassed: c.testCases.length, totalTestCases: c.testCases.length, xpAwarded: xp } }
                                : c
                              ));
                            }}
                          />
                        ))}
                      </TabsContent>
                    )}

                    {learnQuiz && (
                      <TabsContent value="quiz" className="flex-1 overflow-y-auto p-3 mt-0">
                        <QuizCard quiz={learnQuiz} onComplete={(result) => {
                          setLearnQuiz(prev => prev ? { ...prev, userAttempt: { score: result.score, total: result.total, answers: {} } } : null);
                        }} />
                      </TabsContent>
                    )}

                    <TabsContent value="skilltree" className="flex-1 min-h-0 mt-0 p-0 flex flex-col" style={{ overflow: 'hidden' }}>
                      {categoryTopics.length > 0 ? (
                        <SkillTree
                          topics={categoryTopics}
                          currentSlug={topicInfo.slug}
                          categoryName={topicInfo.category.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground p-4 text-center">
                          Loading skill tree...
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="flashcards" className="flex-1 min-h-0 mt-0 p-0" style={{ overflow: 'hidden' }}>
                      {flashcards.length > 0 ? (
                        <FlashcardDeck
                          cards={flashcards}
                          title={`${topicInfo.title} Flashcards`}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
                          <span className="text-3xl">🃏</span>
                          <p className="text-sm font-medium">Loading flashcards...</p>
                          <p className="text-xs text-muted-foreground">AI-generated flashcards for this topic are loading.</p>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </>
          )
        ) : (
          <>
            {/* Design Mode: Resizable chat + design panels */}
            <div
              className="flex flex-col min-h-0 overflow-hidden"
              style={{ width: `${splitPercent}%` }}
            >
              <ChatPanel />
            </div>

            {/* Drag handle */}
            <div
              onMouseDown={onMouseDown}
              className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
            >
              <div className="absolute inset-y-0 -left-1 -right-1" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
            </div>

            {currentDesign ? (
              <div
                className="flex flex-col min-h-0 overflow-hidden"
                style={{ width: `${100 - splitPercent}%` }}
              >
                <DesignPanel design={currentDesign} />
              </div>
            ) : (
              <div
                className="flex items-center justify-center text-muted-foreground text-sm p-8"
                style={{ width: `${100 - splitPercent}%` }}
              >
                Complete the Session to see your generated design
              </div>
            )}
          </>
        )}
      </div>

      {/* Share with Team Dialog */}
      {currentSession && (
        <ShareWithTeamDialog
          open={showShareDialog}
          onOpenChange={setShowShareDialog}
          sessionId={currentSession.id}
          sessionTitle={currentSession.title}
        />
      )}

      {/* Save as ADR Dialog */}
      {adrCtx && (
        <Dialog open={showAdrPanel} onOpenChange={setShowAdrPanel}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-500" />
                Save as Architecture Decision Record
              </DialogTitle>
              <DialogDescription>
                Review and complete the ADR. It will be saved to <strong>{adrCtx.teamName ?? 'your team'}</strong> and linked to this session.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={adrForm.title}
                  onChange={(e) => setAdrForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Use PostgreSQL for primary database"
                />
              </div>

              <div className="space-y-2">
                <Label>Context</Label>
                <Textarea
                  value={adrForm.context}
                  onChange={(e) => setAdrForm((p) => ({ ...p, context: e.target.value }))}
                  placeholder="Why is this decision being made?"
                  rows={3}
                />
              </div>

              {/* Collapsible "fill from AI" hint */}
              <div className="rounded-lg border bg-amber-500/5 border-amber-500/20 p-3">
                <button
                  type="button"
                  onClick={() => setAdrPanelExpanded((v) => !v)}
                  className="flex items-center justify-between w-full text-sm font-medium text-amber-700 dark:text-amber-400"
                >
                  <span>Fill from AI conversation</span>
                  {adrPanelExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {adrPanelExpanded && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Copy the key parts from the AI conversation above — the decision, alternatives, and consequences — and paste them into the fields below.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Decision</Label>
                <Textarea
                  value={adrForm.decision}
                  onChange={(e) => setAdrForm((p) => ({ ...p, decision: e.target.value }))}
                  placeholder="What was decided? (paste the AI's recommendation)"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Alternatives <span className="text-muted-foreground font-normal text-xs">(one per line)</span></Label>
                <Textarea
                  value={adrForm.alternatives}
                  onChange={(e) => setAdrForm((p) => ({ ...p, alternatives: e.target.value }))}
                  placeholder="Options that were considered"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Consequences <span className="text-muted-foreground font-normal text-xs">(one per line)</span></Label>
                <Textarea
                  value={adrForm.consequences}
                  onChange={(e) => setAdrForm((p) => ({ ...p, consequences: e.target.value }))}
                  placeholder="Implications, trade-offs, risks"
                  rows={3}
                />
              </div>

              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                This session will be automatically linked to the ADR.
              </p>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAdrPanel(false)}>Cancel</Button>
              <Button
                className="bg-amber-500 hover:bg-amber-600 text-white border-0"
                disabled={adrSaving || !adrForm.title.trim()}
                onClick={handleSaveAdr}
              >
                {adrSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />}
                Save ADR to Team
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
