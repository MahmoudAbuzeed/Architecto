import { motion } from 'framer-motion';
import { RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DueReview {
  topicSlug: string;
  masteryLevel: string;
  nextReviewAt: string | null;
  daysDue: number;
}

interface ReviewCalendarProps {
  dueReviews: DueReview[];
  masteryBreakdown: { learned: number; reviewed: number; mastered: number };
  onStartReview: (topicSlug: string) => void;
}

const MASTERY_ICONS = { LEARNED: '🥉', REVIEWED: '🥈', MASTERED: '🥇' };

export function ReviewCalendar({ dueReviews, masteryBreakdown, onStartReview }: ReviewCalendarProps) {
  const total = masteryBreakdown.learned + masteryBreakdown.reviewed + masteryBreakdown.mastered;

  return (
    <div className="space-y-4">
      {/* Mastery Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl mb-1">🥉</div>
          <p className="text-xl font-bold">{masteryBreakdown.learned}</p>
          <p className="text-xs text-muted-foreground">Learned</p>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl mb-1">🥈</div>
          <p className="text-xl font-bold">{masteryBreakdown.reviewed}</p>
          <p className="text-xs text-muted-foreground">Reviewed</p>
        </div>
        <div className="rounded-lg border p-3 text-center">
          <div className="text-2xl mb-1">🥇</div>
          <p className="text-xl font-bold">{masteryBreakdown.mastered}</p>
          <p className="text-xs text-muted-foreground">Mastered</p>
        </div>
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="flex h-2 rounded-full overflow-hidden gap-px">
          {masteryBreakdown.learned > 0 && (
            <div className="bg-blue-500" style={{ width: `${(masteryBreakdown.learned / total) * 100}%` }} />
          )}
          {masteryBreakdown.reviewed > 0 && (
            <div className="bg-purple-500" style={{ width: `${(masteryBreakdown.reviewed / total) * 100}%` }} />
          )}
          {masteryBreakdown.mastered > 0 && (
            <div className="bg-yellow-500" style={{ width: `${(masteryBreakdown.mastered / total) * 100}%` }} />
          )}
        </div>
      )}

      {/* Due Reviews */}
      {dueReviews.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500" />
              Due for Review ({dueReviews.length})
            </p>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {dueReviews.map((review) => (
              <motion.div
                key={review.topicSlug}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between rounded-lg border p-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{MASTERY_ICONS[review.masteryLevel as keyof typeof MASTERY_ICONS] ?? '📚'}</span>
                  <div>
                    <p className="text-sm font-medium">{review.topicSlug.replace(/-/g, ' ')}</p>
                    <p className="text-xs text-orange-500">
                      {review.daysDue > 0 ? `${review.daysDue} day${review.daysDue > 1 ? 's' : ''} overdue` : 'Due today'}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => onStartReview(review.topicSlug)} className="gap-1 text-xs h-7">
                  <RefreshCw className="h-3 w-3" /> Review
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
          <p className="text-sm font-medium">All caught up!</p>
          <p className="text-xs">No reviews due right now.</p>
        </div>
      )}
    </div>
  );
}

interface ReviewModalProps {
  topicSlug: string;
  onRate: (quality: number) => void;
  onClose: () => void;
  loading?: boolean;
}

export function ReviewModal({ topicSlug, onRate, onClose, loading }: ReviewModalProps) {
  const ratings = [
    { quality: 1, label: 'Complete blank', emoji: '😰', color: 'text-red-500' },
    { quality: 2, label: 'Wrong but familiar', emoji: '😕', color: 'text-orange-500' },
    { quality: 3, label: 'Needed hints', emoji: '🤔', color: 'text-yellow-500' },
    { quality: 4, label: 'Recalled with effort', emoji: '😊', color: 'text-blue-500' },
    { quality: 5, label: 'Perfect recall', emoji: '🎯', color: 'text-green-500' },
  ];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-bold text-lg mb-1">How well did you recall</p>
        <p className="text-primary font-semibold">{topicSlug.replace(/-/g, ' ')}?</p>
        <p className="text-xs text-muted-foreground mt-1">Your answer schedules the next review</p>
      </div>

      <div className="space-y-2">
        {ratings.map((r) => (
          <Button
            key={r.quality}
            variant="outline"
            className="w-full justify-start gap-3"
            onClick={() => onRate(r.quality)}
            disabled={loading}
          >
            <span className="text-xl">{r.emoji}</span>
            <span className={`text-sm ${r.color}`}>{r.label}</span>
          </Button>
        ))}
      </div>

      <Button variant="ghost" size="sm" className="w-full" onClick={onClose}>
        Cancel
      </Button>
    </div>
  );
}
