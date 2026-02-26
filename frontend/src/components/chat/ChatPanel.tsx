import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { Loader2, Cpu, Coins } from 'lucide-react';

interface ChatPanelProps {
  /** Override the default sendMessage. Used in interview mode to capture whiteboard. */
  onSendOverride?: (content: string) => void;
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
  const credits = useAuthStore((s) => s.user?.credits ?? 0);
  const handleSend = onSendOverride ?? sendMessage;
  const scrollRef = useRef<HTMLDivElement>(null);
  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isDesignMode = currentSession?.mode === 'DESIGN';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';

  const visibleMessages = messages.filter((msg) => msg.role !== 'SYSTEM');
  const isNewDesignChat = isDesignMode && visibleMessages.length === 0 && !isStreaming;

  // Auto-scroll to bottom when messages change or streaming content updates
  useEffect(() => {
    if (scrollRef.current) {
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
      {/* Scrollable messages area — min-h-0 + overflow-y-auto is the key */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto"
      >
        {isNewDesignChat ? (
          /* Welcome screen for new design sessions */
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
                hasFollowUp={idx < visibleMessages.length - 1}
              />
            ))}
            {isStreaming && streamingContent && (
              <ChatMessage
                role="ASSISTANT"
                content={streamingContent}
                isStreaming
                isLearnMode={isLearnMode}
              />
            )}
          </div>
        )}
      </div>
      {/* Per-message credit usage pill — shown after each completed response */}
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

      {/* Input is pinned to the bottom — shrink-0 prevents it from shrinking */}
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
