import { useEffect, useRef, useMemo, useState, useCallback, lazy, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { learnService } from '@/services/learn.service';
import { interviewService } from '@/services/interview.service';
import { teamService } from '@/services/team.service';
import { exportService } from '@/services/export.service';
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
  Download,
} from 'lucide-react';

// Lazy-load the heavy Excalidraw component
const InterviewWhiteboard = lazy(() =>
  import('@/components/interview/InterviewWhiteboard').then((m) => ({
    default: m.InterviewWhiteboard,
  })),

);

const CODING_CATEGORIES = ['PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];
/** Interview types that need only chat — no whiteboard or code editor */
const CHAT_ONLY_CATEGORIES = ['BEHAVIORAL', 'LEADERSHIP', 'TECHNICAL_DEEP_DIVE', 'CASE_STUDY'];
/** Interview types that need the whiteboard */
const WHITEBOARD_CATEGORIES = ['SYSTEM_DESIGN', 'ARCHITECTURE_REVIEW'];

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [breakpoint]);
  return isMobile;
}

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

  // Career path context — passed from LearnPathPage
  const fromPathId = (location.state as { fromPathId?: string } | null)?.fromPathId ?? null;
  const fromPathName = (location.state as { fromPathName?: string } | null)?.fromPathName ?? null;

  // Prevent /session/undefined or missing id
  useEffect(() => {
    if (!id || id === 'undefined') {
      navigate('/dashboard', { replace: true });
      return;
    }
  }, [id, navigate]);

  // Use individual selectors to avoid re-rendering on every store change (e.g. streamingContent chunks)
  const currentSession = useChatStore((s) => s.currentSession);
  const currentDesign = useChatStore((s) => s.currentDesign);
  const isLoading = useChatStore((s) => s.isLoading);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const messages = useChatStore((s) => s.messages);
  const loadSession = useChatStore((s) => s.loadSession);
  const streamInitial = useChatStore((s) => s.streamInitial);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const stopStreaming = useChatStore((s) => s.stopStreaming);
  const clearCurrentSession = useChatStore((s) => s.clearCurrentSession);

  const [topicInfo, setTopicInfo] = useState<LearningTopic | null>(null);
  const [learnChallenges, setLearnChallenges] = useState<LearnChallenge[]>([]);
  const [learnQuiz, setLearnQuiz] = useState<QuizWithQuestions | null>(null);
  const [activeLearnTab, setActiveLearnTab] = useState<'objectives' | 'challenges' | 'quiz' | 'skilltree' | 'flashcards'>('objectives');
  const [categoryTopics, setCategoryTopics] = useState<LearningTopic[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [interviewResult, setInterviewResult] = useState<InterviewResult | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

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
  const [interviewCategory, setInterviewCategory] = useState<string | null>(null);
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
  const isMobile = useIsMobile();
  const [mobilePanel, setMobilePanel] = useState<'chat' | 'right'>('chat');
  // For learn mode sidebar toggle on mobile
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Refs to avoid effect re-running when store identity changes
  const loadSessionRef = useRef(loadSession);
  const stopStreamingRef = useRef(stopStreaming);
  const clearCurrentSessionRef = useRef(clearCurrentSession);
  const streamInitialRef = useRef(streamInitial);
  loadSessionRef.current = loadSession;
  stopStreamingRef.current = stopStreaming;
  clearCurrentSessionRef.current = clearCurrentSession;
  streamInitialRef.current = streamInitial;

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
  // Determine interview panel type from mock phase (primary) or question category (fallback)
  const effectiveCategory = currentSession?.mockPhase?.phaseType || interviewCategory;
  const isChatOnlyInterview = isInterviewMode && effectiveCategory !== null && CHAT_ONLY_CATEGORIES.includes(effectiveCategory);
  const isWhiteboardInterview = isInterviewMode && effectiveCategory !== null && WHITEBOARD_CATEGORIES.includes(effectiveCategory);
  const isCodingLearn = isLearnMode && topicInfo !== null && CODING_CATEGORIES.includes(topicInfo.category);

  // Primitive-valued derived state for stable effect dependencies
  const sessionId = currentSession?.id ?? null;
  const sessionMode = currentSession?.mode ?? null;
  const sessionStatus = currentSession?.status ?? null;
  const sessionTopicSlug = currentSession?.topicSlug ?? null;
  const sessionLoaded = currentSession !== null;

  const visibleMessages = useMemo(
    () => messages.filter((m) => m.role !== 'SYSTEM'),
    [messages],
  );

  const isValidId = id && id !== 'undefined';

  // Load session when id is valid. Only depend on id so we don't re-run (and clear session) on store updates.
  useEffect(() => {
    hasTriggeredInitial.current = false;
    if (!isValidId || !id) {
      clearCurrentSessionRef.current();
      return;
    }
    stopStreamingRef.current();
    const timer = setTimeout(() => {
      loadSessionRef.current(id);
    }, 50);
    return () => {
      clearTimeout(timer);
      clearCurrentSessionRef.current();
    };
  }, [id, isValidId]);

  // Load topic info for learn mode sessions.
  useEffect(() => {
    if (!sessionId || sessionMode !== 'LEARN' || !sessionTopicSlug) return;
    if (topicInfo) return;

    const cacheKey = `learn-topic-${sessionId}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        const topic = JSON.parse(cached);
        setTopicInfo(topic);
        learnService.getChallenges(topic.slug).then(setLearnChallenges).catch(() => {});
        learnService.getQuiz(topic.slug, 2).then(setLearnQuiz).catch(() => {});
        learnService.getTopics(topic.category).then(setCategoryTopics).catch(() => {});
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {});
        return;
      } catch {
        sessionStorage.removeItem(cacheKey);
      }
    }

    learnService.getTopicBySlug(sessionTopicSlug).then((topic) => {
      if (topic) {
        setTopicInfo(topic);
        sessionStorage.setItem(cacheKey, JSON.stringify(topic));
        learnService.getChallenges(topic.slug).then(setLearnChallenges).catch(() => {});
        learnService.getQuiz(topic.slug, 2).then(setLearnQuiz).catch(() => {});
        learnService.getTopics(topic.category).then(setCategoryTopics).catch(() => {});
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {});
      }
    }).catch(() => {});
  }, [sessionId, sessionMode, sessionTopicSlug, topicInfo]);

  // Detect interview category and load question info.
  useEffect(() => {
    if (!sessionId || sessionMode !== 'INTERVIEW' || interviewCategory !== null) return;

    const cacheKey = `interview-question-${sessionId}`;

    const processQuestion = (q: { interviewCategory: string; isCodingQuestion?: boolean; slug?: string; starterCode?: unknown; functionSignature?: string | null; constraints?: string | null; examples?: unknown }) => {
      setInterviewCategory(q.interviewCategory);
      if (CODING_CATEGORIES.includes(q.interviewCategory)) {
        setCodingQuestionInfo({
          questionId: q.isCodingQuestion ? (q.slug ?? null) : null,
          starterCode: q.starterCode as Record<string, string> | undefined,
          functionSignature: q.functionSignature,
          constraints: q.constraints,
          examples: q.examples as { input: string; output: string; explanation?: string }[] | undefined,
        });
      }
    };

    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        processQuestion(JSON.parse(cached));
        return;
      } catch {
        sessionStorage.removeItem(cacheKey);
      }
    }

    interviewService.getSessionQuestion(sessionId).then((q) => {
      if (q) {
        processQuestion(q);
        sessionStorage.setItem(cacheKey, JSON.stringify(q));
      }
    }).catch(() => {});
  }, [sessionId, sessionMode, codingQuestionInfo]);

  // Fetch interview result when the session is completed
  useEffect(() => {
    if (sessionMode !== 'INTERVIEW' || sessionStatus !== 'COMPLETED' || interviewResult) return;
    interviewService.getResults().then((results) => {
      const match = results.find((r) => r.sessionId === sessionId);
      if (match) setInterviewResult(match);
    }).catch(() => {});
  }, [sessionId, sessionMode, sessionStatus, interviewResult]);

  // Also detect interview completion from streaming end
  useEffect(() => {
    if (sessionMode !== 'INTERVIEW' || isStreaming || sessionStatus !== 'COMPLETED' || interviewResult) return;
    const timer = setTimeout(() => {
      interviewService.getResults().then((results) => {
        const match = results.find((r) => r.sessionId === sessionId);
        if (match) setInterviewResult(match);
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [sessionId, sessionMode, sessionStatus, isStreaming, interviewResult]);

  // Auto-stream the initial AI response — fires exactly once per session.
  const messageCount = visibleMessages.length;
  const firstMsgRole = visibleMessages[0]?.role ?? null;

  useEffect(() => {
    if (!sessionLoaded || isStreaming || hasTriggeredInitial.current) return;

    const shouldStreamDesign =
      sessionMode !== 'LEARN' &&
      messageCount === 1 &&
      firstMsgRole === 'USER';

    const shouldStreamLearn =
      sessionMode === 'LEARN' && messageCount === 0;

    const shouldStreamInterview =
      sessionMode === 'INTERVIEW' && messageCount === 0;

    if (shouldStreamDesign || shouldStreamLearn || shouldStreamInterview) {
      hasTriggeredInitial.current = true;
      streamInitialRef.current();
    }
  }, [sessionLoaded, sessionMode, messageCount, firstMsgRole, isStreaming]);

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

  const backPath = fromPathId
    ? `/career-paths/${fromPathId}/learn`
    : isLearnMode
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
      <div className="flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2 border-b bg-background shrink-0">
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
          {fromPathName && (
            <p className="text-[10px] text-primary/70 truncate">
              Path: {fromPathName}
            </p>
          )}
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
        {/* Export PDF + Share buttons (Design mode, completed) */}
        {!isLearnMode && !isAnalyzeMode && !isInterviewMode && currentSession.status === 'COMPLETED' && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={exportingPdf}
              onClick={async () => {
                setExportingPdf(true);
                try {
                  const { html, filename } = await exportService.exportPdf(currentSession.id);
                  const blob = new Blob([html], { type: 'text/html' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = filename || `${currentSession.title.replace(/[^a-zA-Z0-9]/g, '_')}_report.html`;
                  a.click();
                  URL.revokeObjectURL(url);
                } catch {
                  console.error('PDF export failed');
                } finally {
                  setExportingPdf(false);
                }
              }}
            >
              {exportingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setShowShareDialog(true)}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          </>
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
      <div className="flex-1 flex flex-col sm:flex-row min-h-0" ref={containerRef}>
        {isAnalyzeMode ? (
          /* Analyze Mode: Full-width chat */
          <div className="w-full flex flex-col min-h-0">
            <ChatPanel />
          </div>
        ) : isInterviewMode && isChatOnlyInterview ? (
          /* Chat-only interviews (behavioral, leadership, etc.): Full-width chat, or results when done */
          interviewResult?.completedAt ? (
            <div className="w-full flex flex-col min-h-0">
              <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-emerald-500/5 shrink-0">
                <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                <span className="text-xs font-medium text-foreground">Interview Results</span>
                <Badge variant="outline" className="text-[10px] ml-auto bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Completed</Badge>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
                <InterviewResultPanel result={interviewResult} />
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col min-h-0">
              <ChatPanel onSendOverride={handleInterviewSend} />
            </div>
          )
        ) : isInterviewMode ? (
          /* Interview Mode with panel: Resizable chat + whiteboard/code/results */
          <>
            {/* Mobile panel toggle */}
            {isMobile && (
              <div className="flex items-center border-b shrink-0">
                <button
                  onClick={() => setMobilePanel('chat')}
                  className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'chat' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setMobilePanel('right')}
                  className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'right' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                >
                  {interviewResult ? 'Results' : isCodingInterview ? 'Code' : 'Whiteboard'}
                </button>
              </div>
            )}

            <div
              className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'chat' ? 'flex-1' : 'hidden') : ''}`}
              style={isMobile ? undefined : { width: `${splitPercent}%` }}
            >
              <ChatPanel onSendOverride={handleInterviewSend} />
            </div>

            {/* Drag handle — desktop only */}
            {!isMobile && (
              <div
                onMouseDown={onMouseDown}
                className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
              >
                <div className="absolute inset-y-0 -left-1 -right-1" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
              </div>
            )}

            {/* Right Panel: Results (completed) or Whiteboard/Code Editor (in progress) */}
            <div
              className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'right' ? 'flex-1' : 'hidden') : ''}`}
              style={isMobile ? undefined : { width: `${100 - splitPercent}%` }}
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
              ) : isWhiteboardInterview ? (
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
              ) : (
                /* Fallback: full chat if category not yet loaded */
                <div className="flex-1 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
          </>
        ) : isLearnMode ? (
          isCodingLearn ? (
            /* Coding Learn Mode: Resizable chat + code editor (same layout as coding interview) */
            <>
              {/* Mobile panel toggle */}
              {isMobile && (
                <div className="flex items-center border-b shrink-0">
                  <button
                    onClick={() => setMobilePanel('chat')}
                    className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'chat' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                  >
                    Chat
                  </button>
                  <button
                    onClick={() => setMobilePanel('right')}
                    className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'right' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                  >
                    Code
                  </button>
                </div>
              )}

              <div
                className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'chat' ? 'flex-1' : 'hidden') : ''}`}
                style={isMobile ? undefined : { width: `${splitPercent}%` }}
              >
                <ChatPanel
                  topicCategory={topicInfo?.category}
                  topicTitle={topicInfo?.title}
                  topicSlug={topicInfo?.slug}
                  onStartNextTopic={() => navigate('/learn')}
                />
              </div>

              {/* Drag handle — desktop only */}
              {!isMobile && (
                <div
                  onMouseDown={onMouseDown}
                  className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
                >
                  <div className="absolute inset-y-0 -left-1 -right-1" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
                </div>
              )}

              <div
                className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'right' ? 'flex-1' : 'hidden') : ''}`}
                style={isMobile ? undefined : { width: `${100 - splitPercent}%` }}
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
              {/* Mobile sidebar toggle */}
              {isMobile && topicInfo && (
                <div className="flex items-center border-b shrink-0">
                  <button
                    onClick={() => setShowMobileSidebar(false)}
                    className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${!showMobileSidebar ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                  >
                    Chat
                  </button>
                  <button
                    onClick={() => setShowMobileSidebar(true)}
                    className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${showMobileSidebar ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                  >
                    Resources
                  </button>
                </div>
              )}

              <div className={
                topicInfo
                  ? `${isMobile ? (showMobileSidebar ? 'hidden' : 'flex-1') : 'flex-1'} min-w-0 border-r flex flex-col min-h-0 overflow-x-hidden`
                  : 'w-full min-w-0 flex flex-col min-h-0 overflow-x-hidden'
              }>
                <ChatPanel
                  topicCategory={topicInfo?.category}
                  topicTitle={topicInfo?.title}
                  topicSlug={topicInfo?.slug}
                  onStartNextTopic={() => navigate('/learn')}
                />
              </div>

              {/* Topic Objectives Sidebar with Challenges, Quiz, Skill Tree & Flashcards */}
              {topicInfo && (
                <div className={`${isMobile ? (showMobileSidebar ? 'flex-1' : 'hidden') : 'w-80'} shrink-0 overflow-y-auto border-l bg-muted/20 flex flex-col min-h-0`}>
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
            {/* Mobile panel toggle */}
            {isMobile && (
              <div className="flex items-center border-b shrink-0">
                <button
                  onClick={() => setMobilePanel('chat')}
                  className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'chat' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setMobilePanel('right')}
                  className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${mobilePanel === 'right' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                >
                  Design
                </button>
              </div>
            )}

            <div
              className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'chat' ? 'flex-1' : 'hidden') : ''}`}
              style={isMobile ? undefined : { width: `${splitPercent}%` }}
            >
              <ChatPanel />
            </div>

            {/* Drag handle — desktop only */}
            {!isMobile && (
              <div
                onMouseDown={onMouseDown}
                className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
              >
                <div className="absolute inset-y-0 -left-1 -right-1" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
              </div>
            )}

            {currentDesign ? (
              <div
                className={`flex flex-col min-h-0 overflow-hidden ${isMobile ? (mobilePanel === 'right' ? 'flex-1' : 'hidden') : ''}`}
                style={isMobile ? undefined : { width: `${100 - splitPercent}%` }}
              >
                <DesignPanel design={currentDesign} />
              </div>
            ) : (
              <div
                className={`flex items-center justify-center text-muted-foreground text-sm p-8 ${isMobile ? (mobilePanel === 'right' ? 'flex-1' : 'hidden') : ''}`}
                style={isMobile ? undefined : { width: `${100 - splitPercent}%` }}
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
