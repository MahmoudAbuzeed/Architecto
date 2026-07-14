import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Zap, CheckCircle2, ArrowRight, Trophy, BookOpen, Download, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { CertificateCard } from './CertificateCard';
import { LearnFeedbackPrompt, shouldShowFeedbackPrompt } from './LearnFeedbackPrompt';
import { CountUp } from '@/components/animations/CountUp';
import { GradientText } from '@/components/animations/GradientText';
import { StarBorder } from '@/components/animations/StarBorder';
import { useAuthStore } from '@/store/auth.store';
import { learnService } from '@/services/learn.service';

export interface TopicCompletionData {
  topicComplete: true;
  xpEarned: number;
  performanceRating?: number;   // 1-5
  strengths?: string[];
  improvements?: string[];
  exerciseResults?: { correct: number; total: number };
  nextRecommendedTopic?: string;
  keyTakeaways?: string[];
  feedback?: string;
  isDeepDive?: boolean;
}

interface TopicSummaryCardProps {
  data: TopicCompletionData;
  topicTitle?: string;
  topicSlug?: string;
  topicCategory?: string;
  onStartNext?: (slug: string) => void;
  onReview?: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export function parseTopicCompletionData(content: string): TopicCompletionData | null {
  const match = content.match(/```json\s*(\{[\s\S]*?"topicComplete"\s*:\s*true[\s\S]*?\})\s*```/);
  if (!match) return null;
  try {
    const data = JSON.parse(match[1]) as TopicCompletionData;
    return data.topicComplete ? data : null;
  } catch {
    return null;
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <motion.span
          key={i}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: i * 0.08, type: 'spring', stiffness: 400, damping: 12 }}
        >
          <Star
            className={cn(
              'h-4 w-4',
              i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30',
            )}
          />
        </motion.span>
      ))}
    </div>
  );
}

function AnimatedXP({ xp }: { xp: number }) {
  return (
    <motion.div
      className="flex items-center gap-1.5 text-2xl font-bold text-primary"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.3 }}
    >
      <Zap className="h-6 w-6 text-yellow-500" />
      <span>+<CountUp value={xp} /> XP</span>
    </motion.div>
  );
}

