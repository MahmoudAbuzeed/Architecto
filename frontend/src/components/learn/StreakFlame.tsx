import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { celebrate } from '@/lib/celebrate';

interface StreakFlameProps {
  streak: number;
  atRisk?: boolean;
  size?: number; // px
  /** Banked streak freezes — shown as a small ❄️ badge so users feel protected. */
  freezes?: number;
}

/**
 * Animated streak flame. Size + hue grow with streak length.
 * Droops + greyscales when `atRisk` is true (no activity yet today & past reminderHour).
 * Respects prefers-reduced-motion.
 */
export function StreakFlame({ streak, atRisk = false, size = 48, freezes }: StreakFlameProps) {
  const reduceMotion = useReducedMotion();
  const [prev, setPrev] = useState(streak);
  const [bump, setBump] = useState(false);

  if (streak !== prev) {
    setPrev(streak);
    setBump(streak > prev);
  }

  useEffect(() => {
    if (!bump) return;
    // The streak just grew — celebrate (reduced-motion guarded inside).
    celebrate('streak');
    const t = setTimeout(() => setBump(false), 600);
    return () => clearTimeout(t);
  }, [bump]);

  const intensity = Math.min(streak / 30, 1);
  const scale = 1 + intensity * 0.35;
  const coolShift = streak >= 30;

  const outerColor = atRisk ? '#9ca3af' : coolShift ? '#6366f1' : '#f97316';
  const midColor = atRisk ? '#d1d5db' : coolShift ? '#a5b4fc' : '#fbbf24';
  const innerColor = atRisk ? '#f3f4f6' : '#fef3c7';

  const flamePath =
    'M12 2c2 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-4 2-6 1 2 2 3 3 4 0-2 0-5 0-8z';
  const flicker = reduceMotion
    ? {}
    : {
        initial: { d: flamePath },
        animate: {
          d: [
            flamePath,
            'M12 2c1.5 4 5 6 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4 2.2-6 1 2 2 3 2.8 4 0-2 0-5 0-8z',
            flamePath,
          ],
        },
        transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' as const },
      };

  return (
    <motion.div
      className="relative inline-flex items-center gap-2 select-none"
      animate={{ scale: bump ? [1, 1.25, 1] : 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div
        style={{ width: size, height: size, transform: `scale(${scale})`, filter: atRisk ? 'grayscale(1) opacity(.65)' : undefined }}
        className="relative"
      >
        <svg viewBox="0 0 24 24" width="100%" height="100%">
          <defs>
            <radialGradient id="flame-glow" cx="50%" cy="70%" r="55%">
              <stop offset="0%" stopColor={innerColor} stopOpacity="0.9" />
              <stop offset="60%" stopColor={midColor} stopOpacity="0.4" />
              <stop offset="100%" stopColor={outerColor} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="14" r="10" fill="url(#flame-glow)" />
          <motion.path
            d="M12 2c2 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-4 2-6 1 2 2 3 3 4 0-2 0-5 0-8z"
            fill={outerColor}
            {...flicker}
          />
          <path
            d="M12 7c1.5 2.5 3 4.5 3 7a3 3 0 0 1-6 0c0-1.5.8-3 1.5-4.5.6 1.2 1 1.8 1.5 2.2 0-1.5 0-3 0-4.7z"
            fill={midColor}
          />
          <path
            d="M12 12.5c.8 1 1.3 1.7 1.3 2.8a1.3 1.3 0 0 1-2.6 0c0-.7.4-1.4.7-1.8.3.4.5.7.6.9 0-.6 0-1.2 0-1.9z"
            fill={innerColor}
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <motion.span
          key={streak}
          initial={{ scale: 1 }}
          animate={{ scale: bump ? [1, 1.35, 1] : 1 }}
          transition={{ duration: 0.5 }}
          className={`text-2xl font-black tabular-nums ${atRisk ? 'text-zinc-400' : 'bg-gradient-to-br from-orange-500 to-rose-500 bg-clip-text text-transparent dark:from-orange-300 dark:to-rose-300'}`}
        >
          {streak}
        </motion.span>
        <span className={`text-[10px] font-semibold uppercase tracking-wider ${atRisk ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          day streak
        </span>
        {freezes !== undefined && freezes > 0 && (
          <span
            className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-medium text-sky-500"
            title={`${freezes} streak freeze${freezes > 1 ? 's' : ''} banked — a missed day won't break your streak`}
          >
            ❄️ {freezes}
          </span>
        )}
      </div>
      {atRisk && !reduceMotion && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="absolute -top-1 -right-1 rounded-full bg-rose-500 text-white text-[9px] px-1.5 py-0.5 font-bold"
        >
          at risk
        </motion.span>
      )}
    </motion.div>
  );
}
