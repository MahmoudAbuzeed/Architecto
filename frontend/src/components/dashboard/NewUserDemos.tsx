import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lottie from 'lottie-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { DASHBOARD_DEMOS, type DemoAudience, type DashboardDemo } from '@/lib/dashboard-demos';
import { useFeatureFlagStore } from '@/store/feature-flags.store';

const DISMISSED_KEY = 'architecto:demos:dismissed';

interface Props {
  audience?: DemoAudience;
}

function readDismissed(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeDismissed(ids: Set<string>) {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}

export function NewUserDemos({ audience = 'solo' }: Props) {
  const navigate = useNavigate();
  const flags = useFeatureFlagStore((s) => s.flags);
  const flagsLoaded = useFeatureFlagStore((s) => s.loaded);
  const [dismissed, setDismissed] = useState<Set<string>>(() => readDismissed());

  const visible = useMemo(
    () =>
      DASHBOARD_DEMOS.filter(
        (d) =>
          (!d.audience || d.audience === 'all' || d.audience === audience) &&
          !dismissed.has(d.id) &&
          // Hide cards for flag-disabled features (no dead links)
          (!d.flag || !flagsLoaded || flags[d.flag] !== false),
      ),
    [audience, dismissed, flags, flagsLoaded],
  );

  const dismissCard = (id: string) => {
    const next = new Set(dismissed);
    next.add(id);
    writeDismissed(next);
    setDismissed(next);
  };

  const dismissAll = () => {
    const next = new Set([...dismissed, ...DASHBOARD_DEMOS.map((d) => d.id)]);
    writeDismissed(next);
    setDismissed(next);
  };

  if (visible.length === 0) return null;

  return (
    <section className="mb-10" aria-label="Getting started demos">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Getting started
          </div>
          <h2 className="text-xl font-semibold sm:text-2xl">Take a quick tour</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            A few things you can try in your first week.
          </p>
        </div>
        <button
          type="button"
          onClick={dismissAll}
          className="shrink-0 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Skip tour
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {visible.map((demo, i) => (
            <DemoCard
              key={demo.id}
              demo={demo}
              index={i}
              onTry={() => navigate(demo.href)}
              onDismiss={() => dismissCard(demo.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}

interface DemoCardProps {
  demo: DashboardDemo;
  index: number;
  onTry: () => void;
  onDismiss: () => void;
}

function DemoCard({ demo, index, onTry, onDismiss }: DemoCardProps) {
  const Icon = demo.icon;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${demo.accent} bg-card p-5`}
    >
      <button
        type="button"
        aria-label={`Dismiss ${demo.title}`}
        onClick={onDismiss}
        className="absolute right-2 top-2 z-10 rounded p-1 text-muted-foreground/60 hover:bg-muted hover:text-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="mb-4 flex h-32 items-center justify-center">
        {demo.lottie ? (
          <Lottie
            animationData={demo.lottie}
            loop
            autoplay
            style={{ width: 128, height: 128 }}
          />
        ) : (
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, 4, -4, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className={`flex h-20 w-20 items-center justify-center rounded-2xl ${demo.iconBg}`}
          >
            <Icon className="h-10 w-10" />
          </motion.div>
        )}
      </div>

      <h3 className="mb-1 text-base font-semibold">{demo.title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground line-clamp-3">
        {demo.description}
      </p>
      <button
        type="button"
        onClick={onTry}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        {demo.cta}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
