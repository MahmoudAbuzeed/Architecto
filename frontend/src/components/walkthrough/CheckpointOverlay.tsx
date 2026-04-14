import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, HelpCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Checkpoint } from '@/types/walkthrough';

interface CheckpointOverlayProps {
  checkpoint: Checkpoint;
  feedback: {
    selectedIndex: number;
    correct: boolean;
    correctIndex: number;
    explanation: string;
  } | null;
  onSubmit: (selectedIndex: number) => void;
  onContinue: () => void;
}

export function CheckpointOverlay({
  checkpoint,
  feedback,
  onSubmit,
  onContinue,
}: CheckpointOverlayProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [prevQuestion, setPrevQuestion] = useState(checkpoint.question);
  const hasAnswered = feedback !== null;

  // Reset local selection when a new checkpoint appears — React's
  // idiomatic pattern for deriving state from props without an effect.
  if (prevQuestion !== checkpoint.question) {
    setPrevQuestion(checkpoint.question);
    setSelected(null);
  }

  const handleSubmit = () => {
    if (selected === null || hasAnswered) return;
    onSubmit(selected);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkpoint-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.96 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="w-full max-w-2xl rounded-2xl border border-border bg-card p-8 shadow-2xl"
      >
        <div className="mb-5 flex items-center gap-2 text-xs uppercase tracking-wider text-primary">
          <HelpCircle className="h-3.5 w-3.5" />
          Checkpoint
        </div>

        <h2
          id="checkpoint-title"
          className="mb-6 text-xl font-semibold leading-snug md:text-2xl"
        >
          {checkpoint.question}
        </h2>

        <div className="flex flex-col gap-2.5">
          {checkpoint.options.map((option, i) => {
            const isSelected = selected === i;
            const isCorrect = hasAnswered && i === feedback.correctIndex;
            const isWrongPick =
              hasAnswered && i === feedback.selectedIndex && !feedback.correct;

            return (
              <button
                key={i}
                type="button"
                disabled={hasAnswered}
                onClick={() => setSelected(i)}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all',
                  'disabled:cursor-not-allowed',
                  !hasAnswered && isSelected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                    : !hasAnswered
                      ? 'border-border hover:border-primary/40 hover:bg-accent/30'
                      : isCorrect
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : isWrongPick
                          ? 'border-destructive/60 bg-destructive/10 text-destructive'
                          : 'border-border opacity-50',
                )}
              >
                <span className="text-sm md:text-base">{option.text}</span>
                {hasAnswered && isCorrect && <Check className="h-4 w-4" />}
                {hasAnswered && isWrongPick && <X className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {hasAnswered && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div
                className={cn(
                  'mt-5 rounded-xl border p-4 text-sm leading-relaxed',
                  feedback.correct
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-destructive/30 bg-destructive/5',
                )}
              >
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider">
                  {feedback.correct ? 'Correct' : 'Not quite'}
                </div>
                <p className="text-muted-foreground">{feedback.explanation}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-end gap-2">
          {!hasAnswered ? (
            <Button
              onClick={handleSubmit}
              disabled={selected === null}
              className="min-w-[140px]"
            >
              Submit answer
            </Button>
          ) : (
            <Button onClick={onContinue} className="min-w-[140px]">
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
