import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Crown, Eye, MessageSquare, Pencil, RotateCcw, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PageHeader, StatGrid, StatCell, StatusChip } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { PickType, QuizDoc } from '@/types/lamma';
import { useAction } from '@/components/admin/lamma/useAction';
import { QuizDocView } from '@/components/admin/lamma/QuizDocView';
import { ReviewNotesView } from '@/components/admin/lamma/QuizReviewDialog';
import { PremiumChip, QuizStatusChip, SourceChip, Spinner, UserLink } from '@/components/admin/lamma/ui';
import { coverUrl, fmtDate, formatLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const PICKS: Array<[PickType, string]> = [
  ['CURATOR', 'Curator pick'],
  ['EDITOR', 'Editor pick'],
  ['FEATURED', 'Featured'],
];

export default function LammaQuizDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const detail = useAsyncData((s) => lammaQuizService.detail(id, s), [id], { cacheKey: lammaKey('quiz', id) });
  const { ask, dialog } = useAction();
  const [viewing, setViewing] = useState<{ version: number; doc: QuizDoc } | null>(null);

  const q = detail.data;
  if (detail.isLoading && !q) return <Spinner />;
  if (!q) {
    return (
      <div className="space-y-3">
        <BackLink />
        <p className="text-sm text-muted-foreground">This quiz was not found.</p>
      </div>
    );
  }

  const reload = () => void detail.refetch();
  const hasPick = (t: PickType) => q.picks.some((p) => p.type === t);
  const listed = ['LAB', 'CURATOR_PICK', 'EDITOR_PICK', 'FEATURED'].includes(q.status);

  const setStatus = (status: 'LAB' | 'PRIVATE' | 'UNLISTED' | 'REMOVED') => {
    const copy = {
      LAB: { title: 'List this quiz for everyone?', label: 'List', reason: undefined },
      PRIVATE: {
        title: 'Send it back to its author as private?',
        label: 'Make private',
        reason: 'required' as const,
      },
      UNLISTED: { title: 'Unlist this quiz?', label: 'Unlist', reason: 'required' as const },
      REMOVED: { title: 'Remove this quiz?', label: 'Remove', reason: 'required' as const },
    }[status];
    return ask({
      title: copy.title,
      description:
        status === 'REMOVED'
          ? 'Nobody can play it any more, its author included.'
          : status === 'UNLISTED'
            ? 'It stays playable by link but is never listed or suggested.'
            : status === 'PRIVATE'
              ? 'Its author sees the reason and can play it in their own rooms.'
              : q.status === 'REVIEW'
                ? 'Its author is told it was approved.'
                : undefined,
      reason: copy.reason,
      confirmLabel: copy.label,
      destructive: status === 'REMOVED',
      run: async (reason) => {
        await lammaService.setQuizStatus(q.id, status, reason);
        toast.success('Status changed');
        reload();
      },
    });
  };

  const togglePick = async (type: PickType) => {
    if (hasPick(type)) await lammaQuizService.removePick(q.id, type);
    else await lammaQuizService.addPick(q.id, type);
    reload();
  };

  const setPremium = (premium: boolean) =>
    ask({
      title: premium ? 'Make this pack premium?' : 'Open this pack to everyone?',
      description: premium
        ? 'Everyone still sees it, marked premium. Only a plan with premium packs plays it alone; in a room, the host’s plan opens it for everyone there. It is never the Daily quiz or a random pick.'
        : 'Every player can play it again, whatever their plan.',
      confirmLabel: premium ? 'Make premium' : 'Open to everyone',
      run: async () => {
        await lammaQuizService.setPremium(q.id, premium);
        toast.success(premium ? 'The pack is premium' : 'The pack is open to everyone');
        reload();
      },
    });

  const view = async (version: number) => {
    const v = await lammaQuizService.version(q.id, version);
    setViewing({ version, doc: v.doc });
  };

  const restore = (version: number) =>
    ask({
      title: `Restore version ${version} into the draft?`,
      description: 'The current draft is replaced; the live version stays until you publish again.',
      confirmLabel: 'Restore',
      run: async () => {
        await lammaQuizService.restore(q.id, version);
        toast.success(`Version ${version} is in the draft`);
        navigate(`/admin/lamma/quizzes/${encodeURIComponent(q.id)}/edit`);
      },
    });

  const rating = q.ratingCount ? (q.ratingSum / q.ratingCount).toFixed(1) : '—';

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        eyebrow={`${formatLabel(q.format)} · ${q.lang}`}
        title={q.title}
        description={q.description ?? undefined}
        actions={
          q.readOnly ? undefined : (
            <Button asChild>
              <Link to={`/admin/lamma/quizzes/${encodeURIComponent(q.id)}/edit`}>
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            </Button>
          )
        }
      />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <QuizStatusChip status={q.status} />
        <SourceChip source={q.source} />
        {q.isPremium && <PremiumChip />}
        <span className="text-muted-foreground">
          by <UserLink user={q.author} /> · created {fmtDate(q.createdAt)} · changed {fmtDate(q.updatedAt)}
        </span>
      </div>
      {q.readOnly && (
        <Card className="p-4 text-sm">
          This quiz comes from <span className="font-mono">content/catalog/{q.catalogSlug}/quiz.json</span> in
          lamma-backend. Edit that file: changes made here would be overwritten on the next deploy. Its status, picks
          and premium mark can still be changed here, and its questions are fixed, taken out or sent to another pack
          on the{' '}
          <Link className="underline" to={`/admin/lamma/questions?quizId=${encodeURIComponent(q.id)}`}>
            Questions page
          </Link>
          .
        </Card>
      )}

      <StatGrid cols={5}>
        <StatCell label="Plays" value={q.plays} />
        <StatCell label="Items" value={q.itemCount} />
        <StatCell label="Ratings" value={q.ratingCount} caption={`average ${rating}`} />
        <StatCell label="Open reports" value={q.openReports} highlight={q.openReports > 0} />
        <StatCell label="Live version" value={q.publishedVersion} />
      </StatGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">Status</h3>
          <div className="flex flex-wrap gap-2">
            {!listed && q.publishedVersion > 0 && (
              <Button size="sm" onClick={() => setStatus('LAB')}>
                {q.status === 'REVIEW' ? 'Approve' : 'List'}
              </Button>
            )}
            {(q.status === 'REVIEW' || q.status === 'LAB') && q.source === 'community' && (
              <Button size="sm" variant="outline" onClick={() => setStatus('PRIVATE')}>
                {q.status === 'REVIEW' ? 'Decline…' : 'Make private…'}
              </Button>
            )}
            {q.status !== 'UNLISTED' && q.status !== 'REMOVED' && q.publishedVersion > 0 && (
              <Button size="sm" variant="outline" onClick={() => setStatus('UNLISTED')}>
                Unlist…
              </Button>
            )}
            {q.status !== 'REMOVED' && (
              <Button size="sm" variant="destructive" onClick={() => setStatus('REMOVED')}>
                Remove…
              </Button>
            )}
          </div>
          <h4 className="text-sm font-medium pt-2">Picks</h4>
          <div className="flex flex-wrap gap-2">
            {PICKS.map(([type, label]) => (
              <Button
                key={type}
                size="sm"
                variant={hasPick(type) ? 'default' : 'outline'}
                disabled={!listed}
                onClick={() => void togglePick(type)}
              >
                {hasPick(type) ? <X className="h-3.5 w-3.5" /> : <Star className="h-3.5 w-3.5" />}
                {label}
              </Button>
            ))}
          </div>
          {!listed && <p className="text-xs text-muted-foreground">A quiz is picked once it is listed.</p>}
          <h4 className="text-sm font-medium pt-2">Premium</h4>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={q.status === 'REMOVED'}
              onClick={() => setPremium(!q.isPremium)}
            >
              <Crown className="h-3.5 w-3.5" />
              {q.isPremium ? 'Open to everyone…' : 'Make premium…'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {q.isPremium
              ? 'Played with a plan that has premium packs. Everyone sees it listed, with a lock.'
              : 'Every player can play it.'}
          </p>
          {q.picks.length > 0 && (
            <ul className="text-xs text-muted-foreground space-y-0.5">
              {q.picks.map((p, i) => (
                <li key={i}>
                  {p.type.toLowerCase()} by {p.user?.name ?? '—'} · {fmtDate(p.createdAt)}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">Versions</h3>
          <ul className="divide-y divide-border text-sm">
            {q.versions.map((v) => (
              <li key={v.version} className="flex items-center gap-2 py-1.5">
                <span className="font-medium">v{v.version}</span>
                <span className="text-xs text-muted-foreground flex-1">
                  {v.version === q.draftVersion
                    ? 'draft'
                    : v.version === q.publishedVersion
                      ? `live · ${fmtDate(v.publishedAt)}`
                      : v.publishedAt
                        ? fmtDate(v.publishedAt)
                        : 'never published'}{' '}
                  · {v.itemCount} items
                </span>
                {v.version !== q.draftVersion && (
                  <>
                    <Button size="icon-xs" variant="ghost" title="Read" onClick={() => void view(v.version)}>
                      <Eye />
                    </Button>
                    {!q.readOnly && (
                      <Button size="icon-xs" variant="ghost" title="Restore into the draft" onClick={() => restore(v.version)}>
                        <RotateCcw />
                      </Button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">Around it</h3>
          <div className="flex flex-col gap-2 text-sm">
            <Link className="inline-flex items-center gap-1.5 hover:underline" to={`/admin/lamma/comments?quizId=${encodeURIComponent(q.id)}`}>
              <MessageSquare className="h-3.5 w-3.5" /> Comments on it
            </Link>
            <Link className="hover:underline" to={`/admin/lamma/reports`}>
              Reports ({q.openReports} open)
            </Link>
            {q.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {q.tags.map((t) => (
                  <StatusChip key={t} className="normal-case">
                    {t}
                  </StatusChip>
                ))}
              </div>
            )}
          </div>
          {q.reviewNotes && (
            <div className="pt-2">
              <div className="text-xs text-muted-foreground mb-1">AI pre-review</div>
              <ReviewNotesView notes={q.reviewNotes} />
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-3">
          {q.coverMediaId && (
            <img src={coverUrl(q.coverMediaId)} alt="Cover" className="h-14 w-14 rounded-md object-cover border border-border" />
          )}
          <h3 className="text-base font-semibold">The live version, answers included</h3>
        </div>
        {q.doc ? (
          <QuizDocView doc={q.doc} lang={q.lang} />
        ) : (
          <p className="text-sm text-muted-foreground">Not published yet.</p>
        )}
      </Card>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Version {viewing?.version}</DialogTitle>
          </DialogHeader>
          {viewing && <QuizDocView doc={viewing.doc} lang={q.lang} />}
        </DialogContent>
      </Dialog>
      {dialog}
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/admin/lamma/quizzes" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-3 w-3" /> Quizzes
    </Link>
  );
}
