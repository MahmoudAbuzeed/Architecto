import { Link } from 'react-router-dom';
import { Check as CheckIcon, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusChip, type ChipTone } from '@/components/admin/primitives';
import type { CatalogQuestion, DocItem } from '@/types/lamma';
import { coverUrl, fmtDate } from '../format';
import { questionLines, sameWords } from './question-form';

const LEVEL: Record<string, { label: string; tone: ChipTone }> = {
  EASY: { label: 'Easy', tone: 'green' },
  MEDIUM: { label: 'Medium', tone: 'amber' },
  HARD: { label: 'Hard', tone: 'red' },
  EXPERT: { label: 'Expert', tone: 'purple' },
};

/**
 * One catalogue question with what admins did to it, and the actions on it.
 * With `onSelect` it can be ticked, to be sent to another pack.
 */
export function QuestionCard({
  question,
  sourceTitle,
  selected = false,
  onSelect,
  onEdit,
  onRemove,
  onRestore,
}: {
  question: CatalogQuestion;
  /** For a question put here from another pack: that pack's title, when known. */
  sourceTitle?: string;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  onEdit: () => void;
  onRemove: () => void;
  onRestore: () => void;
}) {
  const { item, edit } = question;
  const removed = edit?.removed === true;
  const added = edit?.added === true;
  // An added question is its row: only a rewrite of it can be undone.
  const rewritten = !!edit && !removed && (!added || !sameWords(item, edit.original));
  const level = item.difficulty && LEVEL[item.difficulty];
  const picture = question.pictures.find((p) => p.id === item.prompt?.mediaId);

  return (
    <Card className={`p-4 space-y-3 ${removed ? 'opacity-70' : ''} ${selected ? 'ring-2 ring-primary/50' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {onSelect && (
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                aria-label={`Select ${item.prompt?.text ?? item.id}`}
                checked={selected}
                onChange={(e) => onSelect(e.target.checked)}
              />
            )}
            <Link
              to={`/admin/lamma/quizzes/${encodeURIComponent(question.quizId)}`}
              className="font-medium hover:underline truncate max-w-xs"
              dir="auto"
            >
              {question.quizTitle}
            </Link>
            {level && (
              <StatusChip tone={level.tone} className="normal-case">
                {level.label}
              </StatusChip>
            )}
            {removed && (
              <StatusChip tone="red" className="normal-case">
                Removed
              </StatusChip>
            )}
            {added && (
              <StatusChip tone="purple" className="normal-case">
                Added
              </StatusChip>
            )}
            {rewritten && (
              <StatusChip tone="blue" className="normal-case">
                Edited
              </StatusChip>
            )}
            {edit?.setAside && (
              <StatusChip tone="orange" className="normal-case">
                Set aside
              </StatusChip>
            )}
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {question.slug} · {item.id}
            {question.index !== null && ` · #${question.index + 1}`}
          </div>
        </div>
        <div className="flex gap-1">
          {!removed && (
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
          )}
          {!removed && (
            <Button size="sm" variant="outline" onClick={onRemove} className="text-destructive">
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </Button>
          )}
          {(removed || rewritten) && (
            <Button size="sm" variant="ghost" onClick={onRestore}>
              <RotateCcw className="h-3.5 w-3.5" /> {removed ? 'Bring back' : 'Undo edit'}
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        {picture && (
          <img
            src={coverUrl(picture.assetId)}
            alt=""
            loading="lazy"
            className="h-20 w-28 shrink-0 rounded border border-border object-cover"
          />
        )}
        <QuestionBody item={item} />
      </div>

      {edit?.setAside && (
        <p className="text-xs text-orange-600 dark:text-orange-400">
          The catalogue files changed and another question now asks the same thing, so players still get
          the version from the files. Rewrite the edit or undo it.
        </p>
      )}
      {edit && (
        <div className="text-xs text-muted-foreground">
          {removed ? 'Removed' : added ? (rewritten ? 'Added, then edited' : 'Added') : 'Edited'} by{' '}
          {edit.editedBy?.name ?? 'an admin'} · {fmtDate(edit.editedAt)}
          {added && edit.source && (
            <>
              {' · from '}
              <Link
                to={`/admin/lamma/quizzes/${encodeURIComponent(edit.source.quizId)}`}
                className="hover:underline"
              >
                <bdi>{sourceTitle ?? 'another pack'}</bdi>
              </Link>
            </>
          )}
          {edit.reason && (
            <>
              {' · '}
              <bdi>{edit.reason}</bdi>
            </>
          )}
        </div>
      )}
      {rewritten && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs text-muted-foreground">
            {added ? 'As it was put here' : 'As the catalogue files have it'}
          </summary>
          <div className="mt-2 rounded-md bg-muted/40 p-3">
            <QuestionBody item={edit.original} />
          </div>
        </details>
      )}
    </Card>
  );
}

function QuestionBody({ item }: { item: DocItem }) {
  const lines = questionLines(item);
  return (
    <div className="min-w-0 flex-1 space-y-2">
      <p className="text-base leading-relaxed" dir="auto">
        {lines.prompt || <span className="text-muted-foreground">(picture only)</span>}
      </p>
      {lines.choices.length > 0 && (
        <ul className="grid gap-1 sm:grid-cols-2">
          {lines.choices.map((c, i) => (
            <li
              key={i}
              dir="auto"
              className={`flex items-center gap-1.5 rounded px-2 py-1 text-sm ${
                c.correct ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium' : 'bg-muted/50'
              }`}
            >
              {c.correct && <CheckIcon className="h-3.5 w-3.5 shrink-0" />}
              <bdi>{c.text}</bdi>
            </li>
          ))}
        </ul>
      )}
      {lines.answer && (
        <p className="text-sm">
          <span className="text-muted-foreground">Answer: </span>
          <bdi>{lines.answer}</bdi>
        </p>
      )}
      {item.explanation && (
        <p className="text-xs text-muted-foreground" dir="auto">
          {item.explanation}
        </p>
      )}
    </div>
  );
}
