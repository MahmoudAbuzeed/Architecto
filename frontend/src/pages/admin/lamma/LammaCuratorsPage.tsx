import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PageHeader } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { LammaUser } from '@/types/lamma';
import type { CuratorApplication } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { PlayerPicker } from '@/components/admin/lamma/PlayerPicker';
import { ListFooter, Spinner, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

type Assigning = { kind: 'curator' | 'editor' } | null;

/**
 * Curators pick quizzes in one subcategory; editors pick and feature in a
 * whole category. Admins hold both rights everywhere.
 */
export default function LammaCuratorsPage() {
  const assignments = useAsyncData((s) => lammaOpsService.assignments(s), [], { cacheKey: lammaKey('assignments') });
  const categories = useAsyncData((s) => lammaQuizService.categories(s), [], { cacheKey: lammaKey('categories') });
  const applications = usePagedList<CuratorApplication>(
    (page, signal) => lammaOpsService.applications({ page }, signal),
    [],
    { cacheKey: lammaKey('curator-applications') },
  );
  const { ask, dialog } = useAction();
  const [assigning, setAssigning] = useState<Assigning>(null);
  const [player, setPlayer] = useState<LammaUser | null>(null);
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = () => void assignments.refetch();

  const removeCurator = (subcategoryId: string, name: string) =>
    ask({
      title: `Remove the curator of ${name}?`,
      confirmLabel: 'Remove',
      destructive: true,
      run: async () => {
        await lammaOpsService.removeCurator(subcategoryId);
        reload();
      },
    });

  const removeEditor = (userId: string, categoryId: string, name: string) =>
    ask({
      title: `Remove this editor of ${name}?`,
      confirmLabel: 'Remove',
      destructive: true,
      run: async () => {
        await lammaOpsService.removeEditor(userId, categoryId);
        reload();
      },
    });

  const submit = async () => {
    if (!assigning || !player || !target) return;
    setBusy(true);
    try {
      if (assigning.kind === 'curator') await lammaOpsService.assignCurator(player.id, target);
      else await lammaOpsService.assignEditor(player.id, target);
      toast.success(assigning.kind === 'curator' ? 'Curator assigned' : 'Editor assigned');
      setAssigning(null);
      setPlayer(null);
      setTarget('');
      reload();
    } catch {
      // shown by the client
    } finally {
      setBusy(false);
    }
  };

  const a = assignments.data;
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Curators and editors"
        description="Players trusted to pick quizzes: a curator for one subcategory, an editor for a whole category."
      />
      {!a && assignments.isLoading && <Spinner />}
      {a && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Curators</h3>
              <Button size="sm" variant="outline" onClick={() => setAssigning({ kind: 'curator' })}>
                <Plus className="h-3.5 w-3.5" /> Assign
              </Button>
            </div>
            {a.curators.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
            <ul className="divide-y divide-border text-sm">
              {a.curators.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2">
                  <div className="flex-1 min-w-0">
                    <UserLink user={c.user} />
                    <div className="text-xs text-muted-foreground">
                      {c.subcategory.category.nameEn} › {c.subcategory.nameEn} · since {fmtDate(c.since, false)}
                    </div>
                  </div>
                  <Button size="icon-sm" variant="ghost" onClick={() => removeCurator(c.subcategory.id, c.subcategory.nameEn)}>
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Editors</h3>
              <Button size="sm" variant="outline" onClick={() => setAssigning({ kind: 'editor' })}>
                <Plus className="h-3.5 w-3.5" /> Assign
              </Button>
            </div>
            {a.editors.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
            <ul className="divide-y divide-border text-sm">
              {a.editors.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2">
                  <div className="flex-1 min-w-0">
                    <UserLink user={e.user} />
                    <div className="text-xs text-muted-foreground">
                      {e.category.nameEn} · since {fmtDate(e.since, false)}
                    </div>
                  </div>
                  <Button size="icon-sm" variant="ghost" onClick={() => removeEditor(e.user.id, e.category.id, e.category.nameEn)}>
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <Card className="p-5 space-y-3">
        <h3 className="text-base font-semibold">Applications</h3>
        <ul className="divide-y divide-border text-sm">
          {applications.items.map((app) => (
            <li key={app.id} className="py-2 space-y-0.5">
              <div>
                {app.userId ? (
                  <UserLink user={{ id: app.userId, name: app.user?.name ?? app.userId, username: app.user?.username }} />
                ) : (
                  '—'
                )}{' '}
                <span className="text-xs text-muted-foreground">· {fmtDate(app.createdAt)}</span>
              </div>
              {app.metadata && (
                <pre className="text-xs text-muted-foreground whitespace-pre-wrap" dir="auto">
                  {JSON.stringify(app.metadata, null, 1)}
                </pre>
              )}
            </li>
          ))}
        </ul>
        <ListFooter list={applications} empty="No applications." placement="stack" />
      </Card>

      <Dialog open={!!assigning} onOpenChange={(o) => !o && !busy && setAssigning(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign {assigning?.kind === 'curator' ? 'a curator' : 'an editor'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Player</Label>
              <PlayerPicker value={player} onChange={setPlayer} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assign-target">{assigning?.kind === 'curator' ? 'Subcategory' : 'Category'}</Label>
              <select
                id="assign-target"
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="">Choose…</option>
                {(categories.data ?? []).map((c) =>
                  assigning?.kind === 'curator' ? (
                    <optgroup key={c.id} label={c.nameEn}>
                      {(c.subcategories ?? []).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nameEn} · {s.nameAr}
                        </option>
                      ))}
                    </optgroup>
                  ) : (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} · {c.nameAr}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssigning(null)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={!player || !target || busy}>
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {dialog}
    </div>
  );
}
