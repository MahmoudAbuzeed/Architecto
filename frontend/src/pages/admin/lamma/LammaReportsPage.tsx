import { useState } from 'react';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterPills, PageHeader, StatusChip } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import type { Report, ReportAction, ReportStatus } from '@/types/lamma';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { useAction, type ActionOptions } from '@/components/admin/lamma/useAction';
import { QuizReviewDialog } from '@/components/admin/lamma/QuizReviewDialog';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const NOTE_MAX = 300;

/** Whose account `warn_user` and `ban_user` act on; the server acts on nobody for a room or a mode. */
const OWNER_LABEL: Partial<Record<Report['targetType'], string>> = {
  QUIZ: 'author',
  COMMENT: 'commenter',
  USER: 'player',
};

const banPrefill = (r: Report) => {
  const text = `Reported for ${r.reason}${r.details ? `: ${r.details}` : ''}`;
  return text.length > NOTE_MAX ? `${text.slice(0, NOTE_MAX - 1)}…` : text;
};

type ReportWithTarget = Report & {
  target?: {
    title?: string | null;
    body?: string | null;
    status?: string | null;
    user?: { id: string; name: string; username: string | null } | null;
  } | null;
};

export default function LammaReportsPage() {
  const [status, setStatus] = useState<ReportStatus>('OPEN');
  const list = usePagedList<ReportWithTarget>(
    (page, signal) => lammaService.reports({ status, page }, signal),
    [status],
    { cacheKey: lammaKey('reports', status) },
  );
  const [reading, setReading] = useState<ReportWithTarget | null>(null);
  const { ask, dialog } = useAction();

  const resolve = async (r: Report, action: ReportAction, note?: string) => {
    await lammaService.resolveReport(r.id, action, note);
    list.remove(r.id);
    setReading((x) => (x?.id === r.id ? null : x));
    toast.success(action === 'dismiss' ? 'Dismissed' : 'Done');
  };

  const confirm = (r: Report, action: Exclude<ReportAction, 'dismiss'>) => {
    const auditNote: Pick<ActionOptions, 'reason' | 'reasonLabel' | 'maxLength'> = {
      reason: 'optional',
      reasonLabel: 'Note for the audit log',
      maxLength: NOTE_MAX,
    };
    const spec: Record<Exclude<ReportAction, 'dismiss'>, ActionOptions> = {
      unlist: {
        title: 'Unlist the reported quiz?',
        description: 'It is hidden from every list and search.',
        confirmLabel: 'Unlist',
        ...auditNote,
      },
      remove: {
        title: 'Remove the reported quiz?',
        description: 'It is removed for everyone, including its author.',
        confirmLabel: 'Remove',
        destructive: true,
        ...auditNote,
      },
      delete_comment: {
        title: 'Delete the reported comment?',
        description: 'The comment disappears for everyone.',
        confirmLabel: 'Delete comment',
        destructive: true,
        ...auditNote,
      },
      warn_user: {
        title: `Warn the ${OWNER_LABEL[r.targetType] ?? 'player'}?`,
        description:
          'The app shows the warning until they tap “I understand”, and it stays on their record (Moderation page). Nothing else changes.',
        confirmLabel: 'Warn',
        reason: 'required',
        reasonLabel: 'What they did (shown to the player)',
        defaultReason: banPrefill(r),
        maxLength: NOTE_MAX,
      },
      ban_user: {
        title: `Block the ${OWNER_LABEL[r.targetType] ?? 'player'}?`,
        description:
          'They are signed out on every phone at once and cannot sign in, or make a new account with the same email, phone, Google or Apple account, until an admin unblocks them on the Moderation page. The reason is shown to the player.',
        confirmLabel: 'Block',
        destructive: true,
        reason: 'required',
        reasonLabel: 'Why (shown to the player)',
        defaultReason: banPrefill(r),
        maxLength: NOTE_MAX,
      },
    };
    return ask({ ...spec[action], run: (note) => resolve(r, action, note) });
  };

  const actions = (r: ReportWithTarget) =>
    r.status !== 'OPEN' ? null : (
      <>
        <Button size="sm" variant="outline" onClick={() => void resolve(r, 'dismiss')}>
          Dismiss
        </Button>
        {r.targetType === 'QUIZ' && (
          <>
            <Button size="sm" variant="outline" onClick={() => confirm(r, 'unlist')}>
              Unlist…
            </Button>
            <Button size="sm" variant="destructive" onClick={() => confirm(r, 'remove')}>
              Remove…
            </Button>
          </>
        )}
        {r.targetType === 'COMMENT' && (
          <Button size="sm" variant="destructive" onClick={() => confirm(r, 'delete_comment')}>
            Delete comment…
          </Button>
        )}
        {OWNER_LABEL[r.targetType] && (
          <>
            <Button size="sm" variant="outline" onClick={() => confirm(r, 'warn_user')}>
              Warn {OWNER_LABEL[r.targetType]}…
            </Button>
            <Button size="sm" variant="destructive" onClick={() => confirm(r, 'ban_user')}>
              Block {OWNER_LABEL[r.targetType]}…
            </Button>
          </>
        )}
      </>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Reports"
        description="What players reported: quizzes, comments, players, rooms and modes."
        actions={
          <FilterPills<ReportStatus>
            value={status}
            onChange={setStatus}
            options={[
              { value: 'OPEN', label: 'Open' },
              { value: 'ACTIONED', label: 'Actioned' },
              { value: 'DISMISSED', label: 'Dismissed' },
            ]}
          />
        }
      />
      <div className="space-y-3">
        {list.items.map((r) => (
          <Card key={r.id} className="p-4 space-y-3">
            <div className="flex flex-wrap items-start gap-3">
              <StatusChip tone="neutral">{r.targetType.toLowerCase()}</StatusChip>
              <div className="min-w-0 flex-1 space-y-1 text-sm">
                <div className="font-medium" dir="auto">
                  {r.target?.title ?? r.target?.body ?? r.target?.user?.name ?? (
                    <span className="font-mono text-xs text-muted-foreground">{r.targetId}</span>
                  )}
                </div>
                {r.target?.user && r.targetType !== 'USER' && (
                  <div className="text-xs text-muted-foreground">
                    by <UserLink user={r.target.user} />
                  </div>
                )}
                {r.targetType === 'USER' && r.target?.user && (
                  <div className="text-xs">
                    <UserLink user={r.target.user} />
                  </div>
                )}
                <div>
                  <span className="font-semibold">{r.reason}</span>
                  {r.details && (
                    <span dir="auto" className="text-muted-foreground">
                      {' '}
                      — {r.details}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  reported {fmtDate(r.createdAt)}
                  {r.reporter && (
                    <>
                      {' '}
                      by <UserLink user={r.reporter} />
                    </>
                  )}
                </div>
                {r.aiVerdict != null && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-muted-foreground">AI verdict</summary>
                    <pre className="mt-1 max-h-40 overflow-auto rounded bg-muted p-2">
                      {JSON.stringify(r.aiVerdict, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {r.targetType === 'QUIZ' && (
                <Button size="sm" variant="ghost" onClick={() => setReading(r)}>
                  <Eye className="h-3.5 w-3.5" /> Read the quiz
                </Button>
              )}
              {actions(r)}
            </div>
          </Card>
        ))}
        <ListFooter list={list} empty={status === 'OPEN' ? 'No open reports.' : 'None.'} placement="stack" />
      </div>
      <QuizReviewDialog
        quizId={reading?.targetId ?? null}
        fallbackTitle={reading?.target?.title ?? undefined}
        onClose={() => setReading(null)}
        actions={() => (reading ? actions(reading) : null)}
      />
      {dialog}
    </div>
  );
}
