import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';

interface StarBorderProps {
  children: React.ReactNode;
  className?: string;
  /** Border sweep color. */
  color?: string;
  /** Sweep duration in seconds. */
  speed?: number;
  /** Corner-radius utility for the frame; match the child's rounding. */
  rounded?: string;
}

/**
 * An animated gradient border (React Bits "StarBorder"): a conic-gradient sweep
 * rotates behind an opaque inset surface so only a thin lit edge shows. Reuses
 * the existing `border-spin` keyframe. Static tinted ring under reduced motion.
 * The child should fill the frame with an OPAQUE background (no own border).
 */
export function StarBorder({
  children,
  className,
  color = 'var(--primary)',
  speed = 6,
  rounded = 'rounded-2xl',
}: StarBorderProps) {
  const { reduced } = useJuice();
  return (
    <div className={cn('relative overflow-hidden p-[1.5px]', rounded, className)}>
      {reduced ? (
        <span
          aria-hidden
          className={cn('pointer-events-none absolute inset-0', rounded)}
          style={{ boxShadow: `inset 0 0 0 1.5px ${color}` }}
        />
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${color} 60deg, transparent 130deg, transparent 360deg)`,
            animation: `border-spin ${speed}s linear infinite`,
          }}
        />
      )}
      <div className="relative h-full">{children}</div>
    </div>
  );
}
