import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

type Props = {
  score: number | null | undefined;
  verdict?: string | null;
  notes?: string | null;
};

function verdictTone(verdict: string | null | undefined, score: number | null | undefined): 'sage' | 'ochre' | 'rust' {
  const v = (verdict || '').toUpperCase();
  if (v.includes('CLEAN') || v.includes('GOOD')) return 'sage';
  if (v.includes('SUSPICIOUS') || v.includes('FRAUD') || v.includes('BAD')) return 'rust';
  if (typeof score === 'number') {
    if (score >= 75) return 'sage';
    if (score < 50) return 'rust';
  }
  return 'ochre';
}

export function IntegrityMeter({ score, verdict, notes }: Props) {
  if (score == null && !verdict) return null;
  const t = verdictTone(verdict, score);
  const Icon = t === 'sage' ? ShieldCheck : t === 'rust' ? ShieldX : ShieldAlert;
  const pct = Math.max(0, Math.min(100, score ?? 0));

  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-col items-center justify-end gap-1.5 shrink-0">
        <Icon
          className="h-4 w-4"
          strokeWidth={1.5}
          style={{ color: `var(--atelier-${t})` }}
        />
        <div
          className="relative w-1.5 rounded-full overflow-hidden"
          style={{ height: 64, background: 'var(--atelier-rule-strong)' }}
        >
          <div
            className="absolute bottom-0 left-0 right-0 transition-[height] duration-700 ease-out"
            style={{
              height: `${pct}%`,
              background: `var(--atelier-${t})`,
            }}
          />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span
            className="atelier-numeric text-xl"
            style={{ color: `var(--atelier-${t})`, fontWeight: 600 }}
          >
            {score ?? '—'}
          </span>
          {verdict && (
            <span
              className="atelier-smallcaps text-[10.5px]"
              style={{ color: `var(--atelier-${t})` }}
            >
              {verdict.replace(/_/g, ' ').toLowerCase()}
            </span>
          )}
        </div>
        {notes && (
          <p
            className="text-xs mt-1 italic"
            style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}
          >
            {notes}
          </p>
        )}
      </div>
    </div>
  );
}
