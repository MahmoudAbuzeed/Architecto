import { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { learnService } from '@/services/learn.service';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { DesignPanel } from '@/components/design/DesignPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { LearningTopic } from '@/types';
import {
  ArrowLeft,
  Loader2,
  GraduationCap,
  BookOpen,
  Target,
  CheckCircle,
  ScanSearch,
} from 'lucide-react';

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

export function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentSession,
    currentDesign,
    isLoading,
    isStreaming,
    messages,
    loadSession,
    streamInitial,
    clearCurrentSession,
  } = useChatStore();

  const [topicInfo, setTopicInfo] = useState<LearningTopic | null>(null);
  const hasTriggeredInitial = useRef(false);
  const { splitPercent, onMouseDown, containerRef } = useResizablePanel(50, 25, 75);

  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';

  // Memoize visible messages so the reference stays stable
  const visibleMessages = useMemo(
    () => messages.filter((m) => m.role !== 'SYSTEM'),
    [messages],
  );

  useEffect(() => {
    // Reset the guard when navigating to a new session
    hasTriggeredInitial.current = false;
    if (id) {
      loadSession(id);
    }
    return () => {
      clearCurrentSession();
    };
  }, [id, loadSession, clearCurrentSession]);

  // Load topic info for learn mode sessions
  useEffect(() => {
    if (currentSession?.mode === 'LEARN' && currentSession?.topicSlug) {
      learnService.getTopics().then((topics) => {
        const topic = topics.find((t) => t.slug === currentSession.topicSlug);
        if (topic) setTopicInfo(topic);
      });
    }
  }, [currentSession]);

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

    if (shouldStreamDesign || shouldStreamLearn) {
      hasTriggeredInitial.current = true;
      streamInitial();
    }
  }, [currentSession, visibleMessages, isStreaming, streamInitial]);

  if (isLoading && !currentSession) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-4">
        <p className="text-muted-foreground">Session not found</p>
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const backPath = isLearnMode ? '/learn' : isAnalyzeMode ? '/analyze' : '/dashboard';

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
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
        {isLearnMode ? (
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <GraduationCap className="h-3 w-3 mr-1" />
            Learn Mode
          </Badge>
        ) : isAnalyzeMode ? (
          <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20">
            <ScanSearch className="h-3 w-3 mr-1" />
            Analyze Mode
          </Badge>
        ) : (
          <Badge
            variant={
              currentSession.status === 'COMPLETED' ? 'default' : 'secondary'
            }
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
          /* Analyze Mode: Full-width chat for follow-up questions */
          <div className="w-full flex flex-col min-h-0">
            <ChatPanel />
          </div>
        ) : isLearnMode ? (
          <>
            {/* Learn Mode: Full-width chat + optional topic sidebar */}
            <div className={topicInfo ? 'flex-1 border-r flex flex-col min-h-0' : 'w-full flex flex-col min-h-0'}>
              <ChatPanel />
            </div>

            {/* Topic Objectives Sidebar */}
            {topicInfo && (
              <div className="w-72 shrink-0 overflow-y-auto border-l bg-muted/30 p-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-sm flex items-center gap-2 mb-1">
                      <BookOpen className="h-4 w-4 text-primary" />
                      {topicInfo.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {topicInfo.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-medium uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5" />
                      Learning Objectives
                    </h4>
                    <ul className="space-y-2">
                      {topicInfo.learningObjectives.map((obj, i) => (
                        <li
                          key={i}
                          className="text-xs text-muted-foreground flex items-start gap-2"
                        >
                          <CheckCircle className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                          {obj}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      Estimated time: {topicInfo.estimatedMinutes} minutes
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Design Mode: Resizable split view */}
            <div
              className="flex flex-col min-h-0 overflow-hidden"
              style={{ width: currentDesign ? `${splitPercent}%` : '100%' }}
            >
              <ChatPanel />
            </div>

            {/* Drag handle */}
            {currentDesign && (
              <div
                onMouseDown={onMouseDown}
                className="w-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-col-resize transition-colors relative group"
              >
                <div className="absolute inset-y-0 -left-1 -right-1" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-muted-foreground/30 group-hover:bg-primary/60 transition-colors" />
              </div>
            )}

            {/* Design Panel - Right (shown when design is generated) */}
            {currentDesign && (
              <div
                className="flex flex-col min-h-0 overflow-hidden"
                style={{ width: `${100 - splitPercent}%` }}
              >
                <DesignPanel design={currentDesign} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
