import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScreening } from './screening-context';
import { NewBlueprintDialog } from '@/components/screening/dialogs/NewBlueprintDialog';
import { Plus, Users, ArrowUpRight } from 'lucide-react';

export default function BlueprintsListPage() {
  const ctx = useScreening();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <section className="atelier-rise">
      <header className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Blueprints</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Reusable interview templates per role and seniority.
          </p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="atelier-btn-ochre px-3 py-1.5 rounded-md text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" /> Blueprint
        </button>
      </header>

      {ctx.blueprints.length === 0 ? (
        <p className="text-center py-16 text-sm text-muted-foreground border-y border-border">
          No blueprints yet. Create your first one.
        </p>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {ctx.blueprints.map((bp, i) => {
            const candCount = bp._count?.screenings ?? 0;
            return (
              <li key={bp.id} className="atelier-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <Link
                  to={`/enterprise/screening/blueprints/${bp.id}`}
                  className="atelier-lift block px-5 py-5 rounded-sm"
                  style={{ borderTop: '2px solid var(--atelier-ochre)' }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span
                      className="atelier-smallcaps text-[10px]"
                      style={{ color: 'var(--atelier-ink-soft)' }}
                    >
                      {bp.industry} · {bp.level}
                    </span>
                    <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--atelier-ink-soft)' }} />
                  </div>
                  <h3
                    className="atelier-display text-xl mb-1"
                    style={{ fontWeight: 500, color: 'var(--atelier-ink)', lineHeight: 1.15 }}
                  >
                    {bp.title}
                  </h3>
                  <p className="text-sm italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
                    {bp.role}
                  </p>
                  <div className="flex items-center justify-between pt-4 mt-4" style={{ borderTop: '1px solid var(--atelier-rule)' }}>
                    <span
                      className="inline-flex items-center gap-1 text-[11px]"
                      style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-sans)' }}
                    >
                      <Users className="h-3 w-3" />
                      <span className="atelier-numeric">{candCount}</span>
                      candidate{candCount === 1 ? '' : 's'}
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-widest"
                      style={{
                        color: bp.jobDescription ? 'var(--atelier-sage)' : 'var(--atelier-ink-soft)',
                        fontFamily: 'var(--font-sans)', letterSpacing: '0.16em',
                      }}
                    >
                      {bp.screeningMode === 'QUIZ_THEN_CHAT' ? 'Quiz → Chat' : bp.screeningMode === 'CHAT' ? 'Live Chat' : 'Quiz'}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <NewBlueprintDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        teamId={ctx.teamId!}
        tracks={ctx.tracks}
        onCreated={(bp) => ctx.setBlueprints((prev) => [bp, ...prev])}
      />
    </section>
  );
}
