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
 * Strip machine-readable JSON blocks (assessment/topic completion markers
 * AND architecture design JSON) from the displayed message.
 * The backend uses these for auto-detection / design panel rendering,
 * but users should never see raw JSON.
 */
function stripSystemJson(text: string): string {
  return text
    .replace(/```json\s*\{[\s\S]*?"assessmentComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
    .replace(/```json\s*\{[\s\S]*?"topicComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Strip design architecture JSON from completed messages — the design panel renders it visually */
function stripDesignJson(text: string): string {
  return text
    .replace(/```json\s*\{[\s\S]*?"summary"[\s\S]*?"components"[\s\S]*?\}\s*```/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Check if a JSON code block contains design architecture data */
function isDesignJson(code: string): boolean {
  return code.includes('"summary"') && code.includes('"components"') && code.includes('"diagrams"');
}

/** Estimate progress from streamed JSON content (rough heuristic) */
function estimateDesignProgress(code: string): { percent: number; stage: string } {
  // Check which major sections have appeared
  const stages = [
    { key: '"summary"', label: 'Writing summary', weight: 10 },
    { key: '"components"', label: 'Defining components', weight: 25 },
    { key: '"diagrams"', label: 'Creating diagrams', weight: 40 },
    { key: '"databaseDesign"', label: 'Designing database', weight: 55 },
    { key: '"apiContracts"', label: 'Defining API contracts', weight: 70 },
    { key: '"scalingNotes"', label: 'Planning scaling strategy', weight: 80 },
    { key: '"tradeoffs"', label: 'Analyzing tradeoffs', weight: 90 },
    { key: '"techStack"', label: 'Finalizing tech stack', weight: 95 },
  ];

  let percent = 5;
  let stage = 'Starting architecture generation';

  for (const s of stages) {
    if (code.includes(s.key)) {
      percent = s.weight;
      stage = s.label;
    }
  }

  return { percent, stage };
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
 * Beautiful animated indicator shown while the AI generates the architecture JSON.
 * Shows a progress bar, current stage, and animated dots.
 */
function DesignGeneratingIndicator({ percent, stage }: { percent: number; stage: string }) {
  return (
    <div className="my-4 rounded-xl overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-blue-500/5">
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
              </svg>
            </div>
            {/* Spinning ring */}
            <div className="absolute inset-0 w-10 h-10 rounded-xl border-2 border-primary/20 border-t-primary animate-spin" style={{ animationDuration: '2s' }} />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Generating Architecture
              <span className="inline-flex ml-1">
                <span className="animate-bounce" style={{ animationDelay: '0ms', animationDuration: '1.4s' }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: '200ms', animationDuration: '1.4s' }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: '400ms', animationDuration: '1.4s' }}>.</span>
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{stage}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full bg-muted/80 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary via-blue-500 to-violet-500 transition-all duration-700 ease-out relative"
            style={{ width: `${percent}%` }}
          >
            {/* Shimmer effect */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              style={{
                animation: 'shimmer 1.5s ease-in-out infinite',
                backgroundSize: '200% 100%',
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-1.5">
          <p className="text-[10px] text-muted-foreground">{percent}% complete</p>
          <p className="text-[10px] text-muted-foreground">Building your system design</p>
        </div>
      </div>

      {/* Stage indicators */}
      <div className="px-4 pb-3 flex flex-wrap gap-1.5">
        {[
          { label: 'Summary', key: 10 },
          { label: 'Components', key: 25 },
          { label: 'Diagrams', key: 40 },
          { label: 'Database', key: 55 },
          { label: 'APIs', key: 70 },
          { label: 'Scaling', key: 80 },
          { label: 'Tradeoffs', key: 90 },
          { label: 'Tech Stack', key: 95 },
        ].map((s) => (
          <span
            key={s.label}
            className={cn(
              'text-[10px] px-2 py-0.5 rounded-full border transition-all duration-500',
              percent >= s.key
                ? 'bg-primary/10 border-primary/30 text-primary font-medium'
                : 'bg-muted/50 border-border/50 text-muted-foreground/50',
            )}
          >
            {percent >= s.key && (
              <svg className="w-2.5 h-2.5 inline mr-0.5 -mt-px" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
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

  // Design JSON — show generating animation during streaming, hide when complete
  if (language === 'json' && isDesignJson(codeString)) {
    if (isStreaming) {
      const { percent, stage } = estimateDesignProgress(codeString);
      return <DesignGeneratingIndicator percent={percent} stage={stage} />;
    }
    // When not streaming, hide the JSON entirely — the design panel shows it
    return (
      <div className="my-3 p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-sm font-medium text-green-700 dark:text-green-400">
            Architecture generated successfully!
          </span>
          <span className="text-xs text-green-600/70 dark:text-green-500/70 ml-auto">
            View in the design panel →
          </span>
        </div>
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

  // Strip machine-data JSON from messages for display:
  // - Learn mode: strip assessment/topic JSON
  // - Design mode (non-streaming): strip architecture JSON (design panel shows it visually)
  const displayContent = useMemo(() => {
    if (isUser) return content;
    let cleaned = content;
    if (isLearnMode) cleaned = stripSystemJson(cleaned);
    if (!isStreaming) cleaned = stripDesignJson(cleaned);
    return cleaned;
  }, [content, isUser, isLearnMode, isStreaming]);

  // During streaming, detect if the AI is currently generating design JSON
  // and extract progress info while hiding the raw JSON from the user
  const streamingDesignState = useMemo(() => {
    if (!isStreaming || isUser) return null;
    // Look for an open ```json block containing design markers (may not be closed yet)
    const jsonBlockStart = content.indexOf('```json');
    if (jsonBlockStart === -1) return null;
    const jsonContent = content.slice(jsonBlockStart);
    if (!jsonContent.includes('"summary"') && !jsonContent.includes('"components"')) return null;
    return estimateDesignProgress(jsonContent);
  }, [content, isStreaming, isUser]);

  // For streaming content, strip the partial design JSON so it doesn't appear as raw text
  const streamingDisplayContent = useMemo(() => {
    if (!isStreaming || !streamingDesignState) return displayContent;
    // Remove everything from ```json onwards
    const jsonBlockStart = displayContent.indexOf('```json');
    if (jsonBlockStart === -1) return displayContent;
    return displayContent.slice(0, jsonBlockStart).trim();
  }, [displayContent, isStreaming, streamingDesignState]);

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
    <div className="prose prose-sm dark:prose-invert max-w-none break-words overflow-hidden prose-p:my-1.5 prose-headings:my-2 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-pre:my-2 prose-blockquote:my-2 prose-hr:my-3 prose-pre:overflow-x-auto prose-pre:max-w-full">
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
        'flex gap-2 sm:gap-3 py-3 sm:py-4 px-3 sm:px-4 min-w-0',
        isUser ? 'bg-transparent' : 'bg-muted/50',
      )}
    >
      <Avatar className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 mt-0.5">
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
            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          ) : isLearnMode ? (
            <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          ) : (
            <Cpu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          )}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0 space-y-1 overflow-hidden">
        <p className="text-xs sm:text-sm font-medium truncate">
          {isUser ? 'You' : isLearnMode ? 'Archie' : 'Chief Technology Architect'}
        </p>
        <div className="text-xs sm:text-sm text-foreground/90 leading-relaxed overflow-hidden">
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
            renderMarkdown(isStreaming ? streamingDisplayContent : displayContent)
          )}
          {isStreaming && streamingDesignState && (
            <DesignGeneratingIndicator
              percent={streamingDesignState.percent}
              stage={streamingDesignState.stage}
            />
          )}
          {isStreaming && !streamingDesignState && (
            <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
});
