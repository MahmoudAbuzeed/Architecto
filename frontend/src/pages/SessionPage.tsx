import { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { learnService } from '@/services/learn.service';
import { interviewService } from '@/services/interview.service';
import { teamService } from '@/services/team.service';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { DesignPanel } from '@/components/design/DesignPanel';
import { CodingWorkspace } from '@/components/code/CodingWorkspace';
import { LearnChallengePanel } from '@/components/learn/LearnChallengePanel';
import type { Flashcard } from '@/components/learn/FlashcardDeck';
import type { LearnChallenge, QuizWithQuestions } from '@/types';
import { Button } from '@/components/ui/button';
import type { LearningTopic, InterviewResult } from '@/types';
import type { WhiteboardHandle } from '@/components/interview/InterviewWhiteboard';
import { ShareWithTeamDialog } from '@/components/team/ShareWithTeamDialog';
import { SessionHeader } from '@/components/session/SessionHeader';
import { LearnSidebar, type LearnSidebarTab } from '@/components/session/LearnSidebar';
import { InterviewRightPanel } from '@/components/session/InterviewRightPanel';
import { Loader2, Code2 } from 'lucide-react';

/** Learn-mode categories that get the coding workspace. */
const CODING_CATEGORIES = ['PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];
/** Interview types that need the whiteboard. Everything else that isn't a coding
 * question (see isCodingQuestion) is a plain conversation → full-width chat. */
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
  const [activeLearnTab, setActiveLearnTab] = useState<LearnSidebarTab>('objectives');
  const [categoryTopics, setCategoryTopics] = useState<LearningTopic[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [flashcardsLoaded, setFlashcardsLoaded] = useState(false);
  const [interviewResult, setInterviewResult] = useState<InterviewResult | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // ADR auto-save state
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

  const handleStartNextTopic = useCallback(
    async (slug: string) => {
      try {
        const { sessionId } = await learnService.startTopic(slug);
        navigate(`/session/${sessionId}`, {
          state: fromPathId ? { fromPathId, fromPathName } : undefined,
        });
      } catch {
        navigate(fromPathId ? `/career-paths/${fromPathId}/learn` : '/learn');
      }
    },
    [navigate, fromPathId, fromPathName],
  );

  const handleSaveAdr = async () => {
    if (!adrCtx?.teamId || !id) return;
    try {
      setAdrSaving(true);
      await teamService.createDecisionFromSession(adrCtx.teamId, id);
      setAdrSaved(true);
    } catch { /* ignore */ }
    finally { setAdrSaving(false); }
  };

  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';
  const isCodingInterview = isInterviewMode && codingQuestionInfo !== null;
  // Determine interview panel type from mock phase (primary) or question category (fallback)
  const effectiveCategory = currentSession?.mockPhase?.phaseType || interviewCategory;
  const isWhiteboardInterview = isInterviewMode && effectiveCategory !== null && WHITEBOARD_CATEGORIES.includes(effectiveCategory);
  // Chat-only is the DEFAULT for any interview that isn't a coding or whiteboard
  // exercise. The question catalog has ~100 conversational categories (QA,
  // product, agile, security, most engineering topics); enumerating them was
  // impossible and unmapped ones fell through to a permanent right-panel
  // spinner. Defaulting to chat also makes the interview usable during the brief
  // window before the question's category loads.
  const isChatOnlyInterview = isInterviewMode && !isCodingInterview && !isWhiteboardInterview;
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
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {}).finally(() => setFlashcardsLoaded(true));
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
        learnService.getFlashcards(topic.slug).then((cards) => setFlashcards(cards.map((c) => ({ ...c, category: topic.category, difficulty: c.difficulty as Flashcard['difficulty'] })))).catch(() => {}).finally(() => setFlashcardsLoaded(true));
      }
    }).catch(() => {});
  }, [sessionId, sessionMode, sessionTopicSlug, topicInfo]);

  // Detect interview category and load question info.
  useEffect(() => {
    if (!sessionId || sessionMode !== 'INTERVIEW' || interviewCategory !== null) return;

    const cacheKey = `interview-question-${sessionId}`;

    const processQuestion = (q: { interviewCategory: string; isCodingQuestion?: boolean; slug?: string; starterCode?: unknown; functionSignature?: string | null; constraints?: string | null; examples?: unknown }) => {
      setInterviewCategory(q.interviewCategory);
      // Trust the authoritative isCodingQuestion flag rather than a category
      // allowlist — coding questions live under many categories (ALGORITHMS,
      // FRONTEND, …) and gating on a short list left them without a code editor.
      if (q.isCodingQuestion) {
        setCodingQuestionInfo({
          questionId: q.slug ?? null,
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
  }, [sessionId, sessionMode, codingQuestionInfo, interviewCategory]);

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
      <SessionHeader
        title={currentSession.title}
        description={currentSession.description}
        status={currentSession.status}
        sessionId={currentSession.id}
        fromPathName={fromPathName}
        backPath={backPath}
        isLearnMode={isLearnMode}
        isAnalyzeMode={isAnalyzeMode}
        isInterviewMode={isInterviewMode}
        showAdrSave={!!adrCtx}
        adrSaving={adrSaving}
        adrSaved={adrSaved}
        onSaveAdr={handleSaveAdr}
        onShare={() => setShowShareDialog(true)}
      />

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
              <InterviewRightPanel
                sessionId={id!}
                interviewResult={interviewResult}
                isCodingInterview={false}
                isWhiteboardInterview={false}
                codingQuestionInfo={null}
                whiteboardRef={whiteboardRef}
              />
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
              <InterviewRightPanel
                sessionId={id!}
                interviewResult={interviewResult}
                isCodingInterview={isCodingInterview}
                isWhiteboardInterview={isWhiteboardInterview}
                codingQuestionInfo={codingQuestionInfo}
                whiteboardRef={whiteboardRef}
              />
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
                  onStartNextTopic={handleStartNextTopic}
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
                  onStartNextTopic={handleStartNextTopic}
                />
              </div>

              {/* Topic Objectives Sidebar with Challenges, Quiz, Skill Tree & Flashcards */}
              {topicInfo && (
                <LearnSidebar
                  topicInfo={topicInfo}
                  categoryTopics={categoryTopics}
                  learnChallenges={learnChallenges}
                  learnQuiz={learnQuiz}
                  flashcards={flashcards}
                  flashcardsLoaded={flashcardsLoaded}
                  activeTab={activeLearnTab}
                  onTabChange={setActiveLearnTab}
                  className={isMobile ? (showMobileSidebar ? 'flex-1' : 'hidden') : 'w-80'}
                  onChallengeAccepted={(challengeId, xp, totalTestCases) => {
                    setLearnChallenges((prev) =>
                      prev.map((c) =>
                        c.id === challengeId
                          ? {
                              ...c,
                              userSubmission: {
                                status: 'ACCEPTED',
                                testCasesPassed: totalTestCases,
                                totalTestCases,
                                xpAwarded: xp,
                              },
                            }
                          : c,
                      ),
                    );
                  }}
                  onQuizCompleted={(score, total) => {
                    setLearnQuiz((prev) =>
                      prev
                        ? { ...prev, userAttempt: { score, total, answers: {} } }
                        : null,
                    );
                  }}
                />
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

      {/* ADR dialog removed — auto-extraction happens on button click */}
    </div>
  );
}
