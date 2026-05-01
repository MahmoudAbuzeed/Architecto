import { useTriageStore, type RecommendationFilter } from '@/store/screening-triage.store';
import { Search, X, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';

const REC_OPTIONS: { value: RecommendationFilter; label: string; Icon: typeof ThumbsUp }[] = [
  { value: 'ANY',   label: 'Any',     Icon: Minus },
  { value: 'YES',   label: 'Yes',     Icon: ThumbsUp },
  { value: 'MAYBE', label: 'Maybe',   Icon: Minus },
  { value: 'NO',    label: 'No',      Icon: ThumbsDown },
];

export function CandidateListToolbar({ visibleCount, totalLoaded }: { visibleCount: number; totalLoaded: number }) {
  const search = useTriageStore((s) => s.search);
  const setSearch = useTriageStore((s) => s.setSearch);
  const cvScoreMin = useTriageStore((s) => s.cvScoreMin);
  const setCvScoreMin = useTriageStore((s) => s.setCvScoreMin);
  const recommendationFilter = useTriageStore((s) => s.recommendationFilter);
  const setRecommendationFilter = useTriageStore((s) => s.setRecommendationFilter);

  const hasFilters = search || cvScoreMin > 0 || recommendationFilter !== 'ANY';

  return (
    <div className="space-y-3 pb-4">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-sm flex-1 min-w-[200px] max-w-md"
          style={{ background: 'var(--atelier-parchment-2)', border: '1px solid var(--atelier-rule-strong)' }}
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.5} style={{ color: 'var(--atelier-ink-soft)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--atelier-ink)' }}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Clear search">
              <X className="h-3.5 w-3.5" style={{ color: 'var(--atelier-ink-soft)' }} />
            </button>
          )}
        </div>

        {/* CV score min */}
        <div className="flex items-center gap-2">
          <span
            className="atelier-smallcaps text-[10px]"
            style={{ color: 'var(--atelier-ink-soft)' }}
          >
            CV ≥
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={cvScoreMin}
            onChange={(e) => setCvScoreMin(Number(e.target.value))}
            className="w-28 cursor-pointer"
            style={{ accentColor: 'var(--atelier-ochre)' }}
          />
          <span
            className="atelier-numeric text-xs w-7 text-right"
            style={{ color: cvScoreMin > 0 ? 'var(--atelier-ochre)' : 'var(--atelier-ink-soft)' }}
          >
            {cvScoreMin}
          </span>
        </div>

        {/* Recommendation chips */}
        <div className="flex items-center gap-1">
          <span
            className="atelier-smallcaps text-[10px] mr-1"
            style={{ color: 'var(--atelier-ink-soft)' }}
          >
            Verdict
          </span>
          {REC_OPTIONS.map(({ value, label }) => {
            const active = recommendationFilter === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRecommendationFilter(value)}
                className="px-2 py-0.5 rounded-sm text-[11px] transition-colors"
                style={{
                  border: `1px solid ${active ? 'var(--atelier-ochre)' : 'var(--atelier-rule-strong)'}`,
                  background: active ? 'var(--atelier-ochre-soft)' : 'transparent',
                  color: active ? 'var(--atelier-ochre)' : 'var(--atelier-ink-soft)',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {hasFilters && (
        <p
          className="text-[11px] italic"
          style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}
        >
          Showing {visibleCount} of {totalLoaded} loaded.
        </p>
      )}
    </div>
  );
}
