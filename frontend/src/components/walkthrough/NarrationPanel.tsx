import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Pause, MessageCircleQuestion, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WalkthroughStep } from '@/types/walkthrough';

interface NarrationPanelProps {
  step: WalkthroughStep | null;
  stepNumber: number;
  totalSteps: number;
  isSpeaking: boolean;
  isWaitingForMore: boolean;
  onAsk?: () => void;
}

export function NarrationPanel({
  step,
  stepNumber,
  totalSteps,
  isSpeaking,
  isWaitingForMore,
  onAsk,
}: NarrationPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4, ease: 'easeOut' }}
      className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xl"
    >
      {/* Decorative top accent */}
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

      <div className="flex items-center justify-between gap-2 px-5 pt-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        <span className="tabular-nums">
          {totalSteps > 0
            ? `Step ${String(stepNumber).padStart(2, '0')} / ${String(totalSteps).padStart(2, '0')}`
            : '———'}
        </span>
        <span className="flex items-center gap-1.5">
          {isSpeaking ? (
            <>
              <motion.span className="flex items-end gap-0.5">
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.7, 1, 0.5, 0.9, 0.7] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.5, 0.9, 0.6, 1, 0.5] }}
                  transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.span>
              <Volume2 className="h-3 w-3 text-primary" />
              <span className="text-primary">Speaking</span>
            </>
          ) : isWaitingForMore ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              <span>Generating</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" />
              <span>Paused</span>
            </>
          )}
        </span>
      </div>

      <div className="relative px-5 pb-3 pt-2">
        <AnimatePresence mode="wait">
          <motion.p
            key={step?.stepIndex ?? 'empty'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="line-clamp-3 font-serif text-[15px] leading-[1.6] tracking-[0.005em] text-foreground/95 md:text-[16px]"
          >
            {step?.narration || (
              <span className="text-muted-foreground">
                Preparing your walkthrough…
              </span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>

      {onAsk && step && (
        <div className="flex items-center justify-between border-t border-border/50 bg-muted/20 px-5 py-1.5">
          <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            Pause to explore
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onAsk}
            className="h-6 gap-1.5 rounded-full px-2.5 text-[11px]"
          >
            <MessageCircleQuestion className="h-3 w-3" />
            Ask the tutor
          </Button>
        </div>
      )}
    </motion.div>
  );
}
