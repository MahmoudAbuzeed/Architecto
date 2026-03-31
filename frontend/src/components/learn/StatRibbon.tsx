import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Target, BookOpen, Star } from 'lucide-react';
import type { LearnerProgress } from '@/types';

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => Math.round(v));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(motionVal, value, { duration: 1.2, ease: [0.22, 1, 0.36, 1] });
    return controls.stop;
  }, [value, motionVal]);

  useEffect(() => {
    return rounded.on('change', (v) => {
      if (ref.current) ref.current.textContent = `${v}${suffix}`;
    });
  }, [rounded, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

function ProgressRing({ percent, hex }: { percent: number; hex?: string }) {
  const size = 44;
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted/40"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={hex || 'currentColor'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (percent / 100) * circumference }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          className={hex ? '' : 'text-primary'}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums">
        {percent}%
      </span>
    </div>
  );
}

interface StatRibbonProps {
  progress: LearnerProgress;
  categoryHex?: string;
}

export function StatRibbon({ progress, categoryHex }: StatRibbonProps) {
  const stats = [
    { icon: Target, label: 'Completed', value: progress.stats.topicsCompleted },
    { icon: BookOpen, label: 'Available', value: progress.stats.topicsAvailable },
    { icon: Star, label: 'Total XP', value: progress.profile.xp },
  ];

  return (
    <motion.div
      className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-card/60 backdrop-blur-xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      style={categoryHex ? { borderTopColor: categoryHex, borderTopWidth: 2 } : undefined}
    >
      <div className="flex items-center divide-x divide-border/50">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="flex-1 flex items-center gap-3 px-5 py-5 sm:px-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
          >
            <stat.icon className="h-4 w-4 text-muted-foreground/60 shrink-0 hidden sm:block" />
            <div>
              <p className="text-2xl font-bold tabular-nums tracking-tight">
                <AnimatedNumber value={stat.value} />
              </p>
              <p className="text-[11px] text-muted-foreground tracking-wide uppercase">{stat.label}</p>
            </div>
          </motion.div>
        ))}

        {/* Progress ring cell */}
        <motion.div
          className="flex-1 flex items-center gap-3 px-5 py-5 sm:px-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.44 }}
        >
          <ProgressRing percent={progress.stats.percentComplete} hex={categoryHex} />
          <div>
            <p className="text-sm font-semibold tabular-nums">
              {progress.stats.topicsCompleted}/{progress.stats.topicsTotal}
            </p>
            <p className="text-[11px] text-muted-foreground tracking-wide uppercase">Progress</p>
          </div>
        </motion.div>
      </div>

      {/* Thin progress bar at bottom */}
      <div className="h-[2px] w-full bg-muted/30 relative">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: categoryHex || 'var(--primary)' }}
          initial={{ width: 0 }}
          animate={{ width: `${progress.stats.percentComplete}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        />
        {/* Milestone dots */}
        {[25, 50, 75, 100].map((milestone) => (
          <div
            key={milestone}
            className="absolute top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full transition-colors duration-500"
            style={{
              left: `${milestone}%`,
              transform: `translateX(-50%) translateY(-50%)`,
              background: progress.stats.percentComplete >= milestone
                ? (categoryHex || 'var(--primary)')
                : 'var(--muted)',
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
