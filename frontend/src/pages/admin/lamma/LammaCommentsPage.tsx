import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterBar, PageHeader, StatusChip } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import type { AdminComment } from '@/types/lamma-ops';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { useAction } from '@/components/admin/lamma/useAction';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

export default function LammaCommentsPage() {
  const [params, setParams] = useSearchParams();
  const quizId = params.get('quizId') ?? '';
  const userId = params.get('userId') ?? '';
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [deleted, setDeleted] = useState(false);
  const { ask, dialog } = useAction();

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = usePagedList<AdminComment>(
    (page, signal) => lammaOpsService.comments({ quizId, userId, q, deleted, page }, signal),
    [quizId, userId, q, deleted],
    { cacheKey: lammaKey('comments', quizId, userId, q, deleted) },
  );

  const clear = (key: string) => {
    const next = new URLSearchParams(params);
    next.delete(key);
    setParams(next, { replace: true });
  };

  const remove = (c: AdminComment) =>
    ask({
      title: 'Delete this comment?',
      description: 'It disappears for everyone.',
      confirmLabel: 'Delete',
      destructive: true,
      run: async () => {
        await lammaOpsService.deleteComment(c.id);
        if (deleted) list.update(c.id, { deletedAt: new Date().toISOString() });
        else list.remove(c.id);
        toast.success('Deleted');
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Lamma" title="Comments" description="What players write under quizzes." />
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Search the text">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={deleted} onChange={(e) => setDeleted(e.target.checked)} />
          Show deleted
        </label>
      </FilterBar>
      {(quizId || userId) && (
        <div className="flex gap-2">
          {quizId && (
            <Button size="sm" variant="outline" onClick={() => clear('quizId')}>
              One quiz <X className="h-3 w-3" />
            </Button>
          )}
          {userId && (
            <Button size="sm" variant="outline" onClick={() => clear('userId')}>
              One player <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      )}
      <div className="space-y-2">
        {list.items.map((c) => (
          <Card key={c.id} className="p-4 flex gap-3 items-start">
            <div className="flex-1 min-w-0 space-y-1">
              <p dir="auto" className={c.deletedAt ? 'line-through text-muted-foreground' : undefined}>
                {c.body}
              </p>
              <div className="text-xs text-muted-foreground">
                <UserLink user={c.user} /> on{' '}
                <Link to={`/admin/lamma/quizzes/${encodeURIComponent(c.quiz.id)}`} className="hover:underline" dir="auto">
                  {c.quiz.title}
                </Link>{' '}
                · {fmtDate(c.createdAt)}
                {c.parentId && ' · reply'}
              </div>
            </div>
            {c.deletedAt ? (
              <StatusChip tone="red" className="normal-case">
                deleted
              </StatusChip>
            ) : (
              <Button size="icon-sm" variant="ghost" title="Delete" onClick={() => remove(c)}>
                <Trash2 className="text-destructive" />
              </Button>
            )}
          </Card>
        ))}
        <ListFooter list={list} empty="No comments match." placement="stack" />
      </div>
      {dialog}
    </div>
  );
}
