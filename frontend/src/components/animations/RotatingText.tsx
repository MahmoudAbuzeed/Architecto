import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useJuice } from '@/hooks/useJuice';

interface RotatingTextProps {
  words: string[];
  className?: string;
  /** ms each word stays before rotating. */
  interval?: number;
}

/**
 * Cycles through `words`, sliding each in/out (React Bits "RotatingText").
 * Shows the first word statically under reduced motion.
 */
export function RotatingText({ words, className, interval = 2600 }: RotatingTextProps) {
  const { reduced } = useJuice();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduced || words.length <= 1) return;
    const id = setInterval(() => setI((v) => (v + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [reduced, words.length, interval]);

  if (reduced || words.length <= 1) {
    return <span className={className}>{words[0]}</span>;
  }

  return (
    <span className={cn('relative inline-flex overflow-hidden align-bottom', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block whitespace-nowrap"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
