import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';

interface GradientMeshProps {
  className?: string;
}

/**
 * A soft, slowly-drifting gradient mesh backdrop (a CSS/no-WebGL take on React
 * Bits "Aurora"/"Particles"). Uses the app's existing accent utilities + the
 * `float` keyframe. Purely decorative; drift is disabled under reduced motion.
 * Place inside a `relative` container (renders absolute, behind content).
 */
export function GradientMesh({ className }: GradientMeshProps) {
  const { reduced } = useJuice();
  const drift = (s: number, reverse = false) =>
    reduced ? undefined : { animation: `float ${s}s ease-in-out infinite${reverse ? ' reverse' : ''}` };
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div
        className="absolute -top-16 left-[12%] h-72 w-72 rounded-full bg-violet-500/20 blur-[120px]"
        style={drift(16)}
      />
      <div
        className="absolute top-4 right-[8%] h-64 w-64 rounded-full bg-sky-500/15 blur-[110px]"
        style={drift(20, true)}
      />
      <div
        className="absolute -bottom-24 left-[38%] h-72 w-72 rounded-full bg-fuchsia-500/10 blur-[130px]"
        style={drift(24)}
      />
    </div>
  );
}
