import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, RotateCcw, Send, Sparkles, Square, Undo2 } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UseAiWizardResult } from './useAiWizard';

interface Props<T> {
  /** The hook instance — created in the parent so live patches drive the form. */
  wizard: UseAiWizardResult<T>;
  /** Optional title override. Defaults to "Refine the {friendlyName}". */
  title?: string;
}

export function AiWizardSheet<T>({ wizard, title }: Props<T>) {
  const {
    open, setOpen, messages, input, setInput, send, stop, reset, undo,
    streaming, draftDirty, streamingPatch, error, friendlyName,
  } = wizard;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col gap-0 p-0"
        showCloseButton
      >
        <SheetHeader className="border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1">
              <SheetTitle className="text-sm tracking-wide">
                {title ?? `Refine the ${friendlyName}`}
              </SheetTitle>
              <SheetDescription className="text-[11px] leading-snug">
                The servant. Speak plainly — they will edit the form for you in real time.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-busy={streaming}
          className="flex-1 overflow-y-auto px-4 py-3 space-y-2"
        >
          {messages.map((m) => (
            <Bubble
              key={m.id}
              role={m.role}
              content={m.content}
              stopped={m.stopped}
              streaming={streaming && m === messages[messages.length - 1]}
            />
          ))}
          {error && (
            <p className="text-[11px] text-destructive px-1">Error: {error}</p>
          )}
        </div>

        <div className="border-t border-border/60 px-4 pt-2 pb-3 space-y-2">
          {(draftDirty || streamingPatch) && (
            <div className="flex items-center justify-between rounded-md bg-amber-500/10 border border-amber-500/30 px-2 py-1 text-[11px] text-amber-800 dark:text-amber-300">
              <span className="inline-flex items-center gap-1">
                <Sparkles className={cn('h-3 w-3', streamingPatch && 'animate-pulse')} />
                {streamingPatch ? 'Editing the form…' : 'Form has servant edits'}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={undo}
                disabled={streaming}
                className="h-6 px-2 text-[10px] font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
              >
                <Undo2 className="h-3 w-3 mr-1" /> Undo
              </Button>
            </div>
          )}
          <Textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask the servant to change the ${friendlyName}…`}
            rows={2}
            disabled={streaming}
            className="text-[11px] resize-none"
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
          />
          <div className="flex items-center justify-between">
            <Button
              size="sm"
              variant="ghost"
              onClick={reset}
              disabled={streaming}
              className="h-7 px-2 text-[10px] text-muted-foreground"
            >
              <RotateCcw className="h-3 w-3 mr-1" /> Start over
            </Button>
            {streaming ? (
              <Button size="sm" variant="outline" className="h-8 text-[11px]" onClick={stop}>
                <Square className="h-3 w-3 mr-1" /> Stop
              </Button>
            ) : (
              <Button
                size="sm"
                className="h-8 text-[11px] bg-amber-600 hover:bg-amber-700 text-white"
                onClick={send}
                disabled={!input.trim()}
              >
                <Send className="h-3 w-3 mr-1" /> Send
              </Button>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">
            ⌘/Ctrl + Enter sends. Edits stay as a draft until you click Save below.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Bubble({
  role,
  content,
  stopped,
  streaming,
}: {
  role: 'user' | 'assistant';
  content: string;
  stopped?: boolean;
  streaming?: boolean;
}) {
  const isUser = role === 'user';
  return (
    <div className={isUser ? 'flex justify-end' : 'flex'}>
      <div
        className={cn(
          'max-w-[92%] rounded-md px-2.5 py-2 text-[11.5px] leading-relaxed',
          isUser
            ? 'bg-amber-500/15 text-foreground'
            : 'bg-background text-foreground border border-border/60 shadow-sm',
        )}
      >
        {!isUser && (
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-amber-700 dark:text-amber-300 font-medium mb-1">
            <Sparkles className="h-2.5 w-2.5" /> the servant
          </div>
        )}
        <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-p:first:mt-0 prose-p:last:mb-0 prose-ul:my-1 prose-ol:my-1 prose-code:text-[10.5px] prose-pre:text-[10.5px] dark:prose-invert">
          {content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
          ) : streaming ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground italic">
              <Loader2 className="h-3 w-3 animate-spin" /> Thinking…
            </span>
          ) : (
            <span className="text-muted-foreground italic">…</span>
          )}
        </div>
        {stopped && (
          <p className="text-[10px] text-muted-foreground italic mt-1">(stopped)</p>
        )}
      </div>
    </div>
  );
}
