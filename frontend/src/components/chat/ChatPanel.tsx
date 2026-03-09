import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TopicSummaryCard } from '@/components/learn/TopicSummaryCard';
import { Loader2, Cpu, Coins, GraduationCap, BookOpen, Languages } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  onSendOverride?: (content: string) => void;
  topicCategory?: string;
  topicTitle?: string;
  onStartNextTopic?: (slug: string) => void;
}

// ─── Learn Phase Progress Bar ─────────────────────────────────────────────────

const LEARN_PHASES = [
  { label: 'Intro', emoji: '📖' },
  { label: 'Deep Dive', emoji: '🔍' },
  { label: 'Challenge', emoji: '⚡' },
  { label: 'Review', emoji: '🎯' },
  { label: 'Complete', emoji: '🏆' },
];

function LearnPhaseBar({ messageCount, isComplete }: { messageCount: number; isComplete: boolean }) {
  // Estimate current phase from message count (rough heuristic)
  // Each phase typically takes 2-4 exchanges, so ~8-16 messages per topic
  const currentPhase = isComplete ? 5 : Math.min(4, Math.floor(messageCount / 4));
  const progress = isComplete ? 100 : Math.min(95, (messageCount / 20) * 100);

  return (
    <motion.div
      className="px-3 py-2 border-b bg-gradient-to-r from-primary/5 via-background to-emerald-500/5 shrink-0"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" />
        <div className="flex items-center gap-1 flex-1">
          {LEARN_PHASES.map((phase, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div
                className={cn(
                  'flex items-center gap-0.5 text-[9px] font-semibold whitespace-nowrap transition-all duration-300',
                  i < currentPhase || isComplete
                    ? 'text-primary'
                    : i === currentPhase && !isComplete
                      ? 'text-foreground/80'
                      : 'text-muted-foreground/40',
                )}
              >
                <span>{phase.emoji}</span>
                <span className="hidden sm:inline">{phase.label}</span>
              </div>
              {i < LEARN_PHASES.length - 1 && (
                <div className={cn(
                  'flex-1 h-0.5 rounded-full mx-0.5',
                  i < currentPhase || isComplete ? 'bg-primary/60' : 'bg-muted/60',
                )} />
              )}
            </div>
          ))}
        </div>
        <span className="text-[9px] text-muted-foreground shrink-0">{Math.round(progress)}%</span>
      </div>
      <div className="w-full h-1 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary via-violet-500 to-emerald-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
}

// ─── Streaming Placeholder ────────────────────────────────────────────────────

const ARCHITECTURE_TIPS = [
  'Netflix processes 400B+ events per day using event-driven architecture',
  'The CAP theorem: you can only pick 2 of 3 — Consistency, Availability, Partition tolerance',
  'Discord stores trillions of messages using Cassandra for its write-heavy workload',
  'Uber processes 1M+ location updates per second with Apache Kafka',
  'Redis can handle 100K+ operations per second on a single node',
  'Load balancers can use round-robin, least-connections, or IP-hash strategies',
];

function StreamingPlaceholder({ isLearnMode }: { isLearnMode?: boolean }) {
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * ARCHITECTURE_TIPS.length));
  const [dots, setDots] = useState('');

  useEffect(() => {
    const dotTimer = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    const tipTimer = setInterval(() => setTipIdx((i) => (i + 1) % ARCHITECTURE_TIPS.length), 4000);
    return () => { clearInterval(dotTimer); clearInterval(tipTimer); };
  }, []);

  return (
    <motion.div
      className="flex gap-3 py-4 px-4 bg-muted/50"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className={cn(
        'h-8 w-8 rounded-full flex items-center justify-center shrink-0',
        isLearnMode
          ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
          : 'bg-gradient-to-br from-violet-500 to-blue-500',
      )}>
        {isLearnMode
          ? <GraduationCap className="h-4 w-4 text-white" />
          : <Cpu className="h-4 w-4 text-white" />}
      </div>
      <div className="flex-1 space-y-3 pt-1">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-sm text-muted-foreground">
            Thinking{dots}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground/70 px-3 py-2 rounded-lg bg-muted/60 border border-border/30 max-w-md">
          <span className="font-medium text-amber-600 dark:text-amber-400 mr-1">
            {isLearnMode ? '💡 Tip:' : '📡 Tip:'}
          </span>
          {ARCHITECTURE_TIPS[tipIdx]}
        </div>
      </div>
    </motion.div>
  );
}

