import { Brain, Compass } from 'lucide-react';
import { SpotlightCard } from '@/components/animations/SpotlightCard';
import type { CalloutKind } from '@/lib/lesson-callouts';

const KIND_META: Record<
  CalloutKind,
  { Icon: typeof Brain; gradientTo: string }
> = {
  'mental-model': { Icon: Brain, gradientTo: 'to-emerald-500/5' },
  framework: { Icon: Compass, gradientTo: 'to-sky-500/5' },
};

/**
 * Renders the Learn depth-contract blockquotes (🧠 Mental model / 🧭 Framework)
 * as insight cards instead of plain quotes. Children are rendered untouched —
 * the emoji stays in the body as the visual anchor, which keeps this safe
 * while the blockquote streams in progressively.
 *
 * No mount animation on purpose: during streaming ReactMarkdown re-renders per
 * token and the finalized message remounts once — an entrance animation would
 * fire at both boundaries.
 */
export function LessonCallout({
  kind,
  children,
}: {
  kind: CalloutKind;
  children: React.ReactNode;
}) {
  const { Icon, gradientTo } = KIND_META[kind];
  return (
    <SpotlightCard
      role="note"
      className={`my-3 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background ${gradientTo} not-prose`}
    >
      <div className="absolute inset-y-0 start-0 w-1 bg-gradient-to-b from-primary/60 to-primary/15" />
      <div className="flex gap-3 px-4 py-3">
        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0 text-sm text-foreground/90 leading-relaxed [&>p]:my-1 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
          {children}
        </div>
      </div>
    </SpotlightCard>
  );
}
