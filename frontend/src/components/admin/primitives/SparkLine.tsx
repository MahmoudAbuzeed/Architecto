import { useMemo } from 'react';

interface Props {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
  className?: string;
}

// Tiny inline SVG sparkline. Uses currentColor so it inherits text color.
export function SparkLine({
  data,
  width = 120,
  height = 32,
  stroke,
  fill,
  className = 'text-primary',
}: Props) {
  const { path, area, lastX, lastY } = useMemo(() => {
    if (!data.length) return { path: '', area: '', lastX: 0, lastY: height };
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const stepX = data.length > 1 ? width / (data.length - 1) : 0;
    const points = data.map((v, i) => {
      const x = i * stepX;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return [x, y] as const;
    });
    const path = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const area = `${path} L${(points[points.length - 1]?.[0] ?? 0).toFixed(1)} ${height} L0 ${height} Z`;
    const last = points[points.length - 1] ?? [0, height];
    return { path, area, lastX: last[0], lastY: last[1] };
  }, [data, width, height]);

  if (!data.length) return null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
    >
      <path d={area} fill={fill ?? 'currentColor'} fillOpacity="0.12" />
      <path
        d={path}
        fill="none"
        stroke={stroke ?? 'currentColor'}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r="2" fill={stroke ?? 'currentColor'} />
    </svg>
  );
}
