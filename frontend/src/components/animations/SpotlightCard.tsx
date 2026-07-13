import { cn } from '@/lib/utils';
import { useSpotlightMove } from '@/hooks/useSpotlightMove';

interface SpotlightOverlayProps {
  /** Any CSS color, ideally with alpha (e.g. `"#8b5cf633"`). */
  color?: string;
  /** Diameter of the glow, px. */
  size?: number;
  className?: string;
}

/**
 * A cursor-following radial glow. Place inside a `relative overflow-hidden group`
 * surface; it fades in on `group-hover` and tracks the `--mx`/`--my` vars set by
 * `useSpotlightMove()` (or `<TiltCard>`).
 */
export function SpotlightOverlay({
  color = 'color-mix(in oklab, var(--primary) 22%, transparent)',
  size = 240,
  className,
}: SpotlightOverlayProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
        className,
      )}
      style={{
        background: `radial-gradient(${size}px circle at var(--mx, 50%) var(--my, 50%), ${color}, transparent 70%)`,
      }}
    />
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
  size?: number;
  children: React.ReactNode;
}

/**
 * Convenience surface: a `relative overflow-hidden group` container that wires
 * the spotlight for markup you control (capstone cards, carousel items).
 */
export function SpotlightCard({
  color,
  size,
  className,
  children,
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const spotMove = useSpotlightMove();
  return (
    <div
      className={cn('group relative overflow-hidden', className)}
      onPointerMove={(e) => {
        spotMove(e);
        onPointerMove?.(e);
      }}
      {...rest}
    >
      {children}
      <SpotlightOverlay color={color} size={size} />
    </div>
  );
}
