import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PageHeader } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { QuizRow } from '@/types/lamma';
import type { DailyDay } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { Spinner } from '@/components/admin/lamma/ui';
import { formatLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const LANGS: Array<[string, string]> = [
  ['ar-EG', 'Egyptian Arabic'],
  ['ar', 'Arabic'],
  ['en', 'English'],
];
const DAYS = 14;

const addDays = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/**
 * The Daily Dose: one quiz a day per language. A day nobody set gets a quiz
 * chosen by the server when the first player opens it.
 */
export default function LammaDailyPage() {
  const range = useAsyncData((s) => lammaOpsService.daily({}, s), [], { cacheKey: lammaKey('daily') });
  const [picking, setPicking] = useState<{ day: string; lang: string } | null>(null);
  const { ask, dialog } = useAction();

  const byKey = useMemo(() => {
    const m = new Map<string, DailyDay>();
    for (const d of range.data?.items ?? []) m.set(`${d.date}|${d.lang}`, d);
    return m;
  }, [range.data]);

  const today = range.data?.today;
  const days = today ? Array.from({ length: DAYS }, (_, i) => addDays(today, i)) : [];

  const clear = (day: string, lang: string) =>
    ask({
      title: `Clear ${day} (${lang})?`,
      description: 'The server will choose a quiz for that day when the first player opens it.',
      confirmLabel: 'Clear',
      run: async () => {
        await lammaOpsService.clearDaily(day, lang);
        void range.refetch();
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Daily quiz"
        description="Choose the Daily Dose ahead of time. Today and past days are fixed: players may already have played them."
      />
      {!range.data && range.isLoading && <Spinner />}
      {range.data && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="text-start font-medium px-4 py-2">Day</th>
                  {LANGS.map(([code, label]) => (
                    <th key={code} className="text-start font-medium px-4 py-2">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((day) => {
                  const started = day <= (today ?? '');
                  return (
                    <tr key={day} className="border-t border-border align-top">
                      <td className="px-4 py-2 whitespace-nowrap">
                        {new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          timeZone: 'UTC',
                        })}
                        {day === today && <span className="ms-1 text-xs text-muted-foreground">today</span>}
                      </td>
                      {LANGS.map(([lang]) => {
                        const d = byKey.get(`${day}|${lang}`);
                        return (
                          <td key={lang} className="px-4 py-2">
                            {d ? (
                              <div className="flex items-start gap-1">
                                <Link
                                  to={`/admin/lamma/quizzes/${encodeURIComponent(d.quiz.id)}`}
                                  className="hover:underline flex-1 min-w-0"
                                  dir="auto"
                                >
                                  {d.quiz.title}
                                  <div className="text-xs text-muted-foreground">{formatLabel(d.quiz.format)}</div>
                                </Link>
                                {!started && (
                                  <Button size="icon-xs" variant="ghost" title="Clear" onClick={() => clear(day, lang)}>
                                    <X />
                                  </Button>
                                )}
                              </div>
                            ) : started ? (
                              <span className="text-xs text-muted-foreground">chosen when opened</span>
                            ) : (
                              <Button size="xs" variant="outline" onClick={() => setPicking({ day, lang })}>
                                <CalendarPlus /> Choose
                              </Button>
                            )}
                            {d && !started && (
                              <button
                                type="button"
                                className="text-xs text-muted-foreground hover:text-foreground"
                                onClick={() => setPicking({ day, lang })}
                              >
                                Change
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <QuizChooser
        target={picking}
        onClose={() => setPicking(null)}
        onChosen={async (quiz) => {
          if (!picking) return;
          await lammaOpsService.setDaily(picking.day, picking.lang, quiz.id);
          toast.success('Scheduled');
          setPicking(null);
          void range.refetch();
        }}
      />
      {dialog}
    </div>
  );
}

function QuizChooser({
  target,
  onClose,
  onChosen,
}: {
  target: { day: string; lang: string } | null;
  onClose: () => void;
  onChosen: (quiz: QuizRow) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [hits, setHits] = useState<QuizRow[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!target) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      lammaQuizService
        .list(
          {
            status: ['LAB', 'CURATOR_PICK', 'EDITOR_PICK', 'FEATURED'],
            lang: target.lang,
            q: search.trim() || undefined,
            sort: 'plays',
          },
          ctrl.signal,
        )
        .then((p) => setHits(p.items))
        .catch(() => setHits([]));
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [search, target]);

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Daily quiz for {target?.day} ({target?.lang})
          </DialogTitle>
        </DialogHeader>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listed quizzes in this language" />
        <ul className="max-h-80 overflow-y-auto divide-y divide-border text-sm">
          {hits.map((q) => (
            <li key={q.id}>
              <button
                type="button"
                disabled={busy}
                className="w-full text-start px-2 py-2 hover:bg-muted rounded"
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onChosen(q);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <div dir="auto">{q.title}</div>
                <div className="text-xs text-muted-foreground">
                  {formatLabel(q.format)} · {q.itemCount} items · {q.plays} plays
                </div>
              </button>
            </li>
          ))}
          {hits.length === 0 && <li className="py-6 text-center text-muted-foreground">No listed quiz matches.</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
