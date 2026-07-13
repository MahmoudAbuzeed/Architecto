import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, GripVertical, Sparkles } from 'lucide-react';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { useSpotlightMove } from '@/hooks/useSpotlightMove';
import type { LearningTopic } from '@/types';

type FilterTab = 'all' | 'not-started' | 'in-progress' | 'review';

interface CalendarSidebarProps {
  topics: LearningTopic[];
  masteries: Record<string, { masteryLevel: string; nextReviewAt: string | null }>;
}

const LEVEL_STYLES: Record<string, string> = {
  BEGINNER: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  INTERMEDIATE: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  ADVANCED: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
};

const MASTERY_MEDAL: Record<string, string> = {
  LEARNED: '🥉',
  REVIEWED: '🥈',
  MASTERED: '🥇',
};

export function CalendarSidebar({ topics, masteries }: CalendarSidebarProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [draggingSlug, setDraggingSlug] = useState<string | null>(null);
  const spotMove = useSpotlightMove();

  const filtered = useMemo(() => {
    return topics.filter((t) => {
      const m = masteries[t.slug];
      switch (filter) {
        case 'not-started':
          return t.status === 'available' && !m;
        case 'in-progress':
          return t.inProgress === true;
        case 'review':
          // eslint-disable-next-line react-hooks/purity -- intentional per-render snapshot for "due" filter
          return m?.nextReviewAt && new Date(m.nextReviewAt).getTime() <= Date.now();
        default:
          return t.status !== 'locked';
      }
    });
  }, [topics, masteries, filter]);

  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'not-started', label: 'Fresh' },
    { id: 'in-progress', label: 'In progress' },
    { id: 'review', label: 'Due' },
  ];

  return (
    <aside className="flex flex-col gap-3 lg:w-80 lg:border-l lg:pl-5 lg:border-zinc-200 dark:border-zinc-800">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
          Your library
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Drag any topic onto a day on the calendar.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="relative flex gap-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`relative z-10 flex-1 text-xs font-semibold py-1.5 px-2 rounded-md transition ${
              filter === t.id ? 'text-white' : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {filter === t.id && (
              <motion.span
                layoutId="tab-pill"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-md bg-gradient-to-br from-indigo-500 to-violet-500 z-[-1]"
              />
            )}
            {t.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto min-h-[200px] pr-1 space-y-2">
        <AnimatePresence initial={false}>
          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 px-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-700"
            >
              <Sparkles className="h-5 w-5 mx-auto mb-2 text-zinc-400" />
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                Nothing here
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Try another filter.</p>
            </motion.div>
          )}

          {filtered.map((t) => {
            const mastery = masteries[t.slug];
            const isDragging = draggingSlug === t.slug;
            return (
              <motion.div
                key={t.slug}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                draggable
                onDragStart={(e) => {
                  const ev = e as unknown as DragEvent;
                  ev.dataTransfer?.setData('text/topic-slug', t.slug);
                  setDraggingSlug(t.slug);
                }}
                onDragEnd={() => setDraggingSlug(null)}
                onPointerMove={spotMove}
                className={`group relative cursor-grab active:cursor-grabbing rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition ${
                  isDragging ? 'opacity-50 scale-95' : ''
                }`}
              >
                <SpotlightOverlay className="rounded-xl" color="color-mix(in oklab, var(--primary) 16%, transparent)" />
                <div className="relative flex items-start gap-2">
                  <GripVertical className="h-4 w-4 text-zinc-300 dark:text-zinc-700 mt-0.5 opacity-0 group-hover:opacity-100 transition" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-0.5 ${LEVEL_STYLES[t.level] ?? ''}`}>
                        {t.level}
                      </span>
                      {mastery && MASTERY_MEDAL[mastery.masteryLevel] && (
                        <span className="text-sm" title={mastery.masteryLevel}>
                          {MASTERY_MEDAL[mastery.masteryLevel]}
                        </span>
                      )}
                      {t.inProgress && (
                        <span className="text-[9px] font-bold uppercase tracking-wider rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5">
                          live
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2">
                      {t.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-zinc-500">
                      <Clock className="h-3 w-3" />
                      {t.estimatedMinutes}m
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </aside>
  );
}