export function TopicSummaryCard({ data, topicTitle, topicSlug, topicCategory, onStartNext, onReview }: TopicSummaryCardProps) {
  const [showTakeaways, setShowTakeaways] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackContext, setFeedbackContext] = useState<{ topicsCompleted: number; streak: number; level: string }>({ topicsCompleted: 0, streak: 0, level: '' });
  const user = useAuthStore((s) => s.user);
  // Clamp the AI-supplied rating to an integer 1–5 — it can arrive fractional
  // or out of range, which would otherwise flow into the certificate card.
  const rawRating = data.performanceRating ?? (data.xpEarned >= 90 ? 5 : data.xpEarned >= 75 ? 4 : data.xpEarned >= 60 ? 3 : 2);
  const rating = Math.min(5, Math.max(1, Math.round(rawRating)));

  // Check if we should show the feedback prompt
  useEffect(() => {
    if (!topicCategory) return;
    learnService.getProfile(topicCategory).then((progress) => {
      const completed = progress.stats?.topicsCompleted ?? progress.profile?.completedTopics?.length ?? 0;
      if (shouldShowFeedbackPrompt(completed)) {
        learnService.canShowFeedback().then(({ canShow }) => {
          if (canShow) {
            setFeedbackContext({ topicsCompleted: completed, streak: 0, level: progress.profile?.level ?? '' });
            setShowFeedback(true);
          }
        }).catch(() => {});
      }
    }).catch(() => {});
  }, [topicCategory]);

  const ratingLabel = rating >= 5 ? 'Outstanding!' : rating >= 4 ? 'Great job!' : rating >= 3 ? 'Good effort!' : 'Keep going!';
  const ratingEmoji = rating >= 5 ? '🏆' : rating >= 4 ? '🎉' : rating >= 3 ? '👍' : '💪';

  return (
    <motion.div
      className="my-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/8 via-background to-violet-500/8 overflow-hidden shadow-lg"
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-border/30">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                <CheckCircle2 className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                Topic Complete!
              </span>
            </div>
            <h3 className="text-base font-bold leading-tight">
              <GradientText>{topicTitle ?? 'Session Complete'}</GradientText> {ratingEmoji}
            </h3>
            <StarRating rating={rating} />
            <p className="text-xs text-muted-foreground mt-1">{ratingLabel}</p>
          </div>
          <AnimatedXP xp={data.xpEarned} />
        </div>
      </div>

      {/* Stats row */}
      {data.exerciseResults && data.exerciseResults.total > 0 && (
        <div className="px-5 py-3 border-b border-border/30 flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-yellow-500" />
            <span className="text-xs font-medium">
              {data.exerciseResults.correct}/{data.exerciseResults.total} exercises
            </span>
          </div>
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
              initial={{ width: 0 }}
              animate={{ width: `${(data.exerciseResults.correct / data.exerciseResults.total) * 100}%` }}
              transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {Math.round((data.exerciseResults.correct / data.exerciseResults.total) * 100)}%
          </span>
        </div>
      )}

      {/* Feedback */}
      {data.feedback && (
        <div className="px-5 py-3 border-b border-border/30">
          <p className="text-sm text-muted-foreground leading-relaxed">{data.feedback}</p>
        </div>
      )}

      {/* Strengths and Improvements */}
      {((data.strengths && data.strengths.length > 0) || (data.improvements && data.improvements.length > 0)) && (
        <div className="px-5 py-3 border-b border-border/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.strengths && data.strengths.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Nailed it
              </p>
              <ul className="space-y-1">
                {data.strengths.map((s, i) => (
                  <li key={i} className="text-xs text-foreground/80 flex items-start gap-1.5">
                    <span className="text-emerald-500 shrink-0 mt-px">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.improvements && data.improvements.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1.5 flex items-center gap-1">
                <BookOpen className="h-3 w-3" /> Review these
              </p>
              <ul className="space-y-1">
                {data.improvements.map((s, i) => (
                  <li key={i} className="text-xs text-foreground/80 flex items-start gap-1.5">
                    <span className="text-amber-500 shrink-0 mt-px">→</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Key Takeaways (collapsible) */}
      {data.keyTakeaways && data.keyTakeaways.length > 0 && (
        <div className="px-5 py-3 border-b border-border/30">
          <button
            onClick={() => setShowTakeaways(!showTakeaways)}
            className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80"
          >
            <span>📝 Key Takeaways ({data.keyTakeaways.length})</span>
            <span className={cn('transition-transform text-[10px]', showTakeaways && 'rotate-180')}>▼</span>
          </button>
          {showTakeaways && (
            <motion.ul
              className="mt-2 space-y-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {data.keyTakeaways.map((t, i) => (
                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <span className="text-primary/60 shrink-0">•</span>
                  <span>{t}</span>
                </li>
              ))}
            </motion.ul>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="px-5 py-3 flex flex-wrap items-center gap-2">
        {data.nextRecommendedTopic && onStartNext && (
          <StarBorder rounded="rounded-md">
            <Button
              size="sm"
              className="gap-1.5 bg-primary h-8"
              onClick={() => onStartNext(data.nextRecommendedTopic!)}
            >
              <ArrowRight className="h-3.5 w-3.5" />
              Next Topic
            </Button>
          </StarBorder>
        )}
        {onReview && (
          <Button size="sm" variant="outline" className="gap-1.5 h-8" onClick={onReview}>
            <BookOpen className="h-3.5 w-3.5" />
            Review Later
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          className="gap-1.5 h-8 text-muted-foreground"
          onClick={() => {
            const text = [
              `# ${topicTitle ?? 'Topic'} — Study Notes`,
              data.feedback ? `\n## Summary\n${data.feedback}` : '',
              data.keyTakeaways?.length ? `\n## Key Takeaways\n${data.keyTakeaways.map((t) => `- ${t}`).join('\n')}` : '',
              data.strengths?.length ? `\n## Strengths\n${data.strengths.map((s) => `- ✓ ${s}`).join('\n')}` : '',
              data.improvements?.length ? `\n## To Review\n${data.improvements.map((s) => `- → ${s}`).join('\n')}` : '',
            ].filter(Boolean).join('');
            const blob = new Blob([text], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${(topicTitle ?? 'topic').replace(/\s+/g, '-').toLowerCase()}-notes.md`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <Download className="h-3.5 w-3.5" />
          Save Notes
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="gap-1.5 h-8 text-yellow-600 dark:text-yellow-500 hover:text-yellow-700"
          onClick={() => setShowCertificate(true)}
        >
          <Award className="h-3.5 w-3.5" />
          Certificate
        </Button>
      </div>

      {/* Learn Feedback Prompt */}
      {showFeedback && topicCategory && (
        <LearnFeedbackPrompt
          category={topicCategory}
          topicsCompleted={feedbackContext.topicsCompleted}
          streak={feedbackContext.streak}
          level={feedbackContext.level}
          trigger="topic_completion"
          onDismiss={() => setShowFeedback(false)}
        />
      )}

      {/* Certificate Dialog */}
      <Dialog open={showCertificate} onOpenChange={setShowCertificate}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Your Certificate
            </DialogTitle>
          </DialogHeader>
          <CertificateCard
            data={{
              userName: user?.name ?? user?.email?.split('@')[0] ?? 'Learner',
              topicTitle: topicTitle ?? 'Topic Completion',
              topicSlug: topicSlug ?? topicTitle?.replace(/\s+/g, '-').toLowerCase() ?? 'unknown',
              category: topicCategory ?? 'SYSTEM_DESIGN',
              completedAt: new Date().toISOString(),
              xpEarned: data.xpEarned,
              performanceRating: rating,
            }}
          />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
