import type { ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { StatusChip } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { lammaService } from '@/services/lamma/lamma.service';
import type { ReviewDetail, ReviewNotes } from '@/types/lamma';
import { QuizDocView } from './QuizDocView';
import { QuizStatusChip, Spinner, UserLink } from './ui';
import { coverUrl, fmtDate, formatLabel } from './format';

const issueText = (issue: unknown): string => {
  if (typeof issue === 'string') return issue;
  if (issue && typeof issue === 'object') {
    const o = issue as Record<string, unknown>;
    const text = o.message ?? o.issue ?? o.text ?? o.problem ?? o.description;
    if (typeof text === 'string') return o.itemId ? `${String(o.itemId)}: ${text}` : text;
  }
  return JSON.stringify(issue);
};

/** The AI pre-review's notes: its verdict and what it found, raw JSON behind a toggle. */
export function ReviewNotesView({
  notes,
  compact = false,
}: {
  notes: ReviewNotes | null | undefined;
  compact?: boolean;
}) {
  if (!notes || typeof notes !== 'object') {
    return <StatusChip className="normal-case">no AI review yet</StatusChip>;
  }
  const issues = notes.ai?.issues ?? [];
  return (
    <div className="space-y-1 text-sm">
      <StatusChip
        tone={notes.verdict === 'flag' ? 'amber' : notes.verdict === 'pass' ? 'green' : 'neutral'}
        className="normal-case"
      >
        AI {notes.verdict ?? 'unknown'}
      </StatusChip>
      {notes.duplicateOf && (
        <div>
          <span className="text-muted-foreground">Duplicate of </span>
          <bdi>{notes.duplicateOf.title}</bdi>
        </div>
      )}
      {notes.aiError && (
        <div className="text-muted-foreground">AI review failed: {notes.aiError}</div>
      )}
      {notes.ai?.summary && (
        <div dir="auto" className={compact ? 'line-clamp-2' : undefined}>
          {notes.ai.summary}
        </div>
      )}
      {!compact && issues.length > 0 && (
        <ul className="list-disc ps-5 space-y-0.5">
          {issues.map((issue, i) => (
            <li key={i} dir="auto">
              {issueText(issue)}
            </li>
          ))}
        </ul>
      )}
      {compact && issues.length > 0 && (
        <div className="text-xs text-muted-foreground">{issues.length} issue(s)</div>
      )}
      {!compact && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground">raw notes</summary>
          <pre className="mt-1 max-h-48 overflow-auto rounded bg-muted p-2">
            {JSON.stringify(notes, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

/**
 * A published quiz as the admins read it before deciding, answers included.
 * The route is named for the review queue but serves any quiz not removed,
 * so reports use it too.
 */
export function QuizReviewDialog({
  quizId,
  fallbackTitle,
  onClose,
  actions,
}: {
  quizId: string | null;
  fallbackTitle?: string;
  onClose: () => void;
  actions?: (quiz: ReviewDetail) => ReactNode;
}) {
  const detail = useAsyncData(
    (signal) => (quizId ? lammaService.reviewItem(quizId, signal) : Promise.resolve(null)),
    [quizId],
    { skip: !quizId },
  );
  const q = detail.data;
  return (
    <Dialog open={!!quizId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle dir="auto">{q?.title ?? fallbackTitle ?? 'Quiz'}</DialogTitle>
        </DialogHeader>
        {detail.isLoading && !q && <Spinner />}
        {detail.error && (
          <p className="text-sm text-destructive">Could not load this quiz.</p>
        )}
        {q && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {q.coverMediaId && (
                <img
                  className="h-24 w-24 rounded-md object-cover border border-border"
                  src={coverUrl(q.coverMediaId)}
                  alt="Cover"
                />
              )}
              <div className="space-y-1.5 text-sm min-w-0">
                {q.description && (
                  <p dir="auto" lang={q.lang}>
                    {q.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <QuizStatusChip status={q.status} />
                  <span>
                    {formatLabel(q.format)} · {q.lang} · v{q.publishedVersion} · {q.itemCount}{' '}
                    items · updated {fmtDate(q.updatedAt)}
                  </span>
                </div>
                <div>
                  by <UserLink user={q.author} />{' '}
                  {q.author.trustLevel !== undefined && (
                    <span className="text-muted-foreground">· trust {q.author.trustLevel}</span>
                  )}
                </div>
                <ReviewNotesView notes={q.reviewNotes} />
              </div>
            </div>
            {q.doc ? (
              <QuizDocView doc={q.doc} lang={q.lang} />
            ) : (
              <p className="text-sm text-muted-foreground">This quiz has no published document.</p>
            )}
            {actions && (
              <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-wrap justify-end gap-2 border-t border-border bg-background px-6 py-3">
                {actions(q)}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
