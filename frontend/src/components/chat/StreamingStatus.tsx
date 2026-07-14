import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Workflow, Sparkles, HelpCircle, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';
import { GradientText } from '@/components/animations/GradientText';
import { GradientMesh } from '@/components/animations/GradientMesh';
import {
  VISUALIZATION_QUIPS,
  DIAGRAM_QUIPS,
  QUESTIONS_QUIPS,
  THINKING_QUIPS,
} from '@/lib/quips';

export type StreamingVariant = 'visualization' | 'diagram' | 'questions' | 'thinking';

const CONFIG: Record<
  StreamingVariant,
  { label: string; Icon: React.ElementType; quips: string[] }
> = {
  visualization: { label: 'Building your visualization', Icon: Workflow, quips: VISUALIZATION_QUIPS },
  diagram: { label: 'Drawing the diagram', Icon: Sparkles, quips: DIAGRAM_QUIPS },
  questions: { label: 'Preparing your questions', Icon: HelpCircle, quips: QUESTIONS_QUIPS },
  thinking: { label: 'Thinking', Icon: Brain, quips: THINKING_QUIPS },
};

/**
 * Cross-fades through a pool of one-liners. Starts on a random line for variety
 * and shows a single static line under reduced motion (no interval, no slide).
 */
function Rotator({ lines, className }: { lines: string[]; className?: string }) {
  const { reduced } = useJuice();
  const [i, setI] = useState(() => Math.floor(Math.random() * lines.length));

  useEffect(() => {
    if (reduced || lines.length <= 1) return;
    const id = setInterval(() => setI((v) => (v + 1) % lines.length), 2400);
    return () => clearInterval(id);
  }, [reduced, lines.length]);

  if (reduced || lines.length <= 1) {
    return <span className={className}>{lines[i] ?? lines[0]}</span>;
  }

  return (
    <span className={cn('relative block overflow-hidden', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={{ y: '55%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-55%', opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="block"
        >
          {lines[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface StreamingStatusProps {
  variant: StreamingVariant;
  /** 'card' = full-width surface (viz/diagram); 'pill' = compact inline chip. */
  size?: 'card' | 'pill';
  className?: string;
}

/**
 * Playful, branded streaming-loading affordance (React Bits-style, framer-motion
 * only). Replaces the plain "Building…/Preparing…" placeholders with an animated
 * gradient label + rotating one-liner. Fully reduced-motion safe via useJuice.
 */
export function StreamingStatus({ variant, size = 'card', className }: StreamingStatusProps) {
  const { reduced } = useJuice();
  const { label, Icon, quips } = CONFIG[variant];

  if (size === 'pill') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'inline-flex items-center gap-2.5 mt-3 py-2 px-3 rounded-xl w-fit max-w-full overflow-hidden',
          'bg-gradient-to-r from-primary/5 to-violet-500/5 border border-primary/10',
          className,
        )}
      >
        {/* Static label carries the meaning for screen readers; the rotating
            quip is decorative and would otherwise spam announcements every 2.4s. */}
        <span className="sr-only">{label}…</span>
        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          {!reduced && (
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary/50 animate-ping" />
          )}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
        </span>
        <span aria-hidden="true">
          <Rotator lines={quips} className="text-sm text-foreground/80 leading-snug" />
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'relative my-3 overflow-hidden rounded-xl border border-primary/15',
        'bg-gradient-to-br from-primary/5 via-background to-violet-500/5',
        className,
      )}
    >
      <GradientMesh className="opacity-50" />
      <div className="relative p-4">
        <div className="flex items-center gap-3">
          <div className="relative h-9 w-9 shrink-0" aria-hidden="true">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            {!reduced && (
              <span
                className="absolute inset-0 rounded-xl border-2 border-primary/20 border-t-primary animate-spin"
                style={{ animationDuration: '2s' }}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            {/* GradientText label is real text → announced once; quip is decorative. */}
            <GradientText className="text-sm font-semibold">{label}</GradientText>
            <span aria-hidden="true">
              <Rotator lines={quips} className="mt-0.5 text-xs text-muted-foreground leading-snug" />
            </span>
          </div>
        </div>
        {/* Indeterminate shimmer bar (reuses the shared `shimmer` keyframe). */}
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-primary/10">
          <div
            className="h-full w-full rounded-full"
            style={
              reduced
                ? { background: 'color-mix(in oklab, var(--primary) 40%, transparent)' }
                : {
                    backgroundImage:
                      'linear-gradient(90deg, transparent 0%, var(--primary) 50%, transparent 100%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.6s linear infinite',
                  }
            }
          />
        </div>
      </div>
    </div>
  );
}
