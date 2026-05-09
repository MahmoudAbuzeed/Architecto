import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext, DragOverlay, PointerSensor, KeyboardSensor,
  useSensor, useSensors, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { Loader2, RefreshCw } from 'lucide-react';
import { useScreening } from './screening-context';
import { useTriageStore } from '@/store/screening-triage.store';
import { screeningService, type CandidateScreening } from '@/services/screening.service';
import { CandidateDossierDrawer } from '@/components/screening/CandidateDossierDrawer';
import { BoardColumn } from '@/components/screening/board/BoardColumn';
import { BoardCard } from '@/components/screening/board/BoardCard';
import { RejectConfirmDialog } from '@/components/screening/board/RejectConfirmDialog';
import { useConfirm } from '@/components/ui/confirm-dialog';
import {
  BOARD_COLUMNS, columnForStatus, findColumn,
  type BoardColumnKey,
} from '@/components/screening/board/columns';

const FETCH_PAGE_SIZE = 100;
const MAX_TOTAL = 500;

export default function CandidateBoardPage() {
  const ctx = useScreening();
  const openDrawer = useTriageStore((s) => s.openDrawer);
  const blueprintFilter = useTriageStore((s) => s.blueprintFilter);
  const search = useTriageStore((s) => s.search);
  const cvScoreMin = useTriageStore((s) => s.cvScoreMin);
  const recommendationFilter = useTriageStore((s) => s.recommendationFilter);

  const [allCandidates, setAllCandidates] = useState<CandidateScreening[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [pendingReject, setPendingReject] = useState<{ candidate: CandidateScreening; previousStatus: string } | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  // The workspace hook returns a fresh object literal each render, so depending on
  // the whole `ctx` would recreate fetchAll every render and re-fire the effect.
  // teamId is the only meaningful dep; useState setters are reference-stable.
  const { teamId, setCandidates: setCtxCandidates } = ctx;

  // Fetch every candidate (paginated, capped) so the board can show the whole funnel.
  const fetchAll = useCallback(
    async (silent = false) => {
      if (!teamId) return;
      if (silent) setRefreshing(true); else setLoading(true);
      try {
        const acc: CandidateScreening[] = [];
        let page = 1;
        while (acc.length < MAX_TOTAL) {
          const res = await screeningService.listCandidates(teamId, undefined, page, FETCH_PAGE_SIZE);
          acc.push(...res.data);
          if (page >= res.totalPages || res.data.length === 0) break;
          page += 1;
        }
        setAllCandidates(acc);
        // Mirror into workspace ctx so the dossier drawer can resolve any candidate by id.
        setCtxCandidates(acc);
      } finally {
        if (silent) setRefreshing(false); else setLoading(false);
      }
    },
    [teamId, setCtxCandidates],
  );

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  // Apply shared filters (excludes stageFilter — the columns ARE the stage view).
  const filtered = useMemo(() => {
    return allCandidates.filter((c) => {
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
  }, [allCandidates, blueprintFilter, search, cvScoreMin, recommendationFilter]);

  const grouped = useMemo(() => {
    const out: Record<BoardColumnKey, CandidateScreening[]> = {
      inbox: [], invited: [], review: [], passed: [], hired: [], rejected: [],
    };
    for (const c of filtered) out[columnForStatus(c.status)].push(c);
    return out;
  }, [filtered]);

  const draggingCandidate = draggingId ? allCandidates.find((c) => c.id === draggingId) ?? null : null;

  function applyOptimistic(id: string, status: string) {
    setAllCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    ctx.setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  }

  function rollback(id: string, status: string) {
    applyOptimistic(id, status);
  }

  async function commitStatus(candidateId: string, target: string, previousStatus: string, notes?: string) {
    if (!ctx.teamId) return;
    applyOptimistic(candidateId, target);
    try {
      const updated = await screeningService.updateCandidateStatus(ctx.teamId, candidateId, target, notes);
      // Merge full server response (picks up teamDecision, timestamps, etc).
      setAllCandidates((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
      ctx.setCandidates((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
      showToast('ok', `Moved ${updated.candidateName} → ${findColumn(columnForStatus(target)).label}`);
    } catch (err) {
      rollback(candidateId, previousStatus);
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error).message || 'Failed to update status';
      showToast('err', msg);
      throw err;
    }
  }

  function handleDragStart(e: DragStartEvent) {
    setDraggingId(String(e.active.id));
  }

  async function handleDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    setDraggingId(null);
    if (!e.over) return;

    const targetKey = e.over.id as BoardColumnKey;
    const candidate = allCandidates.find((c) => c.id === id);
    if (!candidate) return;

    const sourceKey = columnForStatus(candidate.status);
    if (sourceKey === targetKey) return;

    const target = findColumn(targetKey);
    const previousStatus = candidate.status;

    if (target.requiresNotes) {
      setPendingReject({ candidate, previousStatus });
      return;
    }

    if (target.terminal) {
      const ok = await confirm({
        title: `Move to ${target.label}?`,
        description: `${candidate.candidateName} will be moved to ${target.label}. This is a terminal stage.`,
        confirmLabel: `Move to ${target.label}`,
      });
      if (!ok) return;
    }

    try {
      await commitStatus(id, target.dropTarget, previousStatus);
    } catch {
      /* toast already shown */
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      {/* Toolbar */}
      <header className="mb-3 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Pipeline Board</h2>
          <p className="text-xs text-muted-foreground">
            {filtered.length} of {allCandidates.length} candidates
            {allCandidates.length >= MAX_TOTAL && ' (showing first ' + MAX_TOTAL + ')'}
            {' · '}drag a card to change stage
          </p>
        </div>
        <button
          onClick={() => fetchAll(true)}
          disabled={refreshing}
          className="atelier-btn-ghost px-2.5 py-1 rounded-sm text-[12px] inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          {refreshing ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          Refresh
        </button>
      </header>

      {/* Board */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-2 px-2">
          {BOARD_COLUMNS.map((col) => (
            <BoardColumn
              key={col.key}
              column={col}
              candidates={grouped[col.key]}
              draggingId={draggingId}
              onOpenDossier={openDrawer}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {draggingCandidate ? (
            <div style={{ width: 280 }}>
              <BoardCard candidate={draggingCandidate} onOpen={() => {}} static />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Reject confirmation */}
      {pendingReject && (
        <RejectConfirmDialog
          open
          candidateName={pendingReject.candidate.candidateName}
          onCancel={() => setPendingReject(null)}
          onConfirm={async (notes) => {
            try {
              await commitStatus(
                pendingReject.candidate.id,
                'REJECTED',
                pendingReject.previousStatus,
                notes,
              );
              setPendingReject(null);
            } catch {
              // keep dialog open so the user can retry / see the error toast
            }
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 atelier-rise px-4 py-2.5 rounded-sm shadow-lg text-[12.5px] border max-w-sm"
          style={{
            background: toast.kind === 'err' ? 'var(--atelier-rust)' : 'var(--atelier-parchment)',
            color: toast.kind === 'err' ? 'white' : 'var(--atelier-ink)',
            borderColor: toast.kind === 'err' ? 'var(--atelier-rust)' : 'var(--atelier-rule-strong)',
          }}
        >
          {toast.text}
        </div>
      )}

      {/* Reuses the same dossier drawer as the list view */}
      <CandidateDossierDrawer />

      {confirmDialog}
    </>
  );
}
