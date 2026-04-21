import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, Plus, RefreshCw, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import type { LearningTopic } from '@/types';
import type { ActivityPoint, ScheduleEntry } from '@/services/learn-schedule.service';

interface DayDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateIso: string | null;
  scheduled: ScheduleEntry[];
  reviewsDue: { topicSlug: string; title: string }[];
  activity: ActivityPoint | null;
  topics: LearningTopic[];
  onComplete: (id: string) => void;
  onRemove: (id: string) => void;
  onReschedule: (id: string, nextDateIso: string) => void;
  onAddTopic: (topicSlug: string) => void;
  onStartReview: (topicSlug: string) => void;
}

const LEVEL_STYLES: Record<string, string> = {
  BEGINNER: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  INTERMEDIATE: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  ADVANCED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

function relativeLabel(dateIso: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateIso);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 0) return `In ${diff} days`;
  return `${Math.abs(diff)} days ago`;
}

function longDate(dateIso: string): string {
  return new Date(dateIso + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DayDetailSheet({
  open,
  onOpenChange,
  dateIso,
  scheduled,
  reviewsDue,
  activity,
  topics,
  onComplete,
  onRemove,
  onReschedule,
  onAddTopic,
  onStartReview,
}: DayDetailSheetProps) {
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');

  const availableTopics = useMemo(() => {
    const already = new Set(scheduled.map((s) => s.topicSlug));
    const q = search.trim().toLowerCase();
    return topics
      .filter((t) => t.status !== 'locked' && !already.has(t.slug))
      .filter((t) => (q ? t.title.toLowerCase().includes(q) : true))
      .slice(0, 20);
  }, [topics, scheduled, search]);

  const rel = dateIso ? relativeLabel(dateIso) : '';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col gap-0 overflow-y-auto">
        <SheetHeader className="pb-2">
          <div className="flex items-center gap-2">
            <SheetTitle className="text-xl font-black tracking-tight">
              {dateIso ? longDate(dateIso) : ''}
            </SheetTitle>
            <span className="text-[10px] font-bold uppercase tracking-wider rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5">
              {rel}
            </span>
          </div>
          <SheetDescription>
            {scheduled.length + reviewsDue.length === 0
              ? 'Nothing planned yet — schedule a topic below.'
              : `${scheduled.length} scheduled, ${reviewsDue.length} reviews due.`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 px-4 pb-4 space-y-5">
          {scheduled.length > 0 && (
            <Section title="Scheduled" accent="indigo">
              <AnimatePresence initial={false}>
                {scheduled.map((s) => (
                  <motion.div
                    key={s.id}
                    layout
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className={`rounded-xl border p-3 flex items-start gap-3 ${
                      s.status === 'COMPLETED'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                        : s.status === 'MISSED'
                          ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 opacity-70'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        {s.topic && (
                          <span className={`text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-0.5 ${LEVEL_STYLES[s.topic.level] ?? ''}`}>
                            {s.topic.level}
                          </span>
                        )}
                        {s.status === 'COMPLETED' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5">
                            ✓ done
                          </span>
                        )}
                        {s.status === 'MISSED' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider rounded bg-rose-500/20 text-rose-700 dark:text-rose-300 px-1.5 py-0.5">
                            missed
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold truncate">{s.topic?.title ?? s.topicSlug}</p>
                      {s.topic && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-zinc-500">
                          <Clock className="h-3 w-3" /> {s.topic.estimatedMinutes}m
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      {s.status === 'PENDING' && (
                        <Button size="sm" variant="default" className="h-7 px-2" onClick={() => onComplete(s.id)}>
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {s.status !== 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2"
                          title="Move to tomorrow"
                          onClick={() => {
                            const d = new Date(s.scheduledFor);
                            d.setDate(d.getDate() + 1);
                            onReschedule(s.id, d.toISOString().slice(0, 10));
                          }}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-rose-500" onClick={() => onRemove(s.id)}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Section>
          )}

          {reviewsDue.length > 0 && (
            <Section title="Reviews due" accent="amber">
              {reviewsDue.map((r) => (
                <div
                  key={r.topicSlug}
                  className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 p-3 flex items-center justify-between gap-3"
                >
                  <p className="text-sm font-semibold truncate">{r.title}</p>
                  <Button size="sm" variant="outline" className="h-7 px-2" onClick={() => onStartReview(r.topicSlug)}>
                    <RefreshCw className="h-3.5 w-3.5 mr-1" /> Review
                  </Button>
                </div>
              ))}
            </Section>
          )}

          {activity && activity.submissions + activity.quizAttempts > 0 && (
            <Section title="Activity" accent="emerald">
              <div className="grid grid-cols-3 gap-2">
                <Stat value={activity.topicsCompleted} label="topics" />
                <Stat value={activity.submissions} label="submissions" />
                <Stat value={activity.quizAttempts} label="quizzes" />
              </div>
            </Section>
          )}

          {/* Add topic */}
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-3">
            {!adding ? (
              <button
                onClick={() => setAdding(true)}
                className="w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition"
              >
                <Plus className="h-4 w-4" /> Schedule a topic
              </button>
            ) : (
              <div className="space-y-2">
                <input
                  autoFocus
                  placeholder="Search topics…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {availableTopics.map((t) => (
                    <button
                      key={t.slug}
                      onClick={() => {
                        onAddTopic(t.slug);
                        setAdding(false);
                        setSearch('');
                      }}
                      className="w-full text-left rounded-md px-2 py-1.5 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition flex items-center gap-2"
                    >
                      <span className={`text-[9px] font-bold uppercase rounded px-1 py-0.5 ${LEVEL_STYLES[t.level] ?? ''}`}>
                        {t.level[0]}
                      </span>
                      <span className="truncate">{t.title}</span>
                    </button>
                  ))}
                  {availableTopics.length === 0 && (
                    <p className="text-xs text-zinc-500 text-center py-3">No matches.</p>
                  )}
                </div>
                <Button size="sm" variant="ghost" className="w-full" onClick={() => setAdding(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({
  title,
  accent,
  children,
}: {
  title: string;
  accent: 'indigo' | 'amber' | 'emerald';
  children: React.ReactNode;
}) {
  const colors = {
    indigo: 'text-indigo-600 dark:text-indigo-300',
    amber: 'text-amber-600 dark:text-amber-300',
    emerald: 'text-emerald-600 dark:text-emerald-300',
  };
  return (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${colors[accent]}`}>
        {title}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30 p-2 text-center">
      <p className="text-lg font-black text-emerald-700 dark:text-emerald-300">{value}</p>
      <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 uppercase tracking-wider font-semibold">
        {label}
      </p>
    </div>
  );
}
