import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { learnService } from '@/services/learn.service';
import { cn } from '@/lib/utils';

const STORAGE_KEY_SESSION = 'learn-feedback-shown';
const STORAGE_KEY_LAST = 'learn-feedback-last';
const COOLDOWN_DAYS = 7;
const MIN_TOPICS = 3;

interface LearnFeedbackPromptProps {
  category: string;
  topicsCompleted: number;
  streak?: number;
  level?: string;
  trigger: 'topic_completion' | 'certificate' | 'streak_milestone';
  onDismiss: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export function shouldShowFeedbackPrompt(topicsCompleted: number): boolean {
  if (topicsCompleted < MIN_TOPICS) return false;
  if (sessionStorage.getItem(STORAGE_KEY_SESSION)) return false;

  const lastShown = localStorage.getItem(STORAGE_KEY_LAST);
  if (lastShown) {
    const daysSince = (Date.now() - Number(lastShown)) / (1000 * 60 * 60 * 24);
    if (daysSince < COOLDOWN_DAYS) return false;
  }

  return true;
}

export function LearnFeedbackPrompt({
  category,
  topicsCompleted,
  streak,
  level,
  trigger,
  onDismiss,
}: LearnFeedbackPromptProps) {
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [message, setMessage] = useState('');
  const [showTextarea, setShowTextarea] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const markShown = () => {
    sessionStorage.setItem(STORAGE_KEY_SESSION, '1');
    localStorage.setItem(STORAGE_KEY_LAST, String(Date.now()));
  };

  const handleDismiss = () => {
    markShown();
    onDismiss();
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await learnService.submitLearnFeedback({
        category,
        rating,
        message: message.trim() || undefined,
        trigger,
        context: { topicsCompleted, streak, level },
      });
      markShown();
      setSubmitted(true);
      setTimeout(onDismiss, 2000);
    } catch {
      // Silently fail — don't bother user
      markShown();
      onDismiss();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="border-t border-border/30"
      >
        <div className="px-5 py-4">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="font-medium">Thanks for your feedback!</span>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">
                  How's your learning experience so far?
                </p>
                <button
                  onClick={handleDismiss}
                  className="text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                  aria-label="Dismiss"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Star rating */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setRating(i);
                      if (!showTextarea) setShowTextarea(true);
                    }}
                    onMouseEnter={() => setHoveredStar(i)}
                    onMouseLeave={() => setHoveredStar(0)}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        'h-5 w-5 transition-colors',
                        i <= (hoveredStar || rating)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-muted-foreground/30',
                      )}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="text-[11px] text-muted-foreground ml-2">
                    {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Great' : 'Excellent'}
                  </span>
                )}
              </div>

              {/* Optional textarea */}
              {showTextarea && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2"
                >
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any thoughts to share? (optional)"
                    rows={2}
                    maxLength={2000}
                    className="text-sm resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      onClick={handleDismiss}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Skip
                    </button>
                    <Button
                      size="sm"
                      className="h-7 gap-1.5 text-xs"
                      onClick={handleSubmit}
                      disabled={rating === 0 || submitting}
                    >
                      {submitting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Send className="h-3 w-3" />
                      )}
                      Send
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
