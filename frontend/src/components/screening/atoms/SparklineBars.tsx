type Props = {
  values: number[];
  height?: number;
  width?: number;
  max?: number;
  tone?: 'ink' | 'ochre' | 'sage' | 'rust';
  ariaLabel?: string;
};

export function SparklineBars({
  values, height = 36, width = 120, max = 100, tone = 'ochre', ariaLabel,
}: Props) {
  if (values.length === 0) {
    return (
      <div
        className="atelier-numeric text-[10px]"
        style={{ color: 'var(--atelier-ink-soft)', height }}
      >
        no data
      </div>
    );
  }
  const gap = 2;
  const barW = Math.max(2, (width - gap * (values.length - 1)) / values.length);
  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <line
        x1={0} x2={width} y1={height - 0.5} y2={height - 0.5}
        stroke="var(--atelier-rule-strong)"
        strokeWidth={1}
      />
      {values.map((v, i) => {
        const h = Math.max(1, (Math.max(0, Math.min(max, v)) / max) * (height - 2));
        const x = i * (barW + gap);
        const y = height - h;
        return (
          <rect
            key={i}
            x={x} y={y} width={barW} height={h}
            fill={`var(--atelier-${tone})`}
            opacity={0.85}
            rx={0.5}
          />
        );
      })}
    </svg>
  );
}
