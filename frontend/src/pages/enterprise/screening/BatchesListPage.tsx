import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScreening } from './screening-context';
import { NewBatchDialog } from '@/components/screening/dialogs/NewBatchDialog';
import { Plus, Calendar, Users, ArrowUpRight } from 'lucide-react';

const BATCH_STATUS: Record<string, { label: string; tone: 'ink' | 'ochre' | 'sage' | 'rust' }> = {
  DRAFT:        { label: 'Draft',        tone: 'ink' },
  CV_REVIEW:    { label: 'CV Review',    tone: 'ochre' },
  INTERVIEWING: { label: 'Interviewing', tone: 'ochre' },
  EVALUATING:   { label: 'Evaluating',   tone: 'ochre' },
  COMPLETED:    { label: 'Completed',    tone: 'sage' },
};

export default function BatchesListPage() {
  const ctx = useScreening();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <section className="atelier-rise">
      <header className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Batches</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Hire in cohorts — bulk CV upload, interviewing, evaluation.
          </p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          disabled={ctx.blueprints.length === 0}
          className="atelier-btn-ochre px-3 py-1.5 rounded-md text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Batch
        </button>
      </header>

      {ctx.batches.length === 0 ? (
        <p className="text-center py-16 text-sm text-muted-foreground border-y border-border">
          {ctx.blueprints.length === 0 ? 'Create a blueprint first.' : 'No batches yet.'}
        </p>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {ctx.batches.map((b, i) => {
            const cfg = BATCH_STATUS[b.status] ?? { label: b.status, tone: 'ink' as const };
            const candCount = b._count?.candidates ?? 0;
            return (
              <li key={b.id} className="atelier-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <Link
                  to={`/enterprise/screening/batches/${b.id}`}
                  className="atelier-lift block px-5 py-5 rounded-sm relative"
                >
                  <span
                    className="absolute top-4 right-4 w-2 h-2 rounded-full"
                    style={{ background: `var(--atelier-${cfg.tone})` }}
                    aria-hidden
                  />
                  <div className="flex items-start justify-between mb-3">
                    <span className="atelier-smallcaps text-[10px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                      {cfg.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--atelier-ink-soft)', marginLeft: 16 }} />
                  </div>
                  <h3
                    className="atelier-display text-xl mb-1"
                    style={{ fontWeight: 500, color: 'var(--atelier-ink)', lineHeight: 1.15 }}
                  >
                    {b.title}
                  </h3>
                  {b.blueprint && (
                    <p className="text-sm italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
                      {b.blueprint.role} · {b.blueprint.industry}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-3 pt-4 mt-4" style={{ borderTop: '1px solid var(--atelier-rule)' }}>
                    <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                      <Users className="h-3 w-3" />
                      <span className="atelier-numeric">{candCount}</span>
                    </span>
                    {b.deadline && (
                      <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                        <Calendar className="h-3 w-3" />
                        <span className="atelier-numeric">
                          {new Date(b.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <NewBatchDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        teamId={ctx.teamId!}
        blueprints={ctx.blueprints}
        onCreated={(batch) => ctx.setBatches((prev) => [batch, ...prev])}
      />
    </section>
  );
}
