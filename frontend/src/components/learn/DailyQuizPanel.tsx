import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Send, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { learnService } from '@/services/learn.service';
import type { CategoryDailyChallenge } from '@/types';

interface DailyQuizPanelProps {
  daily: CategoryDailyChallenge;
  onCompleted: () => void;
}

export function DailyQuizPanel({ daily, onCompleted }: DailyQuizPanelProps) {
  const quiz = daily.quizContent;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<{
    score: number;
    total: number;
    xpAwarded: number;
    results: Array<{
      questionId: string;
      question: string;
      userAnswer: string;
      correctAnswer?: string;
      isCorrect: boolean;
      explanation?: string;
    }>;
  } | null>(null);

  if (!quiz) return null;

  const handleSelect = (questionId: string, value: string) => {
    if (results) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await learnService.submitDailyQuiz(daily.id, answers);
      setResults(res);
      onCompleted();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const allAnswered = quiz.questions.every(
    (q) => q.type === 'SCENARIO' ? (answers[q.id]?.trim().length ?? 0) > 0 : !!answers[q.id],
  );

  return (
    <div className="space-y-6">
      {/* Scenario */}
      {quiz.scenario && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border bg-amber-500/5 border-amber-500/20 p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h3 className="font-semibold text-sm">Scenario</h3>
          </div>
          <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
            {quiz.scenario}
          </p>
        </motion.div>
      )}

      {/* Questions */}
      {quiz.questions.map((q, qi) => {
        const result = results?.results.find((r) => r.questionId === q.id);

        return (
          <motion.div
            key={q.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: qi * 0.05 }}
            className={`rounded-xl border p-5 ${
              result
                ? result.isCorrect
                  ? 'border-green-500/30 bg-green-500/5'
                  : 'border-red-500/30 bg-red-500/5'
                : 'bg-card'
            }`}
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full shrink-0">
                Q{qi + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium">{q.question}</p>
                {q.type !== 'SCENARIO' && (
                  <Badge variant="outline" className="text-[10px] mt-1">
                    {q.type === 'TRUE_FALSE' ? 'True/False' : 'Multiple Choice'}
                  </Badge>
                )}
                {q.type === 'SCENARIO' && (
                  <Badge variant="outline" className="text-[10px] mt-1 text-amber-500 bg-amber-500/10 border-amber-500/20">
                    Reflection
                  </Badge>
                )}
              </div>
            </div>

            {/* MCQ / TRUE_FALSE options */}
            {q.type !== 'SCENARIO' && q.options && (
              <div className="space-y-2 ml-8">
                {q.options.map((option) => {
                  const isSelected = answers[q.id] === option;
                  const isCorrectAnswer = result && result.correctAnswer === option;
                  const isWrongSelection = result && isSelected && !result.isCorrect;

                  return (
                    <button
                      key={option}
                      onClick={() => handleSelect(q.id, option)}
                      disabled={!!results}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${
                        result
                          ? isCorrectAnswer
                            ? 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400'
                            : isWrongSelection
                              ? 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                              : 'border-transparent bg-muted/30 text-muted-foreground'
                          : isSelected
                            ? 'border-primary bg-primary/10'
                            : 'border-transparent bg-muted/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {result && isCorrectAnswer && <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />}
                        {result && isWrongSelection && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
                        <span>{option}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* SCENARIO text area */}
            {q.type === 'SCENARIO' && (
              <div className="ml-8">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={answers[q.id] ?? ''}
                  onChange={(e) => handleSelect(q.id, e.target.value)}
                  disabled={!!results}
                  className="min-h-[80px] text-sm"
                />
              </div>
            )}

            {/* Explanation after submit */}
            {result?.explanation && (
              <div className="ml-8 mt-3 p-3 rounded-lg bg-muted/30 border">
                <p className="text-xs font-semibold text-muted-foreground mb-1">Explanation</p>
                <p className="text-sm text-muted-foreground">{result.explanation}</p>
              </div>
            )}
          </motion.div>
        );
      })}

      {/* Submit / Results */}
      {!results ? (
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="gap-2"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Answers'}
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border p-5 text-center"
        >
          <div className="text-3xl font-bold mb-1">
            {results.score}/{results.total}
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            {results.score === results.total
              ? 'Perfect score!'
              : results.score >= results.total * 0.7
                ? 'Great job!'
                : 'Keep practicing!'}
          </p>
          {results.xpAwarded > 0 && (
            <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">
              +{results.xpAwarded} XP
            </Badge>
          )}
        </motion.div>
      )}
    </div>
  );
}
