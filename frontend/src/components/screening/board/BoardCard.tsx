import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { FileCheck2, GripVertical } from 'lucide-react';
import type { CandidateScreening } from '@/services/screening.service';
import { StatusPill } from '../atoms/StatusPill';
import { ScoreBadge } from '../atoms/ScoreBadge';
import { RecommendationBadge } from '../atoms/RecommendationBadge';

type Props = {
  candidate: CandidateScreening;
  onOpen: (id: string) => void;
  isDragging?: boolean;
  /** Used for the floating overlay copy — disables draggable wiring. */
  static?: boolean;
};

export function BoardCard({ candidate: c, onOpen, isDragging, static: isStatic }: Props) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: c.id,
    disabled: isStatic,
    data: { candidateId: c.id, currentStatus: c.status },
  });

  const initial = (c.candidateName || '?').trim().charAt(0).toUpperCase();
  const reportData = c.report as { integrityScore?: number } | null;
  const integrityScore = reportData?.integrityScore;
  const daysInStage = stageAgeDays(c);

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    cursor: isStatic ? 'grabbing' : 'grab',
    touchAction: 'none',
  };

  function handleKeyDown(e: React.KeyboardEvent) {
    if (isStatic) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(c.id);
    }
  }

  return (
    <article
      ref={isStatic ? undefined : setNodeRef}
      style={style}
      className="atelier-lift group relative rounded-sm border bg-[var(--atelier-parchment)] shadow-sm select-none"
      onClick={() => !isStatic && onOpen(c.id)}
      onKeyDown={handleKeyDown}
      {...(isStatic ? {} : attributes)}
      {...(isStatic ? {} : listeners)}
      tabIndex={isStatic ? -1 : 0}
      role={isStatic ? undefined : 'button'}
      aria-label={isStatic ? undefined : `Open ${c.candidateName} dossier (drag to change stage)`}
    >
      {/* Drag affordance */}
      {!isStatic && (
        <span
          aria-hidden
          className="absolute left-0 top-0 bottom-0 w-4 flex items-center justify-center text-[var(--atelier-ink-soft)] opacity-0 group-hover:opacity-100 pointer-events-none"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </span>
      )}

      <div className="px-3 pl-5 py-3 flex flex-col gap-2">
        {/* Header: avatar + name + email */}
        <header className="flex items-start gap-2">
          <div
            aria-hidden
            className="shrink-0 w-7 h-7 rounded-sm flex items-center justify-center text-xs font-semibold bg-muted text-muted-foreground border border-border"
          >
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-[13px] leading-tight truncate">{c.candidateName}</h4>
            <p className="text-[11px] text-muted-foreground truncate">{c.candidateEmail}</p>
          </div>
        </header>

        {/* Sub-status pill + recommendation */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatusPill status={c.status} />
          {c.recommendation && <RecommendationBadge recommendation={c.recommendation} />}
        </div>

        {/* Scoreline */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <ScoreBadge score={c.cvFitScore} label="CV" size="sm" emphasised animate />
          <span style={{ color: 'var(--atelier-rule-strong)' }}>·</span>
          <ScoreBadge score={c.overallScore} label="Score" size="sm" emphasised={!!c.overallScore} animate />
          {integrityScore != null && (
            <>
              <span style={{ color: 'var(--atelier-rule-strong)' }}>·</span>
              <ScoreBadge score={integrityScore} label="Int" size="sm" emphasised={integrityScore < 70} />
            </>
          )}
        </div>

        {/* Footer: blueprint + days + cv flag */}
        <footer
          className="flex items-center justify-between text-[10.5px] pt-1 border-t"
          style={{ borderColor: 'var(--atelier-rule)', color: 'var(--atelier-ink-soft)' }}
        >
          <span className="truncate max-w-[60%]">
            {c.blueprint?.role ?? 'No blueprint'}
          </span>
          <span className="inline-flex items-center gap-2 shrink-0">
            {c.cvUrl && (
              <span className="inline-flex items-center gap-0.5" style={{ color: 'var(--atelier-sage)' }}>
                <FileCheck2 className="h-2.5 w-2.5" /> CV
              </span>
            )}
            {daysInStage != null && <span className="atelier-numeric">{daysInStage}d</span>}
          </span>
        </footer>
      </div>
    </article>
  );
}

/** Days since the candidate entered the current stage (best-effort from available timestamps). */
function stageAgeDays(c: CandidateScreening): number | null {
  const ref = c.completedAt ?? c.invitedAt ?? c.createdAt ?? null;
  if (!ref) return null;
  const ms = Date.now() - new Date(ref).getTime();
  if (Number.isNaN(ms) || ms < 0) return null;
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}
