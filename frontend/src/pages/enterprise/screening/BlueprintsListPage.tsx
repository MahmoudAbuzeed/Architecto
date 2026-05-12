import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScreening } from './screening-context';
import { NewBlueprintDialog } from '@/components/screening/dialogs/NewBlueprintDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Users, ArrowUpRight, Trash2, Loader2 } from 'lucide-react';
import { screeningService, type InterviewBlueprint } from '@/services/screening.service';
import axios from 'axios';

export default function BlueprintsListPage() {
  const ctx = useScreening();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InterviewBlueprint | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!deleteTarget || !ctx.teamId) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await screeningService.deleteBlueprint(ctx.teamId, deleteTarget.id);
      ctx.setBlueprints((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      const msg =
        axios.isAxiosError(err) && typeof err.response?.data?.message === 'string'
          ? err.response.data.message
          : 'Failed to delete blueprint.';
      setDeleteError(msg);
    } finally {
      setIsDeleting(false);
    }
  }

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
              <li
                key={bp.id}
                className="atelier-rise relative"
                style={{ animationDelay: `${i * 60}ms` }}
              >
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
                    <ArrowUpRight className="h-4 w-4" style={{ color: 'var(--atelier-ink-soft)', marginRight: 24 }} />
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
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(bp);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  aria-label={`Delete ${bp.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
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

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete blueprint?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>"{deleteTarget?.title}"</strong>.
              Blueprints with batches or candidates can't be deleted — remove those first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p className="text-sm text-destructive border border-destructive/40 bg-destructive/5 rounded px-3 py-2">
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
            >
              {isDeleting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              Delete blueprint
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
