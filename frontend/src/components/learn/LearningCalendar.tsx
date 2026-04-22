import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { StreakFlame } from './StreakFlame';
import { burstConfetti } from './confetti-burst';
import type { ActivityPoint, ScheduleEntry } from '@/services/learn-schedule.service';
import { CATEGORY_HEX_COLORS } from '@/lib/learn-categories';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface LearningCalendarProps {
  schedules: ScheduleEntry[];
  activity: ActivityPoint[];
  masteries: Record<string, { masteryLevel: string; nextReviewAt: string | null }>;
  streak: number;
  streakAtRisk?: boolean;
  xpThisMonth?: number;
  onDayClick: (dateIso: string) => void;
  onDropTopic: (dateIso: string, topicSlug: string) => Promise<void> | void;
  onMonthChange?: (year: number, month: number) => void;
}

interface DayData {
  dateIso: string; // YYYY-MM-DD
  day: number;
  inMonth: boolean;
  isToday: boolean;
  scheduled: ScheduleEntry[];
  reviewsDue: string[]; // topic slugs
  activity: ActivityPoint | null;
  completionRatio: number; // 0..1 for past days
}

function toIso(y: number, m: number, d: number): string {
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function addMonths(y: number, m: number, delta: number): [number, number] {
  const total = y * 12 + m + delta;
  return [Math.floor(total / 12), total % 12];
}

export function LearningCalendar({
  schedules,
  activity,
  masteries,
  streak,
  streakAtRisk,
  xpThisMonth = 0,
  onDayClick,
  onDropTopic,
  onMonthChange,
}: LearningCalendarProps) {
  const reduceMotion = useReducedMotion();
  const now = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState<[number, number]>([now.getFullYear(), now.getMonth()]);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [year, month] = cursor;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const scheduleByDate = useMemo(() => {
    const map = new Map<string, ScheduleEntry[]>();
    for (const s of schedules) {
      const iso = s.scheduledFor.slice(0, 10);
      if (!map.has(iso)) map.set(iso, []);
      map.get(iso)!.push(s);
    }
    return map;
  }, [schedules]);

  const reviewsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [slug, m] of Object.entries(masteries)) {
      if (!m.nextReviewAt) continue;
      const iso = m.nextReviewAt.slice(0, 10);
      if (!map.has(iso)) map.set(iso, []);
      map.get(iso)!.push(slug);
    }
    return map;
  }, [masteries]);

  const activityByDate = useMemo(() => {
    const map = new Map<string, ActivityPoint>();
    for (const a of activity) map.set(a.date, a);
    return map;
  }, [activity]);

  const days: DayData[] = useMemo(() => {
    const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
    const all: DayData[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrev - i;
      const [py, pm] = addMonths(year, month, -1);
      const iso = toIso(py, pm, d);
      all.push({
        dateIso: iso,
        day: d,
        inMonth: false,
        isToday: iso === todayIso,
        scheduled: scheduleByDate.get(iso) ?? [],
        reviewsDue: reviewsByDate.get(iso) ?? [],
        activity: activityByDate.get(iso) ?? null,
        completionRatio: 0,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(year, month, d);
      const scheduled = scheduleByDate.get(iso) ?? [];
      const doneCount = scheduled.filter((s) => s.status === 'COMPLETED').length;
      all.push({
        dateIso: iso,
        day: d,
        inMonth: true,
        isToday: iso === todayIso,
        scheduled,
        reviewsDue: reviewsByDate.get(iso) ?? [],
        activity: activityByDate.get(iso) ?? null,
        completionRatio: scheduled.length ? doneCount / scheduled.length : 0,
      });
    }
    while (all.length < 42) {
      const offset = all.length - (firstDay + daysInMonth) + 1;
      const [ny, nm] = addMonths(year, month, 1);
      const iso = toIso(ny, nm, offset);
      all.push({
        dateIso: iso,
        day: offset,
        inMonth: false,
        isToday: iso === todayIso,
        scheduled: scheduleByDate.get(iso) ?? [],
        reviewsDue: reviewsByDate.get(iso) ?? [],
        activity: activityByDate.get(iso) ?? null,
        completionRatio: 0,
      });
    }
    return all;
  }, [year, month, firstDay, daysInMonth, daysInPrev, scheduleByDate, reviewsByDate, activityByDate, now]);

  const changeMonth = (delta: 1 | -1) => {
    setDirection(delta);
    const next = addMonths(year, month, delta);
    setCursor(next);
    onMonthChange?.(next[0], next[1]);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={`${year}-${month}`}
              initial={{ opacity: 0, x: 20 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 * direction }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="text-2xl md:text-3xl font-black tracking-tight"
            >
              {MONTH_LABELS[month]} <span className="text-zinc-400">{year}</span>
            </motion.h2>
          </AnimatePresence>
          <button
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex flex-col items-end leading-none">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">XP this month</span>
            <span className="text-xl font-black tabular-nums bg-gradient-to-br from-indigo-500 to-violet-500 bg-clip-text text-transparent">
              {xpThisMonth.toLocaleString()}
            </span>
          </div>
          <StreakFlame streak={streak} atRisk={streakAtRisk} />
        </div>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-2 px-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 text-center">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <motion.div
        layout
        className="grid grid-cols-7 gap-2"
        variants={{
          shown: { transition: { staggerChildren: reduceMotion ? 0 : 0.015 } },
        }}
        initial="hidden"
        animate="shown"
      >
        {days.map((d) => (
          <DayCell
            key={d.dateIso}
            data={d}
            dragOver={dragOver === d.dateIso}
            onEnter={() => d.inMonth && setDragOver(d.dateIso)}
            onLeave={() => setDragOver((cur) => (cur === d.dateIso ? null : cur))}
            onDrop={async (e) => {
              if (!d.inMonth) return;
              const topicSlug = e.dataTransfer.getData('text/topic-slug');
              if (!topicSlug) return;
              setDragOver(null);
              try {
                await onDropTopic(d.dateIso, topicSlug);
                burstConfetti(e.clientX, e.clientY);
              } catch {
                // swallow — parent shows error
              }
            }}
            onClick={() => onDayClick(d.dateIso)}
          />
        ))}
      </motion.div>
    </div>
  );
}

interface DayCellProps {
  data: DayData;
  dragOver: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
}

function DayCell({ data, dragOver, onEnter, onLeave, onDrop, onClick }: DayCellProps) {
  const { day, inMonth, isToday, scheduled, reviewsDue, completionRatio, activity } = data;
  const hasAnything = scheduled.length + reviewsDue.length > 0;
  const doneAll = scheduled.length > 0 && completionRatio === 1;
  const pending = scheduled.filter((s) => s.status === 'PENDING').length;
  const missed = scheduled.filter((s) => s.status === 'MISSED').length;

  return (
    <motion.button
      layout
      variants={{ hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } }}
      whileHover={inMonth ? { y: -2, transition: { duration: 0.12 } } : undefined}
      whileTap={inMonth ? { scale: 0.97 } : undefined}
      onClick={inMonth ? onClick : undefined}
      onDragEnter={(e) => {
        e.preventDefault();
        onEnter();
      }}
      onDragOver={(e) => {
        if (inMonth) e.preventDefault();
      }}
      onDragLeave={onLeave}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(e);
      }}
      aria-label={`${data.dateIso} — ${scheduled.length} scheduled, ${reviewsDue.length} reviews`}
      className={[
        'relative text-left p-2 min-h-[82px] md:min-h-[96px] rounded-xl border transition-all overflow-hidden',
        inMonth
          ? 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
          : 'bg-zinc-50/60 dark:bg-zinc-900/40 border-transparent text-zinc-400',
        isToday ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950' : '',
        dragOver ? 'scale-[1.02] bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700' : '',
        doneAll ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-300 dark:border-emerald-700' : '',
      ].join(' ')}
    >
      <div className="flex items-start justify-between">
        <span
          className={[
            'text-sm font-bold tabular-nums',
            isToday ? 'text-indigo-600 dark:text-indigo-300' : '',
            doneAll ? 'text-emerald-700 dark:text-emerald-300' : '',
          ].join(' ')}
        >
          {day}
        </span>
        {activity && activity.submissions + activity.quizAttempts > 0 && (
          <span className="flex items-center gap-0.5 text-[10px] font-semibold text-orange-500">
            <Sparkles className="h-3 w-3" />
            {activity.submissions + activity.quizAttempts}
          </span>
        )}
      </div>

      {/* Dots row */}
      {hasAnything && (
        <div className="mt-1 flex items-center gap-1 flex-wrap">
          {Array.from({ length: Math.min(pending, 4) }).map((_, i) => (
            <span key={`p${i}`} className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          ))}
          {Array.from({ length: Math.min(reviewsDue.length, 4) }).map((_, i) => (
            <motion.span
              key={`r${i}`}
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-amber-500"
            />
          ))}
          {Array.from({ length: Math.min(missed, 2) }).map((_, i) => (
            <span key={`m${i}`} className="h-1.5 w-1.5 rounded-full bg-rose-400 opacity-60" />
          ))}
          {scheduled.some((s) => s.status === 'COMPLETED') && (
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          )}
        </div>
      )}

      {/* First scheduled title */}
      {scheduled[0]?.topic && inMonth && (
        <div
          className="mt-1.5 text-[11px] leading-tight line-clamp-2 text-zinc-700 dark:text-zinc-300 font-medium pl-1.5 border-l-2"
          style={{ borderColor: CATEGORY_HEX_COLORS[scheduled[0].category] ?? '#6366f1' }}
        >
          {scheduled[0].topic.title}
        </div>
      )}
      {scheduled.length > 1 && (
        <div className="mt-1 text-[10px] text-zinc-500 font-semibold">+{scheduled.length - 1} more</div>
      )}

      {/* Completion bar (past + current days with scheduled items) */}
      {scheduled.length > 0 && !doneAll && (
        <div className="absolute left-2 right-2 bottom-1.5 h-1 rounded-full bg-zinc-200/80 dark:bg-zinc-800 overflow-hidden">
          <motion.div
            layout
            initial={false}
            animate={{ width: `${completionRatio * 100}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500"
          />
        </div>
      )}

      {/* Hover "+" affordance */}
      {inMonth && !hasAnything && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition">
          <Plus className="h-5 w-5 text-zinc-300" />
        </div>
      )}

      {doneAll && (
        <motion.div
          initial={{ x: '-120%' }}
          animate={{ x: '120%' }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', repeatDelay: 2.5 }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none"
        />
      )}
    </motion.button>
  );
}
