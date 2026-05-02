import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, Send, Square, Sparkles, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { BlueprintStep, StepType } from '@/services/screening.service';

export interface WizardStreamCallbacks {
  onChunk: (text: string) => void;
  onDone: (data: { suggestedInstruction: string | null }) => void;
  onError: (error: string) => void;
}

export type WizardStreamFn = (
  messages: { role: 'user' | 'assistant'; content: string }[],
  callbacks: WizardStreamCallbacks,
) => AbortController;

interface Props {
  step: BlueprintStep;
  onStream: WizardStreamFn;
  onApplyInstruction: (instruction: string) => Promise<void>;
  applying: boolean;
}

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedInstruction?: string | null;
  applied?: boolean;
  stopped?: boolean;
}

const SUGGESTION_FENCE_RE = /```suggestion\s*\n[\s\S]*?```/i;

function stripSuggestionFence(text: string): string {
  return text.replace(SUGGESTION_FENCE_RE, '').trim();
}

function openerForType(type: StepType): string {
  switch (type) {
    case 'QUIZ':
      return "At your service. Which question shall we polish — or shall I conjure a new one entirely?";
    case 'CODING':
      return "Ready when you are. We can twist the difficulty, swap languages, or sneak in a devious edge case. Your call.";
    case 'REFACTORING':
      return "At the ready. Smells to deepen, goals to sharpen, or tests to strengthen?";
    case 'SYSTEM_DESIGN':
      return "A design step, splendid. Want to push the scale, narrow the scope, or sharpen the constraints?";
    case 'CHAT':
      return "Right then. Shall we tune the persona, plant a trap, or trim the rapid-fire round?";
    case 'DOCUMENT_REVIEW':
      return "At your service. Adjust the document, the prompt, or the findings the candidate should catch?";
    case 'CUSTOM':
    default:
      return "Ready. What shape should this step take?";
  }
}

function placeholderForType(type: StepType): string {
  switch (type) {
    case 'QUIZ':
      return 'e.g. make question 3 harder, or add an MCQ on indexing…';
    case 'CODING':
      return 'e.g. translate to Python, or add a hidden test for empty input…';
    case 'REFACTORING':
      return 'e.g. add a "magic numbers" smell, or require extracting a helper…';
    case 'SYSTEM_DESIGN':
      return 'e.g. push scale to 100M users, or move rate limiting to mustCover…';
    case 'CHAT':
      return 'e.g. make the persona a skeptical staff engineer…';
    case 'DOCUMENT_REVIEW':
      return 'e.g. embed an off-by-one in the SQL, or add a high-severity finding…';
    default:
      return 'Tell the servant what you want changed…';
  }
}

function newId(): string {
  return Math.random().toString(36).slice(2);
}

