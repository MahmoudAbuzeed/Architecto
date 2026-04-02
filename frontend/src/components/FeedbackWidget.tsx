import { useState, useCallback, useRef, useEffect } from 'react';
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

const STORAGE_KEY = 'feedback-btn-pos';
const BTN_SIZE = 48; // h-12 = 48px
const MARGIN = 12;

function clampPosition(x: number, y: number) {
  const maxX = window.innerWidth - BTN_SIZE - MARGIN;
  const maxY = window.innerHeight - BTN_SIZE - MARGIN;
  return {
    x: Math.max(MARGIN, Math.min(x, maxX)),
    y: Math.max(MARGIN, Math.min(y, maxY)),
  };
}

function loadPosition(): { x: number; y: number } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const { x, y } = JSON.parse(stored);
      return clampPosition(x, y);
    }
  } catch { /* empty */ }
  return { x: window.innerWidth - BTN_SIZE - 24, y: window.innerHeight - BTN_SIZE - 24 };
}

function savePosition(x: number, y: number) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ x, y }));
}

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

  // Draggable state — use ref for position during drag to avoid React re-renders
  const [pos, setPos] = useState(loadPosition);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; btnX: number; btnY: number; moved: boolean } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Re-clamp on window resize
  useEffect(() => {
    const onResize = () => setPos((p) => clampPosition(p.x, p.y));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, btnX: pos.x, btnY: pos.y, moved: false };
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current || !btnRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
    const clamped = clampPosition(dragRef.current.btnX + dx, dragRef.current.btnY + dy);
    // Write directly to DOM — bypasses React renders for smooth 60fps drag
    btnRef.current.style.transform = `translate3d(${clamped.x}px, ${clamped.y}px, 0) scale(1.1)`;
  }, []);

  const reset = useCallback(() => {
    setType('');
    setMessage('');
    setError('');
    setSubmitted(false);
  }, []);

  const handleOpen = useCallback(() => {
    reset();
    setOpen(true);
  }, [reset]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const wasDrag = dragRef.current.moved;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const final = clampPosition(dragRef.current.btnX + dx, dragRef.current.btnY + dy);
    dragRef.current = null;
    // Commit final position to React state
    setPos(final);
    savePosition(final.x, final.y);
    setDragging(false);
    // Reset inline transform so React-controlled style takes over
    if (btnRef.current) {
      btnRef.current.style.transform = '';
    }
    if (!wasDrag) handleOpen();
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }, [handleOpen]);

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

  // Periodic gentle pulse animation (like central node in learning mode)
  const [pulsing, setPulsing] = useState(false);
  useEffect(() => {
    const initialTimeout = setTimeout(() => {
      setPulsing(true);
      setTimeout(() => setPulsing(false), 2000);
    }, 15000);

    const interval = setInterval(() => {
      if (!open && !dragging) {
        setPulsing(true);
        setTimeout(() => setPulsing(false), 2000);
      }
    }, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [open, dragging]);

  // Only show for authenticated users
  if (!user) return null;

  return (
    <>
      {/* Pulse keyframes — smooth scale + ring pulse like central node */}
      <style>{`
        @keyframes feedback-pulse {
          0% { transform: translate3d(var(--fb-x), var(--fb-y), 0) scale(1); }
          50% { transform: translate3d(var(--fb-x), var(--fb-y), 0) scale(1.18); }
          100% { transform: translate3d(var(--fb-x), var(--fb-y), 0) scale(1); }
        }
        @keyframes feedback-ring {
          0% { transform: translate3d(var(--fb-x), var(--fb-y), 0) scale(1); opacity: 0.5; }
          100% { transform: translate3d(var(--fb-x), var(--fb-y), 0) scale(2.2); opacity: 0; }
        }
      `}</style>

      {/* Expanding ring behind the button — visible only during pulse */}
      {pulsing && !dragging && (
        <div
          className="fixed top-0 left-0 h-12 w-12 rounded-full bg-primary pointer-events-none will-change-transform"
          style={{
            animation: 'feedback-ring 1s ease-out infinite',
            '--fb-x': `${pos.x}px`,
            '--fb-y': `${pos.y}px`,
          } as React.CSSProperties}
        />
      )}

      {/* Floating draggable button — positioned via transform for GPU compositing */}
      <button
        ref={btnRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className={`fixed top-0 left-0 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg bg-primary text-primary-foreground will-change-transform ${
          dragging ? 'shadow-2xl cursor-grabbing' : 'hover:shadow-xl cursor-grab'
        }`}
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          touchAction: 'none',
          animation: pulsing && !dragging ? 'feedback-pulse 1s ease-in-out infinite' : 'none',
          '--fb-x': `${pos.x}px`,
          '--fb-y': `${pos.y}px`,
        } as React.CSSProperties}
        title="Send feedback — drag to reposition"
      >
        <MessageSquarePlus className="h-5 w-5 pointer-events-none" />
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
