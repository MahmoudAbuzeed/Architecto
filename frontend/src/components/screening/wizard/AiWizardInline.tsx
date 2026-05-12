import { useRef, useState } from 'react';
import { Loader2, Mic, MicOff, RefreshCw, Send, Sparkles, Square, Undo2, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import type { UseAiWizardResult } from './useAiWizard';

interface Props<T> {
  /** Hook instance owned by the parent so live patches drive the form. */
  wizard: UseAiWizardResult<T>;
  /** Placeholder copy in the textarea. Tailor per target. */
  placeholder?: string;
  /** Optional one-line label above the input (defaults to none). */
  label?: string;
  /** Compact height (single row) — for tight surfaces like Standards rows. */
  compact?: boolean;
  className?: string;
}

/**
 * Single-shot AI box: the user types or dictates one instruction, the model
 * streams JSON-Patch ops live into the parent draft, then the wizard hook
 * auto-saves. Replaces the multi-turn chat sheet.
 */
export function AiWizardInline<T>({ wizard, placeholder, label, compact, className }: Props<T>) {
  const {
    submit, stop, undo, retry,
    streaming, streamingPatch, saving, draftDirty, lastSavedAt, error,
    friendlyName, assistantMessage,
  } = wizard;

  const [input, setInput] = useState('');
  // Whatever the user had typed when they hit the mic — voice transcripts get
  // spliced onto the end of this so existing input isn't lost.
  const [baseInput, setBaseInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const speech = useSpeechToText({ continuous: true, interimResults: true });

  // While listening, the textarea reflects base + live transcript (derived during
  // render — no effect-driven setState, which would cascade per word). On stop or
  // submit, the latest derived value is committed to `input`.
  const liveTranscript = speech.isListening
    ? (() => {
        const live = (speech.transcript + ' ' + speech.interimTranscript).trim();
        return baseInput ? `${baseInput} ${live}`.trim() : live;
      })()
    : null;
  const displayValue = liveTranscript ?? input;

  function toggleMic() {
    if (speech.isListening) {
      const final = speech.transcript.trim();
      const committed = baseInput ? `${baseInput} ${final}`.trim() : final;
      setInput(committed);
      setBaseInput('');
      speech.stop();
    } else {
      setBaseInput(input.trim());
      speech.start();
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }

  function handleApply() {
    const trimmed = displayValue.trim();
    if (!trimmed || streaming) return;
    if (speech.isListening) speech.stop();
    submit(trimmed);
    setInput('');
    setBaseInput('');
  }

  const showSaved = !streaming && !saving && !error && lastSavedAt !== null && draftDirty;
  const trimmedAssistantMessage = assistantMessage.trim();
  const idleHelp = streaming
    ? 'AI is editing the form…'
    : saving
      ? 'Saving your changes…'
      : showSaved
        ? 'Saved. The form and database now match.'
        : draftDirty
          ? 'Form has AI edits — submit again or undo to revert.'
          : trimmedAssistantMessage
            ? 'AI replied without changing the form.'
            : `Tell AI what to change in the ${friendlyName}.`;

  // Surface speech errors in the same status line — wizard error takes priority
  // since it relates to the actual submitted instruction.
  const statusMessage = error ?? speech.error ?? idleHelp;
  const isErrorState = Boolean(error || speech.error);

  return (
    <div
      className={cn(
        'rounded-md border border-amber-500/30 bg-amber-500/[0.05] p-2.5 space-y-2',
        streamingPatch && 'ring-1 ring-amber-500/40',
        className,
      )}
    >
      {label && (
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">
          <Sparkles className="h-3 w-3" /> {label}
        </div>
      )}

      <div className="flex items-start gap-2">
        {speech.isSupported && (
          <Button
            type="button"
            size="icon"
            variant={speech.isListening ? 'default' : 'outline'}
            onClick={toggleMic}
            disabled={streaming}
            title={speech.isListening ? 'Stop dictation' : 'Speak your instruction'}
            aria-label={speech.isListening ? 'Stop dictation' : 'Speak your instruction'}
            className={cn(
              'h-8 w-8 shrink-0',
              speech.isListening && 'bg-red-600 hover:bg-red-700 text-white border-red-700 animate-pulse',
            )}
          >
            {speech.isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </Button>
        )}

        <Textarea
          ref={inputRef}
          value={displayValue}
          onChange={(e) => { if (!speech.isListening) setInput(e.target.value); }}
          placeholder={placeholder ?? `e.g. make it tighter, add a question on REST APIs, drop the last item…`}
          rows={compact ? 1 : 2}
          disabled={streaming}
          className="text-[11px] resize-none flex-1"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault();
              handleApply();
            }
          }}
        />

        {streaming ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={stop}
            className="h-8 text-[11px] shrink-0"
            title="Stop streaming"
          >
            <Square className="h-3 w-3 mr-1" /> Stop
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            disabled={!displayValue.trim() || saving}
            className="h-8 text-[11px] bg-amber-600 hover:bg-amber-700 text-white shrink-0"
            title="Apply with AI (⌘/Ctrl + Enter)"
          >
            <Send className="h-3 w-3 mr-1" /> Apply
          </Button>
        )}
      </div>

      {trimmedAssistantMessage && (
        <div className="rounded-sm border border-amber-500/20 bg-background/60 px-2 py-1.5 text-[11px] leading-snug text-foreground/90 whitespace-pre-wrap">
          {trimmedAssistantMessage}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-[10.5px]">
        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
          {streaming && <Loader2 className="h-3 w-3 animate-spin text-amber-700 dark:text-amber-400 shrink-0" />}
          {saving && <Loader2 className="h-3 w-3 animate-spin text-amber-700 dark:text-amber-400 shrink-0" />}
          {showSaved && <Check className="h-3 w-3 text-emerald-600 shrink-0" />}
          {isErrorState && <AlertTriangle className="h-3 w-3 text-destructive shrink-0" />}
          <span className={cn('truncate', isErrorState && 'text-destructive')}>
            {statusMessage}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {error && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={retry}
              disabled={streaming}
              className="h-6 px-1.5 text-[10px] text-amber-800 hover:bg-amber-500/15 dark:text-amber-300"
            >
              <RefreshCw className="h-2.5 w-2.5 mr-1" /> Retry
            </Button>
          )}
          {draftDirty && !streaming && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={undo}
              disabled={saving}
              className="h-6 px-1.5 text-[10px] text-amber-800 hover:bg-amber-500/15 dark:text-amber-300"
              title="Restore the form to the state before the AI edit"
            >
              <Undo2 className="h-2.5 w-2.5 mr-1" /> Undo
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
