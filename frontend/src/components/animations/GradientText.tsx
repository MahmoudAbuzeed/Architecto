import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  /** Tailwind gradient stops — defaults to the app's indigo→violet→fuchsia. */
  from?: string;
  via?: string;
  to?: string;
  /** Animation duration in seconds. */
  speed?: number;
}

/**
 * Animated gradient text (React Bits "GradientText"). Uses the app's existing
 * indigo→violet→fuchsia utilities panned via the `gradient-pan` keyframe in
 * index.css. Static (no pan) under reduced motion.
 */
export function GradientText({
  children,
  className,
  from = 'from-indigo-500',
  via = 'via-violet-500',
  to = 'to-fuchsia-500',
  speed = 6,
}: GradientTextProps) {
  const { reduced } = useJuice();
  return (
    <span
      className={cn('bg-gradient-to-r bg-clip-text text-transparent', from, via, to, className)}
      style={
        reduced
          ? undefined
          : { backgroundSize: '200% auto', animation: `gradient-pan ${speed}s linear infinite` }
      }
    >
      {children}
    </span>
  );
}
