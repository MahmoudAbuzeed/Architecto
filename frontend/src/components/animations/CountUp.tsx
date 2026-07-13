import { useEffect, useRef } from 'react';
import { useMotionValue, animate } from 'framer-motion';
import { useJuice } from '@/hooks/useJuice';

interface CountUpProps {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Animation duration in seconds. */
  duration?: number;
  /** Decimal places to render (e.g. 1 for scores like 8.5). */
  decimals?: number;
  className?: string;
}

/**
 * Counts up to `value` on mount / when it changes (React Bits "CountUp").
 * Jumps straight to the final value under reduced motion. Shared across the
 * StatRibbon, XP pill, score reveals, and header numerics.
 */
export function CountUp({
  value,
  prefix = '',
  suffix = '',
  duration = 1.2,
  decimals = 0,
  className,
}: CountUpProps) {
  const { reduced } = useJuice();
  const motionVal = useMotionValue(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const render = (v: number) => {
      if (ref.current) ref.current.textContent = `${prefix}${v.toFixed(decimals)}${suffix}`;
    };
    if (reduced) {
      render(value);
      return;
    }
    const controls = animate(motionVal, value, { duration, ease: [0.22, 1, 0.36, 1] });
    const unsub = motionVal.on('change', render);
    return () => {
      controls.stop();
      unsub();
    };
  }, [value, reduced, prefix, suffix, duration, decimals, motionVal]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {(reduced ? value : 0).toFixed(decimals)}
      {suffix}
    </span>
  );
}
