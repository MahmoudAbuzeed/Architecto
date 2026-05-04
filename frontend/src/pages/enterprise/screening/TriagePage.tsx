import { useEffect, useMemo, useState } from 'react';
import { useScreening } from './screening-context';
import { useTriageStore } from '@/store/screening-triage.store';
import { CandidateListToolbar } from '@/components/screening/CandidateListToolbar';
import { CandidateDossierCard } from '@/components/screening/CandidateDossierCard';
import { CandidateDossierDrawer } from '@/components/screening/CandidateDossierDrawer';
import { ChevronLeft, ChevronRight, Keyboard } from 'lucide-react';

export default function TriagePage() {
  const ctx = useScreening();
  const stageFilter = useTriageStore((s) => s.stageFilter);
  const blueprintFilter = useTriageStore((s) => s.blueprintFilter);
  const search = useTriageStore((s) => s.search);
  const cvScoreMin = useTriageStore((s) => s.cvScoreMin);
  const recommendationFilter = useTriageStore((s) => s.recommendationFilter);
  const openDrawer = useTriageStore((s) => s.openDrawer);
  const drawerCandidateId = useTriageStore((s) => s.drawerCandidateId);
  const [cursorIdx, setCursorIdx] = useState<number>(-1);
  const [showHints, setShowHints] = useState(false);

  // Reload from server when stage filter changes
  useEffect(() => {
    if (ctx.teamId) ctx.loadCandidatesPage(1, stageFilter);
  }, [stageFilter, ctx.teamId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard shortcuts: j/k navigate, enter opens dossier, ? toggles hints
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Skip if user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      if (drawerCandidateId) return; // drawer owns the keys when open
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        setCursorIdx((i) => Math.min(i + 1, ctx.candidates.length - 1));
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCursorIdx((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && cursorIdx >= 0 && cursorIdx < ctx.candidates.length) {
        e.preventDefault();
        openDrawer(ctx.candidates[cursorIdx].id);
      } else if (e.key === '?') {
        setShowHints((v) => !v);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ctx.candidates, cursorIdx, drawerCandidateId, openDrawer]);

  const filteredCandidates = useMemo(() => {
    return ctx.candidates.filter((c) => {
      if (blueprintFilter && c.blueprintId !== blueprintFilter) return false;
      if (search) {
        const needle = search.toLowerCase();
        if (!c.candidateName.toLowerCase().includes(needle) && !c.candidateEmail.toLowerCase().includes(needle)) {
          return false;
        }
      }
      if (cvScoreMin > 0 && (c.cvFitScore == null || c.cvFitScore < cvScoreMin)) return false;
      if (recommendationFilter !== 'ANY') {
        const r = (c.recommendation || '').toUpperCase();
        if (recommendationFilter === 'YES' && !(r.includes('YES') || r.includes('RECOMMEND'))) return false;
        if (recommendationFilter === 'NO' && !(r.includes('NO') || r.includes('REJECT'))) return false;
        if (recommendationFilter === 'MAYBE' && !r.includes('MAYBE')) return false;
      }
      return true;
    });
  }, [ctx.candidates, blueprintFilter, search, cvScoreMin, recommendationFilter]);

  return (
    <>
      <CandidateListToolbar
        visibleCount={filteredCandidates.length}
        totalLoaded={ctx.candidates.length}
      />

      {/* Keyboard hints */}
      <div className="flex justify-end mb-2">
        <button
          onClick={() => setShowHints((v) => !v)}
          className="atelier-btn-ghost px-2 py-0.5 rounded-sm text-[10.5px] inline-flex items-center gap-1"
          aria-label="Toggle keyboard shortcut hints"
        >
          <Keyboard className="h-3 w-3" /> ?
        </button>
      </div>
      {showHints && (
        <div
          className="atelier-rise mb-3 px-3 py-2 rounded-sm text-[11px]"
          style={{ background: 'var(--atelier-parchment-2)', borderLeft: '2px solid var(--atelier-ochre)' }}
        >
          <span className="atelier-numeric"><kbd>j</kbd>/<kbd>k</kbd></span> navigate ·{' '}
          <span className="atelier-numeric"><kbd>Enter</kbd></span> open dossier ·{' '}
          <span className="atelier-numeric"><kbd>Esc</kbd></span> close ·{' '}
          <span className="atelier-numeric"><kbd>?</kbd></span> toggle hints
        </div>
      )}

      {ctx.candidates.length === 0 ? (
        <EmptyState message={stageFilter ? "No candidates in this stage." : "Awaiting your first candidate."} />
      ) : filteredCandidates.length === 0 ? (
        <EmptyState message="No candidates match the current filters." />
      ) : (
        <ul className="space-y-3">
          {filteredCandidates.map((cand, idx) => {
            const cursorActive = cursorIdx >= 0 && ctx.candidates[cursorIdx]?.id === cand.id;
            return (
              <li
                key={cand.id}
                style={cursorActive ? { boxShadow: 'inset 3px 0 0 var(--atelier-ochre)' } : undefined}
              >
                <CandidateDossierCard
                  candidate={cand}
                  index={idx}
                  onUpdate={(updated) =>
                    ctx.setCandidates((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)))
                  }
                  onDelete={(id) =>
                    ctx.setCandidates((prev) => prev.filter((c) => c.id !== id))
                  }
                />
              </li>
            );
          })}
        </ul>
      )}

      {/* Pagination */}
      {ctx.totalPages > 1 && (
        <nav
          className="mt-8 flex items-center justify-center gap-3 atelier-numeric text-xs"
          aria-label="Pagination"
        >
          <button
            onClick={() => ctx.candPage > 1 && ctx.loadCandidatesPage(ctx.candPage - 1, stageFilter)}
            disabled={ctx.candPage === 1}
            className="atelier-btn-ghost px-2 py-1 rounded-sm inline-flex items-center gap-1 disabled:opacity-30"
          >
            <ChevronLeft className="h-3 w-3" /> Prev
          </button>
          <span style={{ color: 'var(--atelier-ink-soft)' }}>
            Page {ctx.candPage} of {ctx.totalPages}
          </span>
          <button
            onClick={() => ctx.candPage < ctx.totalPages && ctx.loadCandidatesPage(ctx.candPage + 1, stageFilter)}
            disabled={ctx.candPage === ctx.totalPages}
            className="atelier-btn-ghost px-2 py-1 rounded-sm inline-flex items-center gap-1 disabled:opacity-30"
          >
            Next <ChevronRight className="h-3 w-3" />
          </button>
        </nav>
      )}

      <CandidateDossierDrawer />
    </>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="text-center py-16 atelier-rise"
      style={{ borderTop: '1px solid var(--atelier-rule)', borderBottom: '1px solid var(--atelier-rule)' }}
    >
      <p
        className="atelier-display text-xl italic"
        style={{ color: 'var(--atelier-ink-soft)', fontWeight: 400 }}
      >
        {message}
      </p>
    </div>
  );
}
