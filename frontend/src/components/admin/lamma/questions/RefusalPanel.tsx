import { AlertTriangle } from 'lucide-react';
import type { Refusal } from './question-form';

/** Why Lamma refused a change to a question, with what it found. */
export function RefusalPanel({ refusal }: { refusal: Refusal }) {
  const tone =
    refusal.kind === 'reading'
      ? 'border-amber-500/40 bg-amber-500/5'
      : 'border-destructive/40 bg-destructive/5';
  return (
    <div className={`rounded-md border p-3 text-sm space-y-2 ${tone}`} role="alert">
      <div className="flex items-start gap-2 font-medium">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
        <span>
          {refusal.kind === 'reading'
            ? 'These words need a reader’s judgement (Lamma’s content rules). If they are fine here, keep them.'
            : refusal.kind === 'policy'
              ? 'Lamma’s content rules refuse this.'
              : refusal.kind === 'invalid'
                ? 'The quiz would no longer pass the catalogue’s checks:'
                : refusal.message}
        </span>
      </div>
      {(refusal.kind === 'reading' || refusal.kind === 'policy') && (
        <ul className="list-disc ps-5 space-y-1">
          {refusal.violations.map((v, i) => (
            <li key={i}>
              {v.itemId && <span className="font-mono text-xs text-muted-foreground">{v.itemId} </span>}
              {v.term && <bdi className="font-medium">«{v.term}»</bdi>}{' '}
              <span className="text-muted-foreground">{v.message}</span>
            </li>
          ))}
        </ul>
      )}
      {refusal.kind === 'invalid' && (
        <ul className="list-disc ps-5 space-y-1 font-mono text-xs">
          {refusal.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
