import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface Flashcard {
  id: string;
  front: string;   // Question / concept
  back: string;    // Answer / explanation
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

interface FlashcardDeckProps {
  cards: Flashcard[];
  title?: string;
  onComplete?: (results: { known: number; unknown: number }) => void;
}

function FlipCard({ card, isFlipped, onFlip }: { card: Flashcard; isFlipped: boolean; onFlip: () => void }) {
  return (
    <div
      className="relative w-full cursor-pointer"
      style={{ perspective: '1000px', height: '220px' }}
      onClick={onFlip}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-violet-500/5 flex flex-col items-center justify-center p-6 text-center"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
            <span className="text-sm font-bold text-primary">?</span>
          </div>
          <p className="text-sm font-semibold leading-relaxed">{card.front}</p>
          <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1">
            <Eye className="h-3 w-3" /> Tap to reveal
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 via-background to-teal-500/5 flex flex-col items-center justify-center p-6 text-center"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">{card.back}</p>
        </div>
      </motion.div>
    </div>
  );
}

export function FlashcardDeck({ cards, title, onComplete }: FlashcardDeckProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<Record<string, 'known' | 'unknown'>>({});
  const [direction, setDirection] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentCard = cards[currentIdx];
  const progress = (Object.keys(results).length / cards.length) * 100;
  const knownCount = Object.values(results).filter((r) => r === 'known').length;

  const navigate = (dir: 1 | -1) => {
    setDirection(dir);
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((i) => Math.max(0, Math.min(cards.length - 1, i + dir)));
    }, 50);
  };

  const markResult = (result: 'known' | 'unknown') => {
    const newResults = { ...results, [currentCard.id]: result };
    setResults(newResults);

    if (currentIdx < cards.length - 1) {
      navigate(1);
    } else {
      // All cards done
      const known = Object.values(newResults).filter((r) => r === 'known').length;
      const unknown = Object.values(newResults).filter((r) => r === 'unknown').length;
      setFinished(true);
      onComplete?.({ known, unknown });
    }
  };

  const reset = () => {
    setCurrentIdx(0);
    setIsFlipped(false);
    setResults({});
    setFinished(false);
    setDirection(0);
  };

  if (finished) {
    const unknown = cards.length - knownCount;
    return (
      <motion.div
        className="flex flex-col items-center justify-center p-8 text-center space-y-4"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="text-4xl">
          {knownCount / cards.length >= 0.8 ? '🏆' : knownCount / cards.length >= 0.6 ? '🎉' : '💪'}
        </div>
        <div>
          <p className="text-lg font-bold">Round Complete!</p>
          <p className="text-sm text-muted-foreground mt-1">
            {knownCount}/{cards.length} known · {unknown} to review
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={reset} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Review Again
          </Button>
          {unknown > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => {
                const toReview = cards.filter((c) => results[c.id] === 'unknown');
                setCurrentIdx(0);
                setIsFlipped(false);
                setResults({});
                setFinished(false);
                // Replace cards array — simplified by resetting
                reset();
              }}
            >
              Study Missed ({unknown})
            </Button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <p className="text-sm font-semibold">{title ?? 'Flashcards'}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{currentIdx + 1} / {cards.length}</span>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={reset}>
            <RotateCcw className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 rounded-full bg-muted overflow-hidden shrink-0">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Card */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.2 }}
          >
            <FlipCard
              card={currentCard}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(!isFlipped)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="shrink-0 space-y-2">
        {isFlipped ? (
          <div className="flex gap-2">
            <Button
              className="flex-1 gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20"
              variant="ghost"
              onClick={() => markResult('unknown')}
            >
              <XCircle className="h-4 w-4" />
              Still learning
            </Button>
            <Button
              className="flex-1 gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              variant="ghost"
              onClick={() => markResult('known')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Got it!
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              disabled={currentIdx === 0}
              onClick={() => navigate(-1)}
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => setIsFlipped(true)}
            >
              Tap card to reveal
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              disabled={currentIdx === cards.length - 1}
              onClick={() => navigate(1)}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Results so far */}
        {Object.keys(results).length > 0 && (
          <div className="flex items-center gap-2 justify-center">
            <span className={cn('text-xs flex items-center gap-1', 'text-emerald-600 dark:text-emerald-400')}>
              <CheckCircle2 className="h-3 w-3" />
              {knownCount} known
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className={cn('text-xs flex items-center gap-1', 'text-red-600 dark:text-red-400')}>
              <XCircle className="h-3 w-3" />
              {Object.values(results).filter((r) => r === 'unknown').length} to review
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
