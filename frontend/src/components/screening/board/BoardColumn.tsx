import { useDroppable } from '@dnd-kit/core';
import type { CandidateScreening } from '@/services/screening.service';
import { BoardCard } from './BoardCard';
import type { BoardColumnDef } from './columns';

type Props = {
  column: BoardColumnDef;
  candidates: CandidateScreening[];
  draggingId: string | null;
  onOpenDossier: (id: string) => void;
};

export function BoardColumn({ column, candidates, draggingId, onOpenDossier }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.key, data: { columnKey: column.key } });
  const Icon = column.Icon;

  return (
    <section
      className="flex flex-col min-w-[260px] w-[280px] shrink-0 rounded-sm border bg-[var(--atelier-parchment-2)]"
      style={{
        borderColor: isOver ? 'var(--atelier-ink-soft)' : 'var(--atelier-rule)',
        boxShadow: isOver ? '0 0 0 2px var(--atelier-ink-soft) inset' : undefined,
        transition: 'box-shadow 120ms ease, border-color 120ms ease',
      }}
    >
      {/* Header */}
      <header
        className={`flex items-center justify-between gap-2 px-3 py-2.5 border-b atelier-tint-${column.tone}`}
        style={{ borderColor: 'var(--atelier-rule)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <div className="min-w-0">
            <h3 className="font-semibold text-[12.5px] uppercase tracking-wide leading-tight truncate">
              {column.label}
            </h3>
            <p className="text-[10.5px] opacity-75 truncate">{column.description}</p>
          </div>
        </div>
        <span
          className="atelier-numeric text-[12px] font-semibold px-2 py-0.5 rounded-sm bg-[var(--atelier-parchment)] border"
          style={{ borderColor: 'var(--atelier-rule)' }}
        >
          {candidates.length}
        </span>
      </header>

      {/* Drop area + cards */}
      <div
        ref={setNodeRef}
        className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[200px]"
        style={{ maxHeight: 'calc(100vh - 280px)' }}
      >
        {candidates.length === 0 ? (
          <div
            className="text-center text-[11px] italic py-6"
            style={{ color: 'var(--atelier-ink-soft)' }}
          >
            Drop a candidate here
          </div>
        ) : (
          candidates.map((c) => (
            <BoardCard
              key={c.id}
              candidate={c}
              onOpen={onOpenDossier}
              isDragging={draggingId === c.id}
            />
          ))
        )}
      </div>
    </section>
  );
}