// ─── ChatPanel ────────────────────────────────────────────────────────────────

export function ChatPanel({ onSendOverride, topicCategory, topicTitle, onStartNextTopic }: ChatPanelProps = {}) {
  const currentSession = useChatStore((s) => s.currentSession);
  const messages = useChatStore((s) => s.messages);
  const streamingContent = useChatStore((s) => s.streamingContent);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const isLoading = useChatStore((s) => s.isLoading);
  const lastUsage = useChatStore((s) => s.lastUsage);
  const topicCompletionData = useChatStore((s) => s.topicCompletionData);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const stopStreaming = useChatStore((s) => s.stopStreaming);
  const clearTopicCompletion = useChatStore((s) => s.clearTopicCompletion);
  const language = useChatStore((s) => s.language);
  const setLanguage = useChatStore((s) => s.setLanguage);
  const isRtl = language === 'ar';
  const credits = useAuthStore((s) => Math.max(0, s.user?.credits ?? 0));
  const userAvatarUrl = useAuthStore((s) => s.user?.avatarUrl ?? null);
  const handleSend = onSendOverride ?? sendMessage;
  const scrollRef = useRef<HTMLDivElement>(null);
  const userScrolledUp = useRef(false);
  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isDesignMode = currentSession?.mode === 'DESIGN';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';

  const visibleMessages = useMemo(() => messages.filter((msg) => {
    if (msg.role === 'SYSTEM') return false;
    if (msg.role === 'ASSISTANT' && isLearnMode) {
      let cleaned = msg.content
        .replace(/```json\s*\{[\s\S]*?"assessmentComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
        .replace(/```json\s*\{[\s\S]*?"topicComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
        .trim();
      if (!cleaned) return false;
    }
    return true;
  }), [messages, isLearnMode]);
  const isNewDesignChat = isDesignMode && visibleMessages.length === 0 && !isStreaming;
  const isTopicComplete = !!topicCompletionData;

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const nearBottom = scrollHeight - scrollTop - clientHeight < 120;
    userScrolledUp.current = !nearBottom;
  }, []);

  useEffect(() => {
    if (scrollRef.current && !userScrolledUp.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent, topicCompletionData]);

  // Handle reaction: send a follow-up message automatically
  const handleReaction = useCallback((type: 'gotit' | 'mindblown' | 'confused') => {
    if (isStreaming) return;
    const autoMessages: Record<string, string> = {
      gotit: "Got it! That makes sense. What's next?",
      mindblown: "Wow, that's fascinating! I'd love to learn more about this.",
      confused: "I'm a bit confused. Could you explain that differently with a simpler example?",
    };
    handleSend(autoMessages[type]);
  }, [isStreaming, handleSend]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 min-w-0">
      {/* Language toggle + Learn mode phase progress bar */}
      <div className="shrink-0 flex items-center justify-between px-3 py-1.5 border-b bg-muted/20">
        <div className="flex items-center gap-1.5">
          <Languages className="h-3.5 w-3.5 text-muted-foreground" />
          <div className="flex rounded-md border border-border overflow-hidden">
            <button
              onClick={() => setLanguage('en')}
              className={cn(
                'px-2 py-0.5 text-[10px] font-semibold transition-colors',
                language === 'en'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted',
              )}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('ar')}
              className={cn(
                'px-2 py-0.5 text-[10px] font-semibold transition-colors',
                language === 'ar'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted',
              )}
            >
              عر
            </button>
          </div>
        </div>
      </div>

      {isLearnMode && visibleMessages.length > 0 && (
        <LearnPhaseBar
          messageCount={visibleMessages.length}
          isComplete={isTopicComplete}
        />
      )}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        dir={isRtl ? 'rtl' : undefined}
        className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden"
      >
        {isNewDesignChat ? (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Cpu className="h-7 w-7 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">What would you like to design?</h2>
            <p className="text-muted-foreground text-sm max-w-md mb-6">
              Describe your system, problem, or architecture question. I'll help you design, troubleshoot, or review it.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
              {[
                'Design a ride-sharing platform for 10M users',
                'My PostgreSQL queries are slow under load',
                'Should I use Kafka or RabbitMQ?',
                'Review my microservices architecture',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  className="text-left text-xs px-3 py-2.5 rounded-lg border bg-card hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {visibleMessages.map((msg, idx) => (
              <ChatMessage
                key={msg.id}
                role={msg.role}
                content={msg.content}
                isLearnMode={isLearnMode}
                isDesignMode={isDesignMode}
                isInterviewMode={isInterviewMode}
                hasFollowUp={idx < visibleMessages.length - 1}
                topicCategory={topicCategory}
                messageIndex={idx}
                onReaction={msg.role === 'ASSISTANT' ? handleReaction : undefined}
                userAvatarUrl={userAvatarUrl}
              />
            ))}
            {isStreaming && streamingContent && (
              <ChatMessage
                role="ASSISTANT"
                content={streamingContent}
                isStreaming
                isLearnMode={isLearnMode}
                isDesignMode={isDesignMode}
                isInterviewMode={isInterviewMode}
                topicCategory={topicCategory}
                userAvatarUrl={userAvatarUrl}
              />
            )}
            {isStreaming && !streamingContent && (
              <StreamingPlaceholder isLearnMode={isLearnMode} />
            )}

            {/* Topic Completion Card */}
            <AnimatePresence>
              {isLearnMode && topicCompletionData && !isStreaming && (
                <div className="px-4 pb-4">
                  <TopicSummaryCard
                    data={topicCompletionData}
                    topicTitle={topicTitle}
                    topicCategory={topicCategory}
                    onStartNext={onStartNextTopic}
                    onReview={clearTopicCompletion}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {lastUsage && !isStreaming && (
        <div className="shrink-0 flex items-center gap-2 px-3 py-1 border-t bg-muted/20">
          <Coins className="h-3 w-3 text-muted-foreground/60 shrink-0" />
          <span className="text-[10px] text-muted-foreground/70">
            Last response used{' '}
            <span className="font-medium text-foreground/80">
              {lastUsage.creditsUsed.toLocaleString()}
            </span>{' '}
            credits
            {lastUsage.inputTokens > 0 && (
              <span className="ml-1">
                ({lastUsage.inputTokens.toLocaleString()} in / {lastUsage.outputTokens.toLocaleString()} out tokens)
              </span>
            )}
          </span>
          <span className="ml-auto text-[10px] text-muted-foreground/60 shrink-0">
            Balance: <span className="font-medium">{credits >= 1_000_000 ? `${(credits / 1_000_000).toFixed(2)}M` : credits >= 1_000 ? `${(credits / 1_000).toFixed(1)}K` : credits.toLocaleString()}</span>
          </span>
        </div>
      )}

      <div className="shrink-0">
        {isLearnMode && isTopicComplete ? (
          <div className="px-4 py-3 border-t bg-emerald-500/5 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-500" />
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              Topic complete! Start the next topic or review your notes above.
            </span>
          </div>
        ) : (
          <ChatInput
            onSend={handleSend}
            onStop={stopStreaming}
            isStreaming={isStreaming}
            placeholder={isNewDesignChat
              ? "Describe the system you want to design..."
              : isInterviewMode
                ? "Answer the interviewer's question..."
                : isLearnMode
                  ? "Type your answer or ask a question..."
                  : isAnalyzeMode
                    ? "Ask about your analysis — 'Why did you rate my caching a 4?'..."
                    : "Describe your problem, answer questions, share your architecture..."
            }
          />
        )}
      </div>
    </div>
  );
}
