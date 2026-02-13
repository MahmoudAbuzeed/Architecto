import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chat.store';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { Loader2 } from 'lucide-react';

export function ChatPanel() {
  const {
    currentSession,
    messages,
    streamingContent,
    isStreaming,
    isLoading,
    sendMessage,
    stopStreaming,
  } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';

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
        <div className="divide-y">
          {messages
            .filter((msg) => msg.role !== 'SYSTEM')
            .map((msg) => (
            <ChatMessage key={msg.id} role={msg.role} content={msg.content} isLearnMode={isLearnMode} />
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
      </div>
      {/* Input is pinned to the bottom — shrink-0 prevents it from shrinking */}
      <div className="shrink-0">
        <ChatInput
          onSend={sendMessage}
          onStop={stopStreaming}
          isStreaming={isStreaming}
          placeholder={isLearnMode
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
