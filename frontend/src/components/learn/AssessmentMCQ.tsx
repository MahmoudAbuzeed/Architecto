import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { learnService } from '@/services/learn.service';
import { getApiErrorMessage } from '@/lib/api-error';
import { log } from '@/lib/log';
import type { LearnerLevel } from '@/types';

interface AssessmentQuestion {
  id: string;
  order: number;
  question: string;
  options: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

interface AssessmentResult {
  score: number;
  level: LearnerLevel;
  results: Array<{
    questionId: string;
    correct: boolean;
    correctAnswer: string;
    explanation: string;
    difficulty: 'easy' | 'medium' | 'hard';
  }>;
}

interface AssessmentMCQProps {
  category: string;
  language: string;
  dialect?: string;
  categoryName: string;
  categoryHex: string;
  onComplete: (level: LearnerLevel) => void;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const LEVEL_COPY: Record<LearnerLevel, { badge: string; tagline: string }> = {
  BEGINNER: {
    badge: 'Beginner',
    tagline: "You've got room to grow — start with the fundamentals.",
  },
  INTERMEDIATE: {
    badge: 'Intermediate',
    tagline: "Solid base. Let's sharpen the trickier patterns.",
  },
  ADVANCED: {
    badge: 'Advanced',
    tagline: "You're ready for advanced topics and edge cases.",
  },
};

export function AssessmentMCQ({
  category,
  language,
  dialect,
  categoryName,
  categoryHex,
  onComplete,
  onBack,
}: AssessmentMCQProps) {
  const [phase, setPhase] = useState<'loading' | 'taking' | 'submitting' | 'done' | 'error'>('loading');
  const [setId, setSetId] = useState<string>('');
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPhase('loading');
      setErrorMsg('');
      try {
        const data = await learnService.getAssessmentMCQ(category, language);
        if (cancelled) return;
        setSetId(data.setId);
        setQuestions(data.questions);
        setCurrentIndex(0);
        setAnswers({});
        setPhase('taking');
      } catch (err) {
        if (cancelled) return;
        log.error('Failed to load assessment', err);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not prepare your assessment. Please try again.',
        );
        setPhase('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [category, language]);

  const handleSelect = (questionId: string, option: string) => {
    if (phase !== 'taking') return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const handleSubmit = async () => {
    setPhase('submitting');
    try {
      const res = await learnService.submitAssessmentMCQ({
        setId,
        category,
        dialect,
        answers,
      }, { suppressErrorToast: true });
      setResult(res);
      setPhase('done');
    } catch (err) {
      log.error('Failed to submit assessment', err);
      setErrorMsg(getApiErrorMessage(err).message);
      setPhase('taking');
    }
  };

  // ───── Loading state ─────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="absolute top-6 left-6 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Cancel
        </Button>
        <div className="text-center max-w-md px-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="mx-auto mb-5 w-12 h-12 rounded-full flex items-center justify-center"
            style={{ background: `${categoryHex}15` }}
          >
            <Sparkles className="h-6 w-6" style={{ color: categoryHex }} />
          </motion.div>
          <h2 className="text-lg font-semibold mb-1">Preparing your assessment…</h2>
          <p className="text-sm text-muted-foreground">
            We're tailoring 6 questions for {categoryName}. This usually takes a few seconds the first time.
          </p>
        </div>
      </div>
    );
  }

  // ───── Error state ─────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="absolute top-6 left-6 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="text-center max-w-md px-6">
          <p className="text-sm text-destructive mb-4">{errorMsg}</p>
          <Button onClick={onBack} variant="outline" size="sm">
            Go back
          </Button>
        </div>
      </div>
    );
  }

  // ───── Done state: result + next step CTAs ─────────────────────
  if (phase === 'done' && result) {
    const copy = LEVEL_COPY[result.level];
    const correctCount = result.results.filter((r) => r.correct).length;
    return (
      <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center py-12 px-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="absolute top-6 left-6 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          All Categories
        </Button>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, type: 'spring' }}
          className="w-full max-w-2xl text-center"
        >
          <div
            className="mx-auto mb-5 w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: `${categoryHex}18` }}
          >
            <Trophy className="h-8 w-8" style={{ color: categoryHex }} />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
            Your level: <span style={{ color: categoryHex }}>{copy.badge}</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mb-6 max-w-md mx-auto">
            {copy.tagline}
          </p>

