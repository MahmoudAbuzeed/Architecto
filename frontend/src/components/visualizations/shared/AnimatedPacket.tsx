import { memo, useId } from 'react';
import { motion } from 'framer-motion';

interface AnimatedPacketProps {
  /** Start position */
  x1: number;
  y1: number;
  /** End position */
  x2: number;
  y2: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Delay before starting in seconds */
  delay?: number;
  /** Color of the packet */
  color?: string;
  /** Size of the packet */
  size?: number;
  /** Whether the packet is currently animating */
  active?: boolean;
  /** Label shown along the path */
  label?: string;
  /** Called when animation completes */
  onComplete?: () => void;
}

export const AnimatedPacket = memo(function AnimatedPacket({
  x1,
  y1,
  x2,
  y2,
  duration = 1,
  delay = 0,
  color = '#3b82f6',
  size = 6,
  active = true,
  label,
  onComplete,
}: AnimatedPacketProps) {
  const gradientId = useId();

  if (!active) return null;

  // Calculate midpoint for label
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  // Calculate angle for label rotation
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
  const labelAngle = angle > 90 || angle < -90 ? angle + 180 : angle;

  return (
    <g>
      {/* Path line (subtle) */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1}
        strokeOpacity={0.15}
        strokeDasharray="4 4"
      />

      {/* Animated glow trail */}
      <defs>
        <radialGradient id={gradientId}>
          <stop offset="0%" stopColor={color} stopOpacity={0.8} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Animated packet */}
      <motion.circle
        r={size}
        fill={color}
        filter={`drop-shadow(0 0 ${size}px ${color})`}
        initial={{ cx: x1, cy: y1, opacity: 0, scale: 0 }}
        animate={{
          cx: [x1, x2],
          cy: [y1, y2],
          opacity: [0, 1, 1, 0],
          scale: [0.5, 1, 1, 0.5],
        }}
        transition={{
          duration,
          delay,
          ease: 'easeInOut',
          times: [0, 0.1, 0.9, 1],
        }}
        onAnimationComplete={onComplete}
      />

      {/* Trailing glow */}
      <motion.circle
        r={size * 2}
        fill={`url(#${gradientId})`}
        initial={{ cx: x1, cy: y1, opacity: 0 }}
        animate={{
          cx: [x1, x2],
          cy: [y1, y2],
          opacity: [0, 0.5, 0.5, 0],
        }}
        transition={{
          duration,
          delay,
          ease: 'easeInOut',
          times: [0, 0.1, 0.9, 1],
        }}
      />

      {/* Label along path */}
      {label && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.1, duration: 0.3 }}
        >
          <text
            x={midX}
            y={midY - 10}
            textAnchor="middle"
            className="text-[9px] fill-muted-foreground font-medium"
            transform={`rotate(${labelAngle}, ${midX}, ${midY - 10})`}
          >
            {label}
          </text>
        </motion.g>
      )}
    </g>
  );
});
