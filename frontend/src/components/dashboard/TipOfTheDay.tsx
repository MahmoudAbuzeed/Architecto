import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X, ArrowRight } from 'lucide-react';
import { pickTip, type DashboardTip, type TipAudience } from '@/lib/dashboard-tips';
import { useFeatureFlagStore } from '@/store/feature-flags.store';

const DISMISS_KEY = 'architecto:tip:dismissed';

interface Props {
  audience?: TipAudience;
}

export function TipOfTheDay({ audience = 'solo' }: Props) {
  const flags = useFeatureFlagStore((s) => s.flags);
  const flagsLoaded = useFeatureFlagStore((s) => s.loaded);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [tip, setTip] = useState<DashboardTip | null>(null);

  // Pick once flags are known, so tips for disabled features (interview,
  // company prep, teams…) never surface as dead links.
  useEffect(() => {
    if (dismissed || !flagsLoaded || tip) return;
    setTip(pickTip(audience, (flag) => !flag || flags[flag] !== false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dismissed, flagsLoaded, audience]);

  const onDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  if (dismissed || !tip) return null;

  const Icon = tip.icon;

  return (
    <AnimatePresence>
      <motion.div
        key={tip.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.25 }}
        className="mb-6 rounded-2xl border bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-transparent bg-card p-4 sm:p-5"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Lightbulb className="h-3 w-3" />
              Tip of the day
            </div>
            <h3 className="text-sm font-semibold sm:text-base">{tip.title}</h3>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{tip.body}</p>
            {tip.href && tip.cta && (
              <Link
                to={tip.href}
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                {tip.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss tip"
            onClick={onDismiss}
            className="shrink-0 rounded p-1 text-muted-foreground/60 hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
