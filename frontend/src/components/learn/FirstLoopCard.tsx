import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, RefreshCw, X } from 'lucide-react';
import {
  learnService,
  type FirstLoopProgress,
} from '@/services/learn.service';

const DISMISSED_KEY = 'architecto-first-loop-dismissed';
const COMPARED_KEY = 'architecto-first-loop-compared';

/**
 * Guided onboarding through the user's first full loop:
 * Learn → Build → Get graded → Compare. Steps 1–3 are derived from real
 * data on the backend; step 4 (viewing the reference architecture) is
 * marked locally when the user follows the CTA to the scored session.
 * Disappears once the loop is complete or dismissed.
 */
export function FirstLoopCard() {
  const location = useLocation();
  const [progress, setProgress] = useState<FirstLoopProgress | null>(null);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DISMISSED_KEY) === '1',
  );
  const [compared, setCompared] = useState(
    () => localStorage.getItem(COMPARED_KEY) === '1',
  );

  useEffect(() => {
    if (dismissed) return;
    learnService
      .getFirstLoopProgress()
      .then(setProgress)
      .catch(() => setProgress(null));
  }, [dismissed]);

  if (dismissed || !progress) return null;

  // /design hosts the challenge browser (not /dashboard, the mode overview)
  const sessionTo = progress.challengeSessionId
    ? `/session/${progress.challengeSessionId}`
    : '/design';

  const steps = [
    {
      key: 'learn',
      label: 'Learn a topic',
      hint: 'Pick a System Design topic and finish the lesson',
      cta: 'Pick a topic',
      done: progress.learned,
      to: '/learn',
    },
    {
      key: 'build',
      label: 'Build the matched challenge',
      hint: 'Design the system your topic unlocked, with the AI as your partner',
      cta: progress.challengeSessionId ? 'Open your challenge' : 'Start the challenge',
      done: progress.built,
      to: progress.challengeSessionId ? sessionTo : '/design',
    },
    {
      key: 'graded',
      label: 'Get your design scored',
      hint: 'The AI grades 6 dimensions plus the challenge requirements',
      cta: 'Score my design',
      done: progress.graded,
      to: sessionTo,
    },
    {
      key: 'compare',
      label: 'Compare with the reference',
      hint: 'See how experts solved the same challenge, next to yours',
      cta: 'See the reference',
      done: progress.graded && compared,
      to: sessionTo,
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  const current = steps.find((s) => !s.done) ?? steps[steps.length - 1];

  const handleContinue = () => {
    // Following the final CTA to the scored session counts as comparing.
    if (current.key === 'compare') {
      localStorage.setItem(COMPARED_KEY, '1');
      setCompared(true);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISSED_KEY, '1');
    setDismissed(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="mb-6 overflow-hidden">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <RefreshCw className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight">
                  Your first loop
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Learn it, build it, get graded, compare — the whole product
                  in one pass
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                {doneCount}/{steps.length} done
              </span>
              <button
                onClick={handleDismiss}
                className="p-1 rounded text-muted-foreground/60 hover:text-foreground transition-colors"
                title="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const isCurrent = step.key === current.key;
              return (
                <div
                  key={step.key}
                  className={`flex items-start gap-2 rounded-lg border p-2.5 ${
                    step.done
                      ? 'bg-muted/40 border-transparent'
                      : isCurrent
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-transparent bg-muted/20'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <span
                      className={`h-4 w-4 shrink-0 mt-0.5 rounded-full border flex items-center justify-center text-[9px] font-semibold tabular-nums ${
                        isCurrent
                          ? 'border-primary text-primary'
                          : 'border-muted-foreground/40 text-muted-foreground/60'
                      }`}
                    >
                      {index + 1}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-medium leading-tight ${
                        step.done ? 'text-muted-foreground' : ''
                      }`}
                    >
                      {step.label}
                    </p>
                    {!step.done && isCurrent && (
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                        {step.hint}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* No CTA when the next step happens right here on this page */}
          {current.to !== location.pathname && (
            <div className="mt-3 flex justify-end">
              <Button size="sm" asChild onClick={handleContinue}>
                <Link to={current.to}>
                  {current.cta} <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
