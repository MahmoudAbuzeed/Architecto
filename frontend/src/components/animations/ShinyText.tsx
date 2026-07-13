import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';

interface ShinyTextProps {
  children: React.ReactNode;
  className?: string;
  /** Sweep duration in seconds. */
  speed?: number;
}

/**
 * A moving light sheen across text (React Bits "ShinyText"), theme-adaptive: the
 * base stays `--foreground` and a brighter band sweeps across via the existing
 * `shimmer` keyframe. Plain `text-foreground` under reduced motion.
 */
export function ShinyText({ children, className, speed = 5 }: ShinyTextProps) {
  const { reduced } = useJuice();
  if (reduced) {
    return <span className={cn('text-foreground', className)}>{children}</span>;
  }
  return (
    <span
      className={cn('bg-clip-text text-transparent', className)}
      style={{
        backgroundImage:
          'linear-gradient(110deg, var(--foreground) 0%, var(--foreground) 42%, color-mix(in oklab, var(--foreground) 35%, white) 50%, var(--foreground) 58%, var(--foreground) 100%)',
        backgroundSize: '200% 100%',
        animation: `shimmer ${speed}s linear infinite`,
      }}
    >
      {children}
    </span>
  );
}
