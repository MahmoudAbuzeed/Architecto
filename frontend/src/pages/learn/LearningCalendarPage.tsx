import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Loader2,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { learnService } from '@/services/learn.service';
import {
  learnScheduleService,
  type ActivityPoint,
  type ScheduleEntry,
} from '@/services/learn-schedule.service';
import { useCategoriesStore } from '@/store/categories.store';
import { useAuthStore } from '@/store/auth.store';
import { LearningCalendar } from '@/components/learn/LearningCalendar';
import { CalendarSidebar } from '@/components/learn/CalendarSidebar';
import { DayDetailSheet } from '@/components/learn/DayDetailSheet';
import { StreakFlame } from '@/components/learn/StreakFlame';
import { GradientText } from '@/components/animations/GradientText';
import { CountUp } from '@/components/animations/CountUp';
import { CATEGORY_HEX_COLORS } from '@/lib/learn-categories';
import { log } from '@/lib/log';
import type {
  LearnCategory,
  LearnerProgress,
  LearningTopic,
  TopicMastery,
} from '@/types';

function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function LearningCalendarPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user } = useAuthStore();
  const { labels: categoryLabels, fetchCategories, branches } = useCategoriesStore();

  const allCategories = useMemo(() => branches.flatMap((b) => b.categories), [branches]);
  const initialCat = (params.get('category') as LearnCategory) ?? (user?.primaryTrack as LearnCategory) ?? 'SYSTEM_DESIGN';
  const [activeCategory, setActiveCategory] = useState<LearnCategory>(initialCat);

  const [progress, setProgress] = useState<LearnerProgress | null>(null);
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [masteries, setMasteries] = useState<Record<string, TopicMastery>>({});
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [activity, setActivity] = useState<ActivityPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [sheetDate, setSheetDate] = useState<string | null>(params.get('date') === 'today' ? todayIso() : null);
  const [cursor, setCursor] = useState<{ year: number; month: number }>(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Keep URL in sync with selected category
  useEffect(() => {
    const next = new URLSearchParams(params);
    next.set('category', activeCategory);
    setParams(next, { replace: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  const loadPerCategory = useCallback(async (cat: LearnCategory) => {
    try {
      const [p, t] = await Promise.all([
        learnService.getProfile(cat),
        learnService.getTopics(cat),
      ]);
      setProgress(p);
      setTopics(t);
    } catch (e) {
      log.error('Load category failed', e);
    }
  }, []);

  const loadMonth = useCallback(async (year: number, month: number) => {
    const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    try {
      const [s, a] = await Promise.all([
        learnScheduleService.list(from, to),
        learnScheduleService.activity(from, to),
      ]);
      setSchedules(s);
      setActivity(a);
    } catch (e) {
      log.error('Load month failed', e);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [m] = await Promise.all([
        learnService.getMasteries().catch(() => ({} as Record<string, TopicMastery>)),
        loadPerCategory(activeCategory),
        loadMonth(cursor.year, cursor.month),
      ]);
      setMasteries(m);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, cursor, loadPerCategory, loadMonth]);

  useEffect(() => {
    void loadAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  useEffect(() => {
    void loadMonth(cursor.year, cursor.month);
  }, [cursor, loadMonth]);

  // ─── Derived today snapshot ─────────────────────────────────────────
  const today = todayIso();
  const todayScheduled = schedules.filter((s) => s.scheduledFor.slice(0, 10) === today);
  const todayReviews = Object.entries(masteries)
    .filter(([, m]) => m.nextReviewAt && m.nextReviewAt.slice(0, 10) <= today)
    .map(([slug, m]) => ({
      topicSlug: slug,
      title: topics.find((t) => t.slug === slug)?.title ?? slug.replace(/-/g, ' '),
      masteryLevel: m.masteryLevel,
    }));
  const todayDone = todayScheduled.filter((s) => s.status === 'COMPLETED').length;
  const todayPct = todayScheduled.length
    ? Math.round((todayDone / todayScheduled.length) * 100)
    : todayReviews.length === 0
      ? 100
      : 0;

  const monthSchedules = schedules;
  const monthDone = monthSchedules.filter((s) => s.status === 'COMPLETED').length;
  const monthMissed = monthSchedules.filter((s) => s.status === 'MISSED').length;

  // ─── Handlers ───────────────────────────────────────────────────────
  const handleDropTopic = useCallback(
    async (dateIso: string, topicSlug: string) => {
      try {
        const entry = await learnScheduleService.create({
          topicSlug,
          scheduledFor: dateIso,
          category: activeCategory,
        });
        setSchedules((prev) => [...prev, entry]);
      } catch (e) {
        log.error('Schedule failed', e);
      }
    },
    [activeCategory],
  );

  const handleComplete = useCallback(async (id: string) => {
    try {
      const u = await learnScheduleService.update(id, { status: 'COMPLETED' });
      setSchedules((prev) => prev.map((s) => (s.id === id ? u : s)));
    } catch {/* swallow */}
  }, []);

  const handleRemove = useCallback(async (id: string) => {
    try {
      await learnScheduleService.remove(id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch {/* swallow */}
  }, []);

  const handleReschedule = useCallback(async (id: string, nextIso: string) => {
    try {
      const u = await learnScheduleService.update(id, { scheduledFor: nextIso });
      setSchedules((prev) => prev.map((s) => (s.id === id ? u : s)));
    } catch {/* swallow */}
  }, []);

  const handleStartReview = useCallback(
    (slug: string) => {
      navigate(`/learn?category=${activeCategory}&topic=${slug}`);
    },
    [navigate, activeCategory],
  );

  if (loading && !progress) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const streak = progress?.profile.currentStreak ?? 0;
  const atRisk = (() => {
    const last = progress?.profile.lastActivityAt;
    if (!last || !streak) return false;
    const hrs = (Date.now() - new Date(last).getTime()) / 3_600_000;
    return hrs >= 18 && new Date().getHours() >= 12;
  })();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50/40 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-indigo-950/20">
      <div className="container mx-auto max-w-[1400px] px-4 py-6 md:py-10">
        {/* Back link */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="mb-3 -ml-2 text-muted-foreground text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back
        </Button>

        {/* Hero */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <motion.div
                initial={{ rotate: -8, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30"
              >
                <CalendarDays className="h-6 w-6" />
              </motion.div>
              <div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                  <GradientText>Your learning calendar</GradientText>
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Plan topics, protect your streak, show up every day.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5 flex-wrap">
            <StreakFlame streak={streak} atRisk={atRisk} size={56} />
            <HeroStat
              icon={<Star className="h-4 w-4" />}
              value={progress?.profile.xp ?? 0}
              label="XP"
              color="from-amber-400 to-orange-500"
            />
            <HeroStat
              icon={<TrendingUp className="h-4 w-4" />}
              value={monthDone}
              label="done / month"
              color="from-emerald-400 to-emerald-600"
            />
            <HeroStat
              icon={<Sparkles className="h-4 w-4" />}
              value={progress?.stats.topicsCompleted ?? 0}
              label="all time"
              color="from-indigo-400 to-violet-500"
            />
          </div>
        </div>

        {/* Today snapshot */}
        <TodaySnapshot
          scheduledCount={todayScheduled.length}
          completedCount={todayDone}
          reviewsCount={todayReviews.length}
          missedCount={monthMissed}
          percent={todayPct}
          onOpenToday={() => setSheetDate(today)}
        />

        {/* Category chips */}
        <div className="mt-8 mb-4 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
            Sidebar:
          </span>
          {allCategories.slice(0, 12).map((c) => {
            const active = c.slug === activeCategory;
            const hex = CATEGORY_HEX_COLORS[c.slug] ?? '#6366f1';
            return (
              <motion.button
                key={c.slug}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveCategory(c.slug as LearnCategory)}
                className={`relative text-xs font-semibold rounded-full px-3 py-1 border transition-all ${
                  active
                    ? 'text-white border-transparent shadow-md'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
                style={
                  active
                    ? { background: `linear-gradient(135deg, ${hex}, ${hex}cc)` }
                    : undefined
                }
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                  style={{ background: hex }}
                />
                {categoryLabels[c.slug] ?? c.name ?? c.slug}
              </motion.button>
            );
          })}
          {allCategories.length > 12 && (
            <Link to="/learn" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 ml-1">
              All categories <ChevronRight className="h-3 w-3" />
            </Link>
          )}
        </div>

        {/* Calendar + sidebar */}
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/60 backdrop-blur-sm p-5 shadow-sm">
            <LearningCalendar
              schedules={schedules}
              activity={activity}
              masteries={masteries}
              streak={streak}
              streakAtRisk={atRisk}
              xpThisMonth={progress?.profile.xp ?? 0}
              onDayClick={(iso) => setSheetDate(iso)}
              onDropTopic={handleDropTopic}
              onMonthChange={(year, month) => setCursor({ year, month })}
            />
          </div>
          <CalendarSidebar topics={topics} masteries={masteries} />
        </div>

        <DayDetailSheet
          open={sheetDate !== null}
          onOpenChange={(open) => !open && setSheetDate(null)}
          dateIso={sheetDate}
          scheduled={sheetDate ? schedules.filter((s) => s.scheduledFor.slice(0, 10) === sheetDate) : []}
          reviewsDue={
            sheetDate
              ? Object.entries(masteries)
                  .filter(([, m]) => m.nextReviewAt && m.nextReviewAt.slice(0, 10) === sheetDate)
                  .map(([slug]) => ({
                    topicSlug: slug,
                    title: topics.find((t) => t.slug === slug)?.title ?? slug.replace(/-/g, ' '),
                  }))
              : []
          }
          activity={sheetDate ? (activity.find((a) => a.date === sheetDate) ?? null) : null}
          topics={topics}
          onComplete={handleComplete}
          onRemove={handleRemove}
          onReschedule={handleReschedule}
          onAddTopic={(topicSlug) => sheetDate && handleDropTopic(sheetDate, topicSlug)}
          onStartReview={handleStartReview}
        />
      </div>
    </div>
  );
}

function HeroStat({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-sm`}
      >
        {icon}
      </div>
      <div className="leading-none">
        <div className="text-xl font-black tabular-nums">
          <CountUp value={value} />
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

function TodaySnapshot({
  scheduledCount,
  completedCount,
  reviewsCount,
  missedCount,
  percent,
  onOpenToday,
}: {
  scheduledCount: number;
  completedCount: number;
  reviewsCount: number;
  missedCount: number;
  percent: number;
  onOpenToday: () => void;
}) {
  const nothingToday = scheduledCount === 0 && reviewsCount === 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 md:p-6 shadow-sm"
    >
      {/* Ambient gradient */}
      <div className="pointer-events-none absolute -top-20 -right-10 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-400/30 via-violet-400/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-gradient-to-tr from-amber-400/20 to-transparent blur-3xl" />

      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Today
          </p>
          <AnimatePresence mode="wait">
            {nothingToday ? (
              <motion.h2
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-1 text-xl md:text-2xl font-black tracking-tight"
              >
                Nothing planned — a great day to start something new.
              </motion.h2>
            ) : (
              <motion.h2
                key="plan"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-1 text-xl md:text-2xl font-black tracking-tight"
              >
                {completedCount >= scheduledCount && scheduledCount > 0 ? (
                  <>All caught up. 🎉</>
                ) : (
                  <>
                    {scheduledCount - completedCount} to do · {reviewsCount} to review
                  </>
                )}
              </motion.h2>
            )}
          </AnimatePresence>
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <Pill icon={<Check className="h-3 w-3" />} label={`${completedCount} done`} tone="emerald" />
            <Pill icon={<Clock className="h-3 w-3" />} label={`${scheduledCount - completedCount} left`} tone="indigo" />
            <Pill icon={<RefreshCw className="h-3 w-3" />} label={`${reviewsCount} reviews`} tone="amber" />
            {missedCount > 0 && (
              <Pill icon={<span className="h-2 w-2 rounded-full bg-rose-400 inline-block" />} label={`${missedCount} missed this month`} tone="rose" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Radial progress */}
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="3" className="text-zinc-400" />
              <motion.circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ strokeDasharray: '0 100' }}
                animate={{ strokeDasharray: `${percent} ${100 - percent}` }}
                transition={{ type: 'spring', stiffness: 120, damping: 22, delay: 0.2 }}
                pathLength={100}
              />
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6366f1" />
                  <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-base font-black tabular-nums">
                {percent}
                <span className="text-[10px] text-muted-foreground">%</span>
              </span>
            </div>
          </div>
          <Button size="lg" onClick={onOpenToday} className="gap-2 bg-gradient-to-br from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600">
            Open today
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function Pill({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone: 'emerald' | 'indigo' | 'amber' | 'rose';
}) {
  const tones = {
    emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    indigo: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${tones[tone]}`}>
      {icon}
      {label}
    </span>
  );
}
