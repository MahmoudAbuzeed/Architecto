import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Cpu, User, GraduationCap } from 'lucide-react';
import { MermaidDiagram } from '@/components/diagrams/MermaidDiagram';
import { DiscoveryQuestionnaire, parseDiscoveryBlock } from './DiscoveryQuestionnaire';
import type { MessageRole } from '@/types';

interface ChatMessageProps {
  role: MessageRole;
  content: string;
  isStreaming?: boolean;
  isLearnMode?: boolean;
  /** If true, a later message exists — show discovery as read-only */
  hasFollowUp?: boolean;
}

/**
 * Strip machine-readable JSON blocks (assessment/topic completion markers)
 * from the displayed message. The backend uses these for auto-detection,
 * but users should never see raw JSON.
 */
function stripSystemJson(text: string): string {
  return text
    .replace(/```json\s*\{[\s\S]*?"assessmentComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
    .replace(/```json\s*\{[\s\S]*?"topicComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
    .replace(/\n{3,}/g, '\n\n') // collapse excess blank lines left behind
    .trim();
}

/**
 * Split content into text segments and discovery questionnaire blocks.
 * Returns an array of { type: 'text' | 'discovery', content: string } chunks.
 */
function splitDiscoveryBlocks(text: string): { type: 'text' | 'discovery'; content: string }[] {
  const regex = /```discovery\s*\n([\s\S]*?)```/g;
  const parts: { type: 'text' | 'discovery'; content: string }[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    // Text before the discovery block
    if (match.index > lastIndex) {
      const before = text.slice(lastIndex, match.index).trim();
      if (before) parts.push({ type: 'text', content: before });
    }
    // The discovery block itself
    parts.push({ type: 'discovery', content: match[1].trim() });
    lastIndex = match.index + match[0].length;
  }

  // Remaining text after last discovery block
  if (lastIndex < text.length) {
    const after = text.slice(lastIndex).trim();
    if (after) parts.push({ type: 'text', content: after });
  }

  return parts;
}

/**
 * Custom code block renderer that detects Mermaid fenced code blocks
 * and renders them as interactive diagrams instead of raw code.
 */
function CodeBlock({
  className,
  children,
  isStreaming,
  ...props
}: React.HTMLAttributes<HTMLElement> & { isStreaming?: boolean }) {
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';
  const codeString = String(children).replace(/\n$/, '');

  // Discovery blocks — while streaming, show a placeholder
  if (language === 'discovery') {
    return (
      <div className="my-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center gap-2 text-xs text-primary mb-1">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          Preparing your questionnaire...
        </div>
        <p className="text-xs text-muted-foreground">
          Options will appear here once ready.
        </p>
      </div>
    );
  }

  // Render Mermaid diagrams visually (but only when not streaming, to avoid flickering)
  if (language === 'mermaid' && codeString.trim()) {
    if (isStreaming) {
      // While streaming, show a placeholder so it doesn't flicker
      return (
        <div className="my-3 p-4 bg-muted/50 rounded-lg border border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            Generating diagram...
          </div>
          <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap text-muted-foreground">
            {codeString}
          </pre>
        </div>
      );
    }
    return (
      <div className="my-3 not-prose">
        <MermaidDiagram code={codeString} />
      </div>
    );
  }

  // Regular code blocks — render with syntax highlighting styles
  if (language) {
    return (
      <div className="my-2 rounded-lg overflow-hidden border border-border/50">
        <div className="flex items-center justify-between bg-muted/80 px-3 py-1.5 text-xs text-muted-foreground">
          <span>{language}</span>
        </div>
        <pre className="p-3 overflow-x-auto bg-muted/30">
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
      </div>
    );
  }

  // Inline code
  return (
    <code
      className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono"
      {...props}
    >
      {children}
    </code>
  );
}

export const ChatMessage = memo(function ChatMessage({
  role,
  content,
  isStreaming,
  isLearnMode,
  hasFollowUp,
}: ChatMessageProps) {
  const isUser = role === 'USER';

  // Strip machine-data JSON from learn mode messages for display
  const displayContent = useMemo(
    () => (!isUser && isLearnMode ? stripSystemJson(content) : content),
    [content, isUser, isLearnMode],
  );

  // Split content into text + discovery blocks for AI messages
  const contentParts = useMemo(
    () => (!isUser && !isStreaming ? splitDiscoveryBlocks(displayContent) : null),
    [displayContent, isUser, isStreaming],
  );

  // Check if there's a discovery block (for non-streaming AI messages)
  const hasDiscovery = contentParts?.some((p) => p.type === 'discovery') ?? false;

  // Memoize markdown components to avoid re-creating on each render
  const markdownComponents = useMemo(
    () => ({
      // Override code blocks to handle Mermaid diagrams
      code: (props: React.HTMLAttributes<HTMLElement>) => (
        <CodeBlock {...props} isStreaming={isStreaming} />
      ),
      // Style tables nicely
      table: (props: React.HTMLAttributes<HTMLTableElement>) => (
        <div className="my-3 overflow-x-auto rounded-lg border border-border">
          <table className="min-w-full text-sm" {...props} />
        </div>
      ),
      thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
        <thead className="bg-muted/50" {...props} />
      ),
      th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
        <th className="px-3 py-2 text-left font-medium border-b border-border" {...props} />
      ),
      td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
        <td className="px-3 py-2 border-b border-border/50" {...props} />
      ),
      // Nicer blockquotes
      blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
        <blockquote
          className="border-l-4 border-primary/30 pl-4 my-2 text-muted-foreground italic"
          {...props}
        />
      ),
    }),
    [isStreaming],
  );

  const renderMarkdown = (text: string) => (
    <div className="prose prose-sm dark:prose-invert max-w-none break-words prose-p:my-1.5 prose-headings:my-2 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-pre:my-2 prose-blockquote:my-2 prose-hr:my-3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {text}
      </ReactMarkdown>
    </div>
  );

  return (
    <div
      className={cn(
        'flex gap-3 py-4 px-4',
        isUser ? 'bg-transparent' : 'bg-muted/50',
      )}
    >
      <Avatar className="h-8 w-8 shrink-0 mt-0.5">
        <AvatarFallback
          className={cn(
            isUser
              ? 'bg-primary text-primary-foreground'
              : isLearnMode
                ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white'
                : 'bg-gradient-to-br from-violet-500 to-blue-500 text-white',
          )}
        >
          {isUser ? (
            <User className="h-4 w-4" />
          ) : isLearnMode ? (
            <GraduationCap className="h-4 w-4" />
          ) : (
            <Cpu className="h-4 w-4" />
          )}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1 overflow-hidden">
        <p className="text-sm font-medium">
          {isUser ? 'You' : isLearnMode ? 'Archie' : 'Chief Technology Architect'}
        </p>
        <div className="text-sm text-foreground/90 leading-relaxed">
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{displayContent}</p>
          ) : hasDiscovery && contentParts ? (
            /* Render text and discovery blocks separately */
            <>
              {contentParts.map((part, i) => {
                if (part.type === 'discovery') {
                  const parsed = parseDiscoveryBlock(part.content);
                  if (parsed) {
                    return (
                      <DiscoveryQuestionnaire
                        key={i}
                        data={parsed}
                        readOnly={hasFollowUp}
                      />
                    );
                  }
                  // Fallback: render as code if parsing failed
                  return (
                    <pre key={i} className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">
                      {part.content}
                    </pre>
                  );
                }
                return <div key={i}>{renderMarkdown(part.content)}</div>;
              })}
            </>
          ) : (
            renderMarkdown(displayContent)
          )}
          {isStreaming && (
            <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
});
