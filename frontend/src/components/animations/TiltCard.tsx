import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';
import { writeSpotlightVars } from '@/lib/spotlight';

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max tilt in degrees on each axis. Keep small on content-heavy surfaces. */
  max?: number;
  /** Disable the effect (e.g. locked cards). */
  disabled?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

/**
 * Subtle 3D tilt toward the cursor (React Bits "TiltedCard"). Also feeds the
 * `--mx`/`--my` vars so a descendant `<SpotlightOverlay>` follows the pointer
 * from the same gesture. Collapses to a plain container under reduced motion.
 */
export function TiltCard({
  max = 6,
  disabled = false,
  className,
  innerClassName,
  children,
  ...rest
}: TiltCardProps) {
  const { reduced } = useJuice();
  const outerRef = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 200, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 200, damping: 18 });

  const off = reduced || disabled;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = outerRef.current;
    if (!el || off) return;
    writeSpotlightVars(el, e.clientX, e.clientY);
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 .. 0.5
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  if (off) {
    return (
      <div ref={outerRef} className={className} {...rest}>
        <div className={cn('h-full', innerClassName)}>{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={outerRef}
      className={className}
      style={{ perspective: 900 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      <motion.div
        className={cn('h-full', innerClassName)}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