export function StepWizardChat({ step, onStream, onApplyInstruction, applying }: Props) {
  const [messages, setMessages] = useState<Msg[]>(() => [
    { id: newId(), role: 'assistant', content: openerForType(step.type) },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);
  const aborterRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      aborterRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  function reset() {
    aborterRef.current?.abort();
    aborterRef.current = null;
    setStreaming(false);
    setError(null);
    setApplyError(null);
    setMessages([{ id: newId(), role: 'assistant', content: openerForType(step.type) }]);
    setInput('');
  }

  function stop() {
    aborterRef.current?.abort();
    aborterRef.current = null;
    setStreaming(false);
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === 'assistant' && !last.suggestedInstruction) {
        next[next.length - 1] = { ...last, stopped: true };
      }
      return next;
    });
  }

  function send() {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setApplyError(null);

    const userMsg: Msg = { id: newId(), role: 'user', content: trimmed };
    const assistantId = newId();
    const assistantMsg: Msg = { id: assistantId, role: 'assistant', content: '' };
    const nextMessages = [...messages, userMsg, assistantMsg];

    setMessages(nextMessages);
    setInput('');
    setStreaming(true);

    // Replay only real user/assistant turns to the backend (skip the seed opener
    // by sending only what came after it — but in fact the opener is helpful
    // context, so include it; backend caps at 30 messages).
    const wireHistory = nextMessages
      .filter((m) => m.id !== assistantId) // omit the empty placeholder
      .map((m) => ({ role: m.role, content: m.content }));

    const aborter = onStream(wireHistory, {
      onChunk: (chunk) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m)),
        );
      },
      onDone: ({ suggestedInstruction }) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, suggestedInstruction: suggestedInstruction ?? null } : m,
          ),
        );
        setStreaming(false);
        aborterRef.current = null;
      },
      onError: (err) => {
        setError(err);
        setStreaming(false);
        aborterRef.current = null;
      },
    });
    aborterRef.current = aborter;
  }

  async function applyMessage(msg: Msg) {
    if (!msg.suggestedInstruction || applying) return;
    setApplyError(null);
    try {
      await onApplyInstruction(msg.suggestedInstruction);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, applied: true } : m)));
    } catch (e) {
      const message =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (e instanceof Error ? e.message : 'Apply failed');
      setApplyError(message);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground">
          The servant proposes, you decide. Click <strong>Apply</strong> on a suggestion to patch the form below.
        </p>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 px-2 text-[10px]"
          onClick={reset}
          disabled={streaming}
        >
          <RotateCcw className="h-3 w-3 mr-1" /> Start over
        </Button>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-busy={streaming}
        className="max-h-[280px] overflow-y-auto rounded-md border border-violet-500/20 bg-background/40 p-2 space-y-2"
      >
        {messages.map((m) => (
          <WizardMessage
            key={m.id}
            msg={m}
            applying={applying}
            onApply={() => applyMessage(m)}
          />
        ))}
        {error && (
          <p className="text-[11px] text-destructive px-1">{error}</p>
        )}
        {applyError && (
          <p className="text-[11px] text-destructive px-1">Apply failed: {applyError}</p>
        )}
      </div>

      <div className="flex items-end gap-1.5">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholderForType(step.type)}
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
        {streaming ? (
          <Button size="sm" variant="outline" className="h-9 text-[11px]" onClick={stop}>
            <Square className="h-3 w-3 mr-1" /> Stop
          </Button>
        ) : (
          <Button
            size="sm"
            className="h-9 text-[11px]"
            onClick={send}
            disabled={!input.trim()}
          >
            <Send className="h-3 w-3 mr-1" /> Send
          </Button>
        )}
      </div>
    </div>
  );
}

function WizardMessage({
  msg,
  applying,
  onApply,
}: {
  msg: Msg;
  applying: boolean;
  onApply: () => void;
}) {
  const isUser = msg.role === 'user';
  const visibleText = msg.suggestedInstruction
    ? stripSuggestionFence(msg.content)
    : msg.content;

  return (
    <div className={isUser ? 'flex justify-end' : 'flex'}>
      <div
        className={[
          'max-w-[90%] rounded-md px-2 py-1.5 text-[11px] leading-snug',
          isUser
            ? 'bg-violet-500/15 text-foreground'
            : 'bg-background text-foreground border border-border/50',
        ].join(' ')}
      >
        {!isUser && (
          <div className="flex items-center gap-1 text-[10px] text-violet-700 dark:text-violet-300 font-medium mb-0.5">
            <Sparkles className="h-2.5 w-2.5" /> Servant
          </div>
        )}
        <div className="prose prose-xs max-w-none [&_p]:my-1 [&_p:last-child]:mb-0 [&_ul]:my-1 [&_ol]:my-1 [&_code]:text-[10px] [&_pre]:text-[10px]">
          {visibleText ? (
            <ReactMarkdown>{visibleText}</ReactMarkdown>
          ) : (
            <span className="text-muted-foreground italic">…</span>
          )}
        </div>
        {msg.stopped && (
          <p className="text-[10px] text-muted-foreground italic mt-1">(stopped)</p>
        )}
        {msg.suggestedInstruction && !msg.applied && (
          <div className="mt-2 pt-2 border-t border-border/40 space-y-1">
            <p className="text-[10px] text-muted-foreground">
              Proposed change: <span className="text-foreground">{msg.suggestedInstruction}</span>
            </p>
            <Button
              size="sm"
              className="h-6 text-[10px]"
              onClick={onApply}
              disabled={applying}
              aria-label="Apply suggested change to step"
            >
              {applying ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Applying…
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 mr-1" /> Apply this change
                </>
              )}
            </Button>
          </div>
        )}
        {msg.applied && (
          <div className="mt-2 pt-2 border-t border-border/40 flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" /> Applied — review the form below and save.
          </div>
        )}
      </div>
    </div>
  );
}
