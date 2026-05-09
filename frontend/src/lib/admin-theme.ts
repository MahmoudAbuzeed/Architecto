// Admin design tokens — aligned with the rest of the app.
// No special fonts; uses shadcn primary/muted/accent tokens.

// Period helpers
export type AdminPeriod = '7d' | '30d' | '90d' | 'all';

export function periodToDates(period: AdminPeriod): {
  startDate?: string;
  endDate?: string;
  days: number;
} {
  const now = new Date();
  const end = new Date(now);
  if (period === 'all') return { days: 365 };
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const start = new Date(now);
  start.setDate(start.getDate() - days);
  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    days,
  };
}

export function previousPeriodDates(period: AdminPeriod): { startDate: string; endDate: string } {
  const now = new Date();
  const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
  const end = new Date(now);
  end.setDate(end.getDate() - days);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  return { startDate: start.toISOString(), endDate: end.toISOString() };
}

export function periodLabel(period: AdminPeriod): string {
  return { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', all: 'All time' }[period];
}

// Number formatters
export function formatCompact(value: number): string {
  if (Math.abs(value) >= 1e9) return (value / 1e9).toFixed(1) + 'B';
  if (Math.abs(value) >= 1e6) return (value / 1e6).toFixed(1) + 'M';
  if (Math.abs(value) >= 1e3) return (value / 1e3).toFixed(1) + 'K';
  return value.toLocaleString();
}

export function formatPercent(value: number, fractionDigits = 1): string {
  return `${value.toFixed(fractionDigits)}%`;
}

export function formatRelativeTerse(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const t = typeof iso === 'string' ? new Date(iso).getTime() : iso.getTime();
  const diff = Date.now() - t;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo`;
  return `${Math.floor(mo / 12)}y`;
}

// Calculate delta percentage between current and previous values
export function deltaPercent(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

// Backwards-compat shims (in case any page still imports these). They render
// as no-op style objects so the inline `style={adminFont.mono}` calls don't
// break, but produce no font override.
export const adminFont = {
  mono: {} as React.CSSProperties,
  serif: {} as React.CSSProperties,
  serifDisplay: {} as React.CSSProperties,
} as const;
