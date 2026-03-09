import { useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { feedbackService } from '@/services/feedback.service';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  MessageSquarePlus,
  Lightbulb,
  Bug,
  MessageCircle,
  MoreHorizontal,
  Loader2,
  CheckCircle,
} from 'lucide-react';

const FEEDBACK_TYPES = [
  { value: 'feature_request', label: 'Feature Request', icon: Lightbulb, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20' },
  { value: 'bug_report', label: 'Bug Report', icon: Bug, color: 'text-red-500 bg-red-500/10 border-red-500/20 hover:bg-red-500/20' },
  { value: 'feedback', label: 'Feedback', icon: MessageCircle, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20' },
  { value: 'other', label: 'Other', icon: MoreHorizontal, color: 'text-gray-500 bg-gray-500/10 border-gray-500/20 hover:bg-gray-500/20' },
] as const;

export function FeedbackWidget() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string>('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const reset = useCallback(() => {
    setType('');
    setMessage('');
    setError('');
    setSubmitted(false);
  }, []);

  const handleOpen = () => {
    reset();
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(reset, 200);
  };

  const handleSubmit = async () => {
    if (!type || !message.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await feedbackService.submitFeedback(type, message.trim(), location.pathname);
      setSubmitted(true);
      setTimeout(handleClose, 2000);
    } catch {
      setError('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Only show for authenticated users
  if (!user) return null;

  return (
    <>
      {/* Floating button */}
      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 active:scale-95"
        title="Send feedback"
      >
        <MessageSquarePlus className="h-5 w-5" />
      </button>

      {/* Feedback dialog */}
      <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
        <DialogContent className="sm:max-w-md">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                <CheckCircle className="h-7 w-7 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold mb-1">Thanks for your feedback!</h3>
              <p className="text-sm text-muted-foreground">We'll review it and get back to you if needed.</p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Send Feedback</DialogTitle>
                <DialogDescription>
                  Help us improve Architecto. Your feedback goes directly to the team.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                {/* Type selector */}
                <div className="grid grid-cols-2 gap-2">
                  {FEEDBACK_TYPES.map((ft) => {
                    const Icon = ft.icon;
                    const isSelected = type === ft.value;
                    return (
                      <button
                        key={ft.value}
                        onClick={() => setType(ft.value)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                          isSelected
                            ? ft.color + ' border-current ring-1 ring-current/20'
                            : 'border-border text-muted-foreground hover:bg-accent'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {ft.label}
                      </button>
                    );
                  })}
                </div>

                {/* Message */}
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    type === 'feature_request'
                      ? "Describe the feature you'd like to see..."
                      : type === 'bug_report'
                        ? "What happened? What did you expect to happen?"
                        : "Share your thoughts..."
                  }
                  rows={4}
                  maxLength={2000}
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{message.length}/2000</span>
                  {location.pathname !== '/' && (
                    <span className="truncate max-w-[200px]">Page: {location.pathname}</span>
                  )}
                </div>

                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!type || !message.trim() || submitting}
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    ) : null}
                    Submit
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
