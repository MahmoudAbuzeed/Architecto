type Dimension = { score: number; feedback?: string };

type Props = {
  dimensions: Record<string, Dimension> | null | undefined;
  max?: number;
};

export function DimensionBars({ dimensions, max = 100 }: Props) {
  if (!dimensions || Object.keys(dimensions).length === 0) return null;
  const entries = Object.entries(dimensions);

  return (
    <ul className="space-y-3">
      {entries.map(([key, d]) => {
        const pct = Math.max(0, Math.min(100, (d.score / max) * 100));
        const tone = pct >= 70 ? 'sage' : pct >= 40 ? 'ochre' : 'rust';
        return (
          <li key={key} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3">
              <span
                className="atelier-smallcaps text-[10.5px]"
                style={{ color: 'var(--atelier-ink)' }}
              >
                {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim()}
              </span>
              <span
                className="atelier-numeric text-xs"
                style={{ color: `var(--atelier-${tone})`, fontWeight: 500 }}
              >
                {d.score}
              </span>
            </div>
            <div
              className="relative h-px"
              style={{ background: 'var(--atelier-rule-strong)' }}
            >
              <div
                className="absolute inset-y-0 left-0 transition-[width] duration-700 ease-out"
                style={{ width: `${pct}%`, background: `var(--atelier-${tone})`, height: 1.5, top: -0.25 }}
              />
            </div>
            {d.feedback && (
              <p
                className="text-xs italic pt-0.5"
                style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}
              >
                {d.feedback}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
