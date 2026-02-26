import { useEffect, useRef, useState, useCallback } from 'react';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { Loader2, Cpu, Coins } from 'lucide-react';

interface ChatPanelProps {
  onSendOverride?: (content: string) => void;
}

const ARCHITECTURE_TIPS = [
  'Netflix processes 400B+ events per day using event-driven architecture',
  'The CAP theorem: you can only pick 2 of 3 — Consistency, Availability, Partition tolerance',
  'Discord stores trillions of messages using Cassandra for its write-heavy workload',
  'Uber processes 1M+ location updates per second with Apache Kafka',
  'Redis can handle 100K+ operations per second on a single node',
  'Load balancers can use round-robin, least-connections, or IP-hash strategies',
];

function StreamingPlaceholder() {
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * ARCHITECTURE_TIPS.length));
  const [dots, setDots] = useState('');

  useEffect(() => {
    const dotTimer = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    const tipTimer = setInterval(() => setTipIdx((i) => (i + 1) % ARCHITECTURE_TIPS.length), 4000);
    return () => { clearInterval(dotTimer); clearInterval(tipTimer); };
  }, []);

  return (
    <div className="flex gap-3 py-4 px-4 bg-muted/50">
      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shrink-0">
        <Cpu className="h-4 w-4 text-white" />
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
          <span className="font-medium text-amber-600 dark:text-amber-400 mr-1">Tip:</span>
          {ARCHITECTURE_TIPS[tipIdx]}
        </div>
      </div>
    </div>
  );
}

export function ChatPanel({ onSendOverride }: ChatPanelProps = {}) {
  const {
    currentSession,
    messages,
    streamingContent,
    isStreaming,
    isLoading,
    lastUsage,
    sendMessage,
    stopStreaming,
  } = useChatStore();
  const credits = Math.max(0, useAuthStore((s) => s.user?.credits ?? 0));
  const handleSend = onSendOverride ?? sendMessage;
  const scrollRef = useRef<HTMLDivElement>(null);
  const userScrolledUp = useRef(false);
  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isDesignMode = currentSession?.mode === 'DESIGN';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';

  const visibleMessages = messages.filter((msg) => msg.role !== 'SYSTEM');
  const isNewDesignChat = isDesignMode && visibleMessages.length === 0 && !isStreaming;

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
  }, [messages, streamingContent]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto"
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
                hasFollowUp={idx < visibleMessages.length - 1}
              />
            ))}
            {isStreaming && streamingContent && (
              <ChatMessage
                role="ASSISTANT"
                content={streamingContent}
                isStreaming
                isLearnMode={isLearnMode}
                isDesignMode={isDesignMode}
              />
            )}
            {isStreaming && !streamingContent && (
              <StreamingPlaceholder />
            )}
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
        <ChatInput
          onSend={handleSend}
          onStop={stopStreaming}
          isStreaming={isStreaming}
          placeholder={isNewDesignChat
            ? "Describe the system you want to design..."
            : isInterviewMode
              ? "Answer the interviewer's question..."
              : isLearnMode
                ? "Type your answer or ask Archie a question..."
                : isAnalyzeMode
                  ? "Ask about your analysis — 'Why did you rate my caching a 4?', 'How should I fix the N+1 query?'..."
                  : "Describe your problem, answer questions, share your architecture, or ask anything about system design..."
          }
        />
      </div>
    </div>
  );
}
