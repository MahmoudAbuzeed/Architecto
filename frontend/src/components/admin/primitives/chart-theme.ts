// Recharts theme defaults — uses CSS variables so it adapts to light/dark.
export const adminChartTheme = {
  grid: {
    stroke: 'currentColor',
    strokeDasharray: '3 3',
    strokeOpacity: 0.15,
    vertical: false,
  },
  axis: {
    tickLine: false,
    axisLine: false,
    style: {
      fontSize: 11,
      fill: 'currentColor',
      fillOpacity: 0.6,
    },
  },
  tooltip: {
    contentStyle: {
      background: 'var(--background)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      fontSize: 12,
      padding: '8px 12px',
    },
    labelStyle: {
      fontSize: 11,
      color: 'var(--muted-foreground)',
    },
    cursor: { stroke: 'var(--ring)', strokeWidth: 1, strokeDasharray: '3 3' },
  },
  colors: {
    accent: 'var(--chart-1)',
    primary: 'var(--chart-2)',
    success: 'var(--chart-3)',
    warning: 'var(--chart-4)',
    danger: 'var(--chart-5)',
    neutral: 'var(--muted-foreground)',
  },
};

export function chartPalette(): string[] {
  return [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
    'var(--muted-foreground)',
  ];
}
