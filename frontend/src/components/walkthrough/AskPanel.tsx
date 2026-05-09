import { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Send,
  Loader2,
  MessageCircleQuestion,
  Mic,
  MicOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useWalkthroughStore } from '@/store/walkthrough.store';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { cn } from '@/lib/utils';

export function AskPanel() {
  const ask = useWalkthroughStore((s) => s.ask);
  const steps = useWalkthroughStore((s) => s.steps);
  const language = useWalkthroughStore((s) => s.language);
  const setAskDraft = useWalkthroughStore((s) => s.setAskDraft);
  const appendAskDraft = useWalkthroughStore((s) => s.appendAskDraft);
  const submitAsk = useWalkthroughStore((s) => s.submitAsk);
  const closeAsk = useWalkthroughStore((s) => s.closeAsk);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    isListening,
    interimTranscript,
    transcript,
    isSupported: isSpeechSupported,
    error: speechError,
    start: startListening,
    stop: stopListening,
  } = useSpeechToText({ lang: language, continuous: true, interimResults: true });

  // When a final transcript arrives, append it to the draft and reset so the
  // next utterance becomes a new chunk instead of overwriting.
  useEffect(() => {
    if (transcript) {
      appendAskDraft(transcript);
    }
  }, [transcript, appendAskDraft]);

  const anchoredStep = steps.find((s) => s.stepIndex === ask.anchoredStepIndex);

  // Show only the Q&A for the step the panel is anchored to.
  const stepHistory = useMemo(
    () =>
      ask.history
        .filter((h) => h.stepIndex === ask.anchoredStepIndex)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [ask.history, ask.anchoredStepIndex],
  );

  // Auto-scroll to bottom whenever history or streaming answer grows.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [stepHistory.length, ask.streamingAnswer, ask.isStreaming, ask.isOpen]);

  // Focus the textarea when the panel opens.
  useEffect(() => {
    if (ask.isOpen) {
      textareaRef.current?.focus();
    }
  }, [ask.isOpen]);

  // Stop listening when the panel closes or a submit starts.
  useEffect(() => {
    if (!ask.isOpen && isListening) stopListening();
    if (ask.isStreaming && isListening) stopListening();
  }, [ask.isOpen, ask.isStreaming, isListening, stopListening]);

  const canSubmit = ask.draft.trim().length >= 2 && !ask.isStreaming;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) submitAsk();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (canSubmit) submitAsk();
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
      return;
    }
    if (!isSpeechSupported) return;
    startListening();
  };

  if (!ask.isOpen) return null;

  const displayedDraft = isListening && interimTranscript
    ? ask.draft
      ? `${ask.draft} ${interimTranscript}`
      : interimTranscript
    : ask.draft;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-end justify-center bg-background/60 p-4 backdrop-blur-sm md:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAsk();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-primary">
              <MessageCircleQuestion className="h-3.5 w-3.5" />
              Ask about this step
            </div>
            <h2 id="ask-title" className="text-lg font-semibold md:text-xl">
              Pause and go deeper
            </h2>
            {anchoredStep && (
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                &ldquo;{anchoredStep.narration}&rdquo;
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={closeAsk}
            aria-label="Close ask panel"
            className="shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Conversation history + currently streaming answer */}
        {(stepHistory.length > 0 || ask.isStreaming || ask.error) && (
          <div
            ref={scrollRef}
            className="flex flex-col gap-3 overflow-y-auto rounded-xl border border-border bg-muted/20 p-3 md:p-4"
            style={{ maxHeight: '38vh' }}
          >
            {stepHistory.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                    You
                  </span>
                  <p className="whitespace-pre-wrap text-foreground">{entry.question}</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                    Tutor
                  </span>
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground">{entry.answer}</p>
                </div>
              </div>
            ))}

            {/* Pending Q&A (currently streaming) */}
            {ask.isStreaming && ask.pendingQuestion && (
              <div className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                    You
                  </span>
                  <p className="whitespace-pre-wrap text-foreground">{ask.pendingQuestion}</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                    Tutor
                  </span>
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                    {ask.streamingAnswer || (
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Thinking…
                      </span>
                    )}
                    {ask.streamingAnswer && (
                      <span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-primary align-middle" />
                    )}
                  </p>
                </div>
              </div>
            )}

            {ask.error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {ask.error}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={displayedDraft}
              onChange={(e) => setAskDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                stepHistory.length > 0
                  ? 'Ask a follow-up question…'
                  : 'Ask the tutor to explain this differently, give an example, or compare alternatives…'
              }
              disabled={ask.isStreaming}
              className="min-h-[84px] resize-none pr-12"
              maxLength={500}
            />
            {isSpeechSupported && (
              <button
                type="button"
                onClick={handleMicToggle}
                disabled={ask.isStreaming}
                aria-label={isListening ? 'Stop recording' : 'Start voice input'}
                className={cn(
                  'absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border transition-all',
                  isListening
                    ? 'border-destructive bg-destructive/10 text-destructive animate-pulse'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-primary',
                  ask.isStreaming && 'pointer-events-none opacity-40',
                )}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
          </div>
          {speechError && (
            <p className="text-[11px] text-destructive">
              {speechError}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              {ask.draft.length}/500
              {isSpeechSupported ? ' · 🎤 voice or ' : ' · '}
              ⌘/Ctrl + Enter to send
            </span>
            <Button type="submit" disabled={!canSubmit} size="sm">
              {ask.isStreaming ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Thinking
                </>
              ) : (
                <>
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Ask
                </>
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