          <div className="inline-flex items-center gap-3 mb-8">
            <Badge variant="outline" className="text-xs">
              Score {result.score}%
            </Badge>
            <span className="text-xs text-muted-foreground">
              {correctCount}/{result.results.length} correct
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
            <Button
              size="lg"
              onClick={() => onComplete(result.level)}
              className="px-6"
            >
              Start learning at {copy.badge} level
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onBack}
            >
              Choose another category
            </Button>
          </div>

          <div className="space-y-3 text-left">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">
              Review your answers
            </h3>
            {result.results.map((r, i) => (
              <motion.div
                key={r.questionId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className={`rounded-lg p-3 border text-sm ${
                  r.correct
                    ? 'bg-green-500/5 border-green-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-start gap-2">
                  {r.correct ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-xs text-muted-foreground mb-0.5">
                      Q{i + 1} · {r.difficulty}
                      {!r.correct && (
                        <span> · Correct answer: <span className="text-foreground">{r.correctAnswer}</span></span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">{r.explanation}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  // ───── Taking state ────────────────────────────────────────────
  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;
  const isLastQuestion = currentIndex === questions.length - 1;
  const allAnswered = questions.every((q) => answers[q.id]);
  const submitting = phase === 'submitting';

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center py-12 px-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="absolute top-6 left-6 text-muted-foreground hover:text-foreground"
        disabled={submitting}
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Cancel
      </Button>

      <div className="w-full max-w-2xl">
        {/* Heading */}
        <div className="text-center mb-6">
          <p
            className="text-xs uppercase tracking-wider font-semibold mb-1.5"
            style={{ color: categoryHex }}
          >
            {categoryName} assessment
          </p>
          <h1 className="text-xl sm:text-2xl font-semibold">
            Question {currentIndex + 1} of {questions.length}
          </h1>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-muted rounded-full overflow-hidden mb-6">
          <motion.div
            className="h-1 rounded-full"
            style={{ background: categoryHex }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="rounded-xl border bg-card overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-5 sm:p-6 space-y-5"
            >
              {/* Difficulty badge */}
              <div className="flex justify-end">
                <Badge variant="outline" className="text-[10px] capitalize">
                  {currentQuestion.difficulty}
                </Badge>
              </div>

              {/* Question stem */}
              <p className="text-base sm:text-lg font-medium leading-relaxed">
                {currentQuestion.question}
              </p>

              {/* Options */}
              <div className="space-y-2">
                {currentQuestion.options.map((option, idx) => {
                  const selected = answers[currentQuestion.id] === option;
                  return (
                    <motion.button
                      key={option}
                      whileHover={!submitting ? { scale: 1.01 } : undefined}
                      whileTap={!submitting ? { scale: 0.99 } : undefined}
                      onClick={() => handleSelect(currentQuestion.id, option)}
                      disabled={submitting}
                      className={`w-full text-left rounded-lg border px-3 py-3 text-sm transition-all flex items-start gap-3 disabled:opacity-60 ${
                        selected
                          ? 'border-primary bg-primary/10 text-primary font-medium'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    >
                      <span
                        className={`flex-none w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-muted-foreground/30'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="flex-1 leading-relaxed">{option}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handlePrev}
                  disabled={currentIndex === 0 || submitting}
                  className="text-muted-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                  Previous
                </Button>

                <div className="flex gap-1.5">
                  {questions.map((q, i) => (
                    <button
                      key={q.id}
                      onClick={() => !submitting && setCurrentIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === currentIndex
                          ? 'bg-primary w-4'
                          : answers[q.id]
                            ? 'bg-primary/40 w-2'
                            : 'bg-muted-foreground/30 w-2'
                      }`}
                    />
                  ))}
                </div>

                {!isLastQuestion ? (
                  <Button
                    size="sm"
                    onClick={handleNext}
                    disabled={!answers[currentQuestion.id] || submitting}
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleSubmit}
                    disabled={!allAnswered || submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                        Scoring…
                      </>
                    ) : (
                      'Submit assessment'
                    )}
                  </Button>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs text-destructive text-center">{errorMsg}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-[11px] text-muted-foreground/60 text-center mt-4">
          No mic, no chat — just multiple choice. About 2 minutes.
        </p>
      </div>
    </div>
  );
}
