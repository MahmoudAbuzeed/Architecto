import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ChevronRight, Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CountUp } from '@/components/animations/CountUp';
import { GradientText } from '@/components/animations/GradientText';
import type { QuizWithQuestions, QuizSubmitResult } from '@/types';
import { learnService } from '@/services/learn.service';

interface QuizCardProps {
  quiz: QuizWithQuestions;
  onComplete?: (result: QuizSubmitResult, xpAwarded: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function QuizCard({ quiz, onComplete }: QuizCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // If already attempted
  if (quiz.userAttempt && !submitted) {
    return (
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-3 mb-3">
          <Award className="h-5 w-5 text-yellow-500" />
          <div>
            <p className="font-semibold text-sm">Quiz already completed!</p>
            <p className="text-xs text-muted-foreground">Score: {quiz.userAttempt.score}/{quiz.userAttempt.total}</p>
          </div>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${(quiz.userAttempt.score / quiz.userAttempt.total) * 100}%` }}
          />
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIndex];
  const isLastQuestion = currentIndex === quiz.questions.length - 1;
  const allAnswered = quiz.questions.every((q) => answers[q.id]);

  const handleSelect = (option: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option }));
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await learnService.submitQuiz(quiz.id, answers);
      setResult(res);
      setSubmitted(true);
      onComplete?.(res, res.xpAwarded);
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted && result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl border bg-card p-5 space-y-4"
      >
        <div className="text-center">
          <div className="text-4xl mb-2">{pct === 100 ? '🎉' : pct >= 70 ? '👍' : '📚'}</div>
          <h3 className="font-bold text-lg"><GradientText>Quiz Complete!</GradientText></h3>
          <p className="text-2xl font-bold text-primary mt-1">
            <CountUp value={result.score} />/{result.total}
          </p>
          {result.xpAwarded > 0 && (
            <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 mt-2">
              +<CountUp value={result.xpAwarded} /> XP earned!
            </Badge>
          )}
        </div>

        <div className="space-y-3">
          {result.results.map((r, i) => (
            <div key={r.questionId} className={`rounded-lg p-3 border text-sm ${r.correct ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
              <div className="flex items-start gap-2">
                {r.correct ? <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />}
                <div>
                  <p className="font-medium text-xs text-muted-foreground mb-0.5">Q{i + 1}: {r.correct ? 'Correct!' : `Correct: ${r.correctAnswer}`}</p>
                  <p className="text-xs text-muted-foreground">{r.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-semibold">Knowledge Check</span>
        </div>
        <span className="text-xs text-muted-foreground">{currentIndex + 1} / {quiz.questions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-muted">
        <motion.div
          className="h-1 bg-primary"
          animate={{ width: `${((currentIndex + 1) / quiz.questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-4 space-y-4"
        >
          {/* Code snippet */}
          {currentQuestion.codeSnippet && (
            <pre className="bg-muted rounded-lg p-3 text-xs overflow-x-auto font-mono">
              {currentQuestion.codeSnippet}
            </pre>
          )}

          {/* Question */}
          <p className="text-sm font-medium leading-relaxed">{currentQuestion.question}</p>

          {/* Options */}
          <div className="space-y-2">
            {currentQuestion.options.map((option, idx) => {
              const selected = answers[currentQuestion.id] === option;
              return (
                <motion.button
                  key={option}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleSelect(option)}
                  className={`w-full text-left rounded-lg border px-3 py-2.5 text-sm transition-all flex items-center gap-3 ${
                    selected
                      ? 'border-primary bg-primary/10 text-primary font-medium'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <span className={`flex-none w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30'}`}>
                    {OPTION_LETTERS[idx]}
                  </span>
                  {option}
                </motion.button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-1.5">
              {quiz.questions.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentIndex ? 'bg-primary w-4' : answers[q.id] ? 'bg-primary/40' : 'bg-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {!isLastQuestion && (
                <Button size="sm" variant="outline" onClick={handleNext} disabled={!answers[currentQuestion.id]}>
                  Next <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              )}
              {isLastQuestion && (
                <Button size="sm" onClick={handleSubmit} disabled={!allAnswered || submitting}>
                  {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Submit Quiz'}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
