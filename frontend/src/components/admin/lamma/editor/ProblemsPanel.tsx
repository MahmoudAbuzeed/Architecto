import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { DraftProblem } from '@/types/lamma';
import { problemText } from './problems';

const LIMIT = 12;

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-0.5 ps-5 text-xs">
      {items.slice(0, LIMIT).map((p, i) => (
        <li key={i} dir="auto">
          {p}
        </li>
      ))}
      {items.length > LIMIT && <li className="text-muted-foreground">…and {items.length - LIMIT} more</li>}
    </ul>
  );
}

/**
 * What stands between the draft and publishing: gaps found here (nothing is
 * saved until they are fixed), the server's problems, and the party rules.
 */
export function ProblemsPanel({
  gaps,
  problems,
  partyProblems,
  party,
}: {
  gaps: string[];
  problems: Array<DraftProblem | string>;
  partyProblems: string[];
  party: boolean;
}) {
  if (!gaps.length && !problems.length && !partyProblems.length) {
    return (
      <Card className="flex-row items-center gap-2 p-3 text-xs text-muted-foreground">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> No problems: ready to publish.
      </Card>
    );
  }
  return (
    <Card className="gap-3 p-3">
      {gaps.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Info className="h-3.5 w-3.5" /> Needed before the draft can be saved
          </div>
          <List items={gaps} />
        </div>
      )}
      {problems.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
            <AlertTriangle className="h-3.5 w-3.5" /> To fix before publishing
          </div>
          <List items={problems.map(problemText)} />
        </div>
      )}
      {party && partyProblems.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Info className="h-3.5 w-3.5" /> Party starter pack rules
          </div>
          <List items={partyProblems} />
        </div>
      )}
    </Card>
  );
}
