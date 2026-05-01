import { useEffect, useState } from 'react';

type Props = {
  score: number | null | undefined;
  max?: number;
  label?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  animate?: boolean;
  emphasised?: boolean;
};

function tone(pct: number): 'sage' | 'ochre' | 'rust' | 'ink' {
  if (pct >= 70) return 'sage';
  if (pct >= 40) return 'ochre';
  return 'rust';
}

export function ScoreBadge({ score, max = 100, label, size = 'sm', animate = false, emphasised = false }: Props) {
  // Animated count-up state. When animation is off we read `score` directly.
  const [animated, setAnimated] = useState<number>(animate && score != null ? 0 : (score ?? 0));

  useEffect(() => {
    if (!animate || score == null) return;
    const target = score;
    const start = performance.now();
    const dur = 700;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimated(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score, animate]);

  if (score == null) {
    return (
      <span className="atelier-numeric text-muted-foreground" style={{ opacity: 0.4 }}>
        —
      </span>
    );
  }

  const display = animate ? animated : score;
  const pct = (score / max) * 100;
  const t = tone(pct);
  const sizeMap = {
    xs: 'text-[11px]',
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-3xl',
  } as const;

  return (
    <span
      className={`inline-flex items-baseline gap-1 atelier-numeric ${sizeMap[size]}`}
      style={{
        color: emphasised ? `var(--atelier-${t})` : 'var(--atelier-ink)',
        fontWeight: emphasised ? 600 : 500,
      }}
    >
      <span>{display}</span>
      {label && (
        <span
          className="text-[10px] uppercase tracking-wider"
          style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-sans)', letterSpacing: '0.1em' }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
