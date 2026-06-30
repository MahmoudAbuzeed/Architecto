import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { useChatStore } from '@/store/chat.store';
import { useArchieStore, type ArchieMood } from '@/store/archie.store';
import { useSettingsStore } from '@/store/settings.store';
import { useJuice } from '@/hooks/useJuice';
import { cn } from '@/lib/utils';

/**
 * Reactive mascot for the lesson view. A small inline-SVG face (no asset, no
 * font) that mirrors Archie's mood: thinking while the tutor streams, proud on
 * a correct answer, encouraging on a wrong one, celebrating at completion. All
 * motion funnels through `useJuice`, so it goes still under reduced motion.
 */

const MOOD_COPY: Record<ArchieMood, string> = {
  idle: 'Archie',
  thinking: 'Thinking…',
  celebrating: 'Nailed it!',
  encouraging: 'Almost — keep going',
  proud: 'Nice.',
  curious: 'Ooh, this one’s good',
};

// Whole-face motion per mood (looping ones run only at idle/thinking).
function moodAnimation(
  mood: ArchieMood,
  reduced: boolean,
): { animate: Record<string, number[]>; transition: Transition } {
  if (reduced) return { animate: {}, transition: {} };
  switch (mood) {
    case 'thinking':
      return {
        animate: { rotate: [-4, 4, -4] },
        transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'celebrating':
      return {
        animate: { y: [0, -6, 0], rotate: [0, -8, 8, 0] },
        transition: { duration: 0.6, repeat: 2 },
      };
    case 'proud':
      return { animate: { scale: [1, 1.18, 1] }, transition: { duration: 0.4 } };
    case 'encouraging':
      return {
        animate: { rotate: [0, -7, 7, 0] },
        transition: { duration: 0.5 },
      };
    case 'curious':
      return {
        animate: { rotate: [0, 9, 0], scale: [1, 1.06, 1] },
        transition: { duration: 0.6 },
      };
    default:
      return {
        animate: { y: [0, -2, 0] },
        transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
      };
  }
}

// Mouth shape per mood.
function Mouth({ mood }: { mood: ArchieMood }) {
  switch (mood) {
    case 'celebrating':
    case 'proud':
      return <path d="M9 14.5 Q12 18 15 14.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />;
    case 'curious':
      return <circle cx="12" cy="15" r="1.4" fill="currentColor" />;
    case 'encouraging':
      return <path d="M9.5 15 Q12 16.6 14.5 15" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />;
    case 'thinking':
      return <path d="M10 15.2 H14" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />;
    default:
      return <path d="M10 14.8 Q12 16.4 14 14.8" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />;
  }
}

// Eyes per mood.
function Eyes({ mood }: { mood: ArchieMood }) {
  if (mood === 'proud' || mood === 'celebrating') {
    // happy closed arcs
    return (
      <>
        <path d="M8 11 Q9.3 9.6 10.6 11" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M13.4 11 Q14.7 9.6 16 11" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </>
    );
  }
  const r = mood === 'curious' ? 1.5 : 1.1;
  const cy = mood === 'thinking' ? 10 : 10.8;
  return (
    <>
      <circle cx="9.3" cy={cy} r={r} fill="currentColor" />
      <circle cx="14.7" cy={cy} r={r} fill="currentColor" />
    </>
  );
}

export function Archie({ size = 30 }: { size?: number }) {
  const enabled = useSettingsStore((s) => s.archieEnabled);
  const explicit = useArchieStore((s) => s.mood);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const { reduced } = useJuice();

  if (!enabled) return null;

  const mood: ArchieMood =
    explicit !== 'idle' ? explicit : isStreaming ? 'thinking' : 'idle';
  const { animate, transition } = moodAnimation(mood, reduced);

  const accent =
    mood === 'celebrating' || mood === 'proud'
      ? 'text-emerald-500'
      : mood === 'encouraging'
        ? 'text-amber-500'
        : 'text-primary';

  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className={cn('shrink-0', accent)}
        animate={animate}
        transition={transition}
      >
        {/* mortarboard cap — signals "tutor" */}
        <path d="M3 6.5 L12 3 L21 6.5 L12 10 Z" fill="currentColor" opacity="0.9" />
        <path d="M18 7.6 V11.2" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
        {/* head */}
        <circle cx="12" cy="13.5" r="6.4" fill="currentColor" opacity="0.12" />
        <circle cx="12" cy="13.5" r="6.4" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.4" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {/* thinking dot */}
        {mood === 'thinking' && !reduced && (
          <motion.circle
            cx="19" cy="6.5" r="1.1" fill="currentColor"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </motion.svg>
      <span className="text-[10px] font-medium text-muted-foreground whitespace-nowrap hidden sm:inline">
        {MOOD_COPY[mood]}
      </span>
    </div>
  );
}
