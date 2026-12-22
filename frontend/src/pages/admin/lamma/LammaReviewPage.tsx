import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Eye, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { PickType, ReviewQueueItem } from '@/types/lamma';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { useAction } from '@/components/admin/lamma/useAction';
import { QuizReviewDialog, ReviewNotesView } from '@/components/admin/lamma/QuizReviewDialog';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { coverUrl, fmtDate, formatLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const PICK_LABEL: Record<PickType, string> = {
  CURATOR: 'Curator pick',
  EDITOR: 'Editor pick',
  FEATURED: 'Featured',
};

/**
 * Players' packs waiting for an admin before they go public. Approving lists
 * the pack (LAB); declining sends it back to its author with the reason.
 */
export default function LammaReviewPage() {
  const list = usePagedList<ReviewQueueItem>(
    (page, signal) => lammaService.reviewQueue({ page }, signal),
    [],
    { cacheKey: lammaKey('review-queue') },
  );
  const [reading, setReading] = useState<ReviewQueueItem | null>(null);
  const { ask, dialog } = useAction();
  const navigate = useNavigate();

  const done = (q: ReviewQueueItem, message: string) => {
    list.remove(q.id);
    setReading((r) => (r?.id === q.id ? null : r));
    toast.success(message);
  };

  const approve = async (q: ReviewQueueItem, pick?: PickType) => {
    await ask({
      title: pick ? `Approve as ${PICK_LABEL[pick]}?` : 'Approve this pack?',
      description: (
        <>
          <bdi>{q.title}</bdi> becomes public{pick ? ` and is marked ${PICK_LABEL[pick]}` : ''}. Its
          author is told it was approved.
        </>
      ),
      confirmLabel: 'Approve',
      run: async () => {
        await lammaService.setQuizStatus(q.id, 'LAB');
        if (pick) await lammaQuizService.addPick(q.id, pick);
        done(q, 'Approved');
      },
    });
  };

  const decline = (q: ReviewQueueItem) =>
    ask({
      title: 'Decline this pack?',
      description: (
        <>
          <bdi>{q.title}</bdi> goes back to its author as private. They see the reason, can fix the
          pack and send it again.
        </>
      ),
      reason: 'required',
      reasonLabel: 'What the author should fix',
      confirmLabel: 'Decline',
      destructive: true,
      run: async (reason) => {
        await lammaService.setQuizStatus(q.id, 'PRIVATE', reason);
        done(q, 'Declined');
      },
    });

  const hide = (q: ReviewQueueItem, status: 'UNLISTED' | 'REMOVED') =>
    ask({
      title: status === 'REMOVED' ? 'Remove this pack?' : 'Unlist this pack?',
      description:
        status === 'REMOVED'
          ? 'Nobody can play it any more, its author included.'
          : 'It stays playable by link but is never listed or suggested.',
      reason: 'required',
      confirmLabel: status === 'REMOVED' ? 'Remove' : 'Unlist',
      destructive: true,
      run: async (reason) => {
        await lammaService.setQuizStatus(q.id, status, reason);
        done(q, status === 'REMOVED' ? 'Removed' : 'Unlisted');
      },
    });

  const actions = (q: ReviewQueueItem, inDialog = false) => (
    <>
      {!inDialog && (
        <Button size="sm" variant="ghost" onClick={() => setReading(q)}>
          <Eye className="h-3.5 w-3.5" /> Read
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        onClick={() => navigate(`/admin/lamma/quizzes/${encodeURIComponent(q.id)}/edit`)}
      >
        <Pencil className="h-3.5 w-3.5" /> Edit
      </Button>
      <Button size="sm" variant="outline" onClick={() => decline(q)}>
        <X className="h-3.5 w-3.5" /> Decline
      </Button>
      <div className="inline-flex">
        <Button size="sm" className="rounded-e-none" onClick={() => approve(q)}>
          <Check className="h-3.5 w-3.5" /> Approve
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="rounded-s-none border-s border-primary-foreground/20 px-2" aria-label="More approval choices">
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(Object.keys(PICK_LABEL) as PickType[]).map((p) => (
              <DropdownMenuItem key={p} onSelect={() => approve(q, p)}>
                Approve as {PICK_LABEL[p]}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => hide(q, 'UNLISTED')}>Unlist…</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onSelect={() => hide(q, 'REMOVED')}>
              Remove…
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Packs to review"
        description="Every pack a player publishes for everyone waits here. The AI's pre-review is advice only; nothing goes public until an admin approves it."
      />
      <div className="space-y-3">
        {list.items.map((q) => (
          <Card key={q.id} className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <button
                type="button"
                className="flex gap-3 text-start min-w-0 flex-1"
                onClick={() => setReading(q)}
              >
                {q.coverMediaId ? (
                  <img
                    src={coverUrl(q.coverMediaId)}
                    alt=""
                    className="h-16 w-16 shrink-0 rounded-md object-cover border border-border"
                  />
                ) : (
                  <div className="h-16 w-16 shrink-0 rounded-md bg-muted" />
                )}
                <div className="min-w-0 space-y-1">
                  <div className="font-semibold truncate" dir="auto" lang={q.lang}>
                    {q.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatLabel(q.format)} · {q.itemCount} items · {q.lang} · v{q.publishedVersion} ·
                    sent {fmtDate(q.updatedAt)}
                  </div>
                  <div className="text-xs">
                    by <UserLink user={q.author} />
                    {q.author.trustLevel !== undefined && (
                      <span className="text-muted-foreground"> · trust {q.author.trustLevel}</span>
                    )}
                  </div>
                </div>
              </button>
              <div className="md:w-72 shrink-0">
                <ReviewNotesView notes={q.reviewNotes} compact />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap justify-end gap-2">{actions(q)}</div>
          </Card>
        ))}
        <ListFooter list={list} empty="No packs are waiting. Players' public packs will show up here." placement="stack" />
      </div>
      <QuizReviewDialog
        quizId={reading?.id ?? null}
        fallbackTitle={reading?.title}
        onClose={() => setReading(null)}
        actions={() => (reading ? actions(reading, true) : null)}
      />
      {dialog}
    </div>
  );
}
