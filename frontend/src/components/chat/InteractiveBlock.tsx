import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Lightbulb, Code2, RotateCcw, ChevronDown, GripVertical, Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { celebrate } from '@/lib/celebrate';
import { useJuice } from '@/hooks/useJuice';
import { WRONG_ANSWER_QUIPS, pickQuip } from '@/lib/quips';
import { getLanguageByCode } from '@/lib/languages';
import { getExerciseStrings } from '@/lib/exercise-i18n';
import { useChatStore } from '@/store/chat.store';

/**
 * "Continue / next" arrow that respects the session's reading direction.
 * In RTL languages (Arabic dialects) the forward arrow must point left.
 */
function ForwardArrow({ className }: { className?: string }) {
  const lang = useChatStore((s) => s.currentSession?.language);
  const isRtl = lang ? getLanguageByCode(lang).dir === 'rtl' : false;
  const Icon = isRtl ? ArrowLeft : ArrowRight;
  return <Icon className={className} />;
}

/**
 * Localized UI chrome for exercises, keyed off the active session's language.
 * `wrongQuips` is the language-appropriate wrong-answer quip pool (null → use
 * the default English pool).
 */
function useExerciseStrings() {
  const lang = useChatStore((s) => s.currentSession?.language);
  return getExerciseStrings(lang);
}
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// ─── Shared Types ─────────────────────────────────────────────────────────────

export type ExerciseType = 'mcq' | 'fill' | 'code' | 'order' | 'scenario' | 'debug';

interface ExerciseResult {
  correct: boolean;
  xpEarned: number;
}

// ─── MCQ Exercise ─────────────────────────────────────────────────────────────

interface MCQData {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
  hint?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

function MCQExercise({ data }: { data: MCQData }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<ExerciseResult | null>(null);
  const { s: t, wrongQuips } = useExerciseStrings();
  const [wrongQuip] = useState(() => pickQuip(wrongQuips ?? WRONG_ANSWER_QUIPS));
  const recordExerciseResult = useChatStore((s) => s.recordExerciseResult);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const juice = useJuice();

  const submit = (idx: number) => {
    if (revealed) return;
    setSelected(idx);
    setRevealed(true);
    const correct = idx === data.correct;
    const xpEarned = correct ? 5 : 0;
    setResult({ correct, xpEarned });
    recordExerciseResult(correct);
    if (correct) celebrate('micro');
  };

  const reset = () => {
    setSelected(null);
    setRevealed(false);
    setShowHint(false);
    setResult(null);
  };

  const diffColor = data.difficulty === 'easy'
    ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
    : data.difficulty === 'hard'
      ? 'text-red-500 bg-red-500/10 border-red-500/20'
      : 'text-amber-500 bg-amber-500/10 border-amber-500/20';

  return (
    <motion.div
      className="my-3 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-violet-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
            <span className="text-xs font-bold text-primary">?</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.quickCheck}</span>
              {data.difficulty && (
                <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded-full border', diffColor)}>
                  {t.difficulty(data.difficulty)}
                </span>
              )}
            </div>
            <p className="text-sm font-medium leading-snug">{data.question}</p>
          </div>
        </div>

        <div className="space-y-2">
          {data.options.map((opt, i) => {
            const isSelected = selected === i;
            const isCorrect = i === data.correct;
            const showCorrect = revealed && isCorrect;
            const showWrong = revealed && isSelected && !isCorrect;

            return (
              <motion.button
                key={i}
                onClick={() => submit(i)}
                disabled={revealed}
                className={cn(
                  'w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-all duration-200',
                  !revealed && 'hover:border-primary/40 hover:bg-primary/5 cursor-pointer',
                  showCorrect && 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
                  showWrong && 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400',
                  !revealed && 'border-border/50 bg-background',
                  revealed && !showCorrect && !showWrong && 'border-border/30 bg-muted/20 text-muted-foreground',
                )}
                whileHover={!revealed ? { scale: 1.01 } : {}}
                whileTap={!revealed ? juice.tap : {}}
                animate={showCorrect ? juice.pop : showWrong ? juice.shake : undefined}
                transition={showCorrect ? juice.popTransition : showWrong ? juice.shakeTransition : undefined}
              >
                <div className="flex items-center gap-2.5">
                  <span className={cn(
                    'w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0',
                    showCorrect ? 'border-emerald-500 bg-emerald-500 text-white' :
                    showWrong ? 'border-red-500 bg-red-500 text-white' :
                    'border-muted-foreground/30 text-muted-foreground',
                  )}>
                    {showCorrect ? '✓' : showWrong ? '✗' : String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              className={cn(
                'mt-3 px-3 py-2.5 rounded-lg border flex items-start gap-2',
                result.correct
                  ? 'border-emerald-500/30 bg-emerald-500/10'
                  : 'border-red-500/30 bg-red-500/10',
              )}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {result.correct ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={cn('text-xs font-semibold', result.correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400')}>
                  {result.correct ? t.correctXp(result.xpEarned) : `${wrongQuip} ${t.theAnswerIs(data.options[data.correct])}`}
                </p>
                {data.explanation && (
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{data.explanation}</p>
                )}
              </div>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0" onClick={reset}>
                <RotateCcw className="h-3 w-3" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {result && selected !== null && (
          <div className="mt-2 flex justify-end">
            <Button
              size="sm"
              className="h-7 text-xs gap-1"
              onClick={() => {
                const letter = String.fromCharCode(65 + selected);
                sendMessage(
                  `[EXERCISE_RESULT] MCQ answer: "${data.question}" — I selected ${letter}) ${data.options[selected]}. Result: ${result.correct ? 'CORRECT' : `WRONG (correct: ${data.options[data.correct]})`}. Please continue teaching.`,
                );
              }}
            >
              {t.continue} <ForwardArrow className="h-3 w-3" />
            </Button>
          </div>
        )}

        {data.hint && !revealed && (
          <div className="mt-2">
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-1.5 text-[11px] text-amber-600 hover:text-amber-500 font-medium"
            >
              <Lightbulb className="h-3 w-3" />
              {showHint ? t.hideHint : t.showHint}
              <ChevronDown className={cn('h-3 w-3 transition-transform', showHint && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {showHint && (
                <motion.p
                  className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 pl-5 italic"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  {data.hint}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Word Bank (replaces Fill-in-the-Blank) ──────────────────────────────────

interface FillData {
  template: string;       // "A ___[cache] stores data in ___[memory] for fast access"
  distractors?: string[]; // Extra wrong options for the word bank
  explanation?: string;
  hint?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

function parseFillTemplate(template: string): { segments: string[]; blanks: string[] } {
  const segments: string[] = [];
  const blanks: string[] = [];
  const regex = /___\[([^\]]+)\]/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(template)) !== null) {
    segments.push(template.slice(last, match.index));
    blanks.push(match[1]);
    last = match.index + match[0].length;
  }
  segments.push(template.slice(last));
  return { segments, blanks };
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function FillExercise({ data }: { data: FillData }) {
  const { segments, blanks } = parseFillTemplate(data.template);
  const [selections, setSelections] = useState<(string | null)[]>(blanks.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const { s: t, wrongQuips } = useExerciseStrings();
  const [wrongQuip] = useState(() => pickQuip(wrongQuips ?? WRONG_ANSWER_QUIPS));
  const recordExerciseResult = useChatStore((s) => s.recordExerciseResult);
  const sendMessage = useChatStore((s) => s.sendMessage);

  // Build shuffled word bank: correct answers + distractors
  const [wordBank] = useState(() => {
    const extras = data.distractors || [];
    return shuffleArray([...blanks, ...extras]);
  });

  // Which words are still available (not placed in a slot)
  const usedWords = selections.filter((s): s is string => s !== null);

  const handleWordClick = (word: string) => {
    if (revealed) return;

    // If a slot is active, place the word there
    if (activeSlot !== null && selections[activeSlot] === null) {
      const newSel = [...selections];
      newSel[activeSlot] = word;
      setSelections(newSel);
      // Auto-advance to next empty slot
      const nextEmpty = newSel.findIndex((s, i) => s === null && i > activeSlot);
      setActiveSlot(nextEmpty >= 0 ? nextEmpty : newSel.findIndex((s) => s === null));
      return;
    }

    // Otherwise, place in first empty slot
    const emptyIdx = selections.findIndex((s) => s === null);
    if (emptyIdx >= 0) {
      const newSel = [...selections];
      newSel[emptyIdx] = word;
      setSelections(newSel);
      // Advance active slot
      const nextEmpty = newSel.findIndex((s) => s === null);
      setActiveSlot(nextEmpty >= 0 ? nextEmpty : null);
    }
  };

  const handleSlotClick = (idx: number) => {
    if (revealed) return;
    if (selections[idx] !== null) {
      // Remove word from slot, return to bank
      const newSel = [...selections];
      newSel[idx] = null;
      setSelections(newSel);
      setActiveSlot(idx);
    } else {
      setActiveSlot(idx);
    }
  };

  const submit = () => {
    const r = blanks.map((b, i) => (selections[i] || '').toLowerCase() === b.toLowerCase());
    setResults(r);
    setRevealed(true);
    const allCorrect = r.every(Boolean);
    recordExerciseResult(allCorrect);
    if (allCorrect) celebrate('micro');
  };

  const reset = () => {
    setSelections(blanks.map(() => null));
    setRevealed(false);
    setResults([]);
    setShowHint(false);
    setActiveSlot(null);
  };

  const allCorrect = results.length > 0 && results.every(Boolean);
  const correctCount = results.filter(Boolean).length;
  const allFilled = selections.every((s) => s !== null);

  return (
    <motion.div
      className="my-3 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 via-background to-orange-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-amber-600">🧩</span>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.wordBank}</span>
        </div>

        {/* Sentence with clickable slots */}
        <div className="text-sm leading-8 flex flex-wrap items-center gap-x-1">
          {segments.map((seg, i) => (
            <span key={i}>
              <span>{seg}</span>
              {i < blanks.length && (
                <motion.button
                  onClick={() => handleSlotClick(i)}
                  disabled={revealed}
                  className={cn(
                    'inline-flex items-center gap-1 mx-1 px-2.5 py-0.5 rounded-lg border-2 border-dashed text-sm font-medium transition-all min-w-[80px] justify-center',
                    !revealed && !selections[i] && activeSlot === i && 'border-primary bg-primary/10 shadow-sm',
                    !revealed && !selections[i] && activeSlot !== i && 'border-muted-foreground/30 text-muted-foreground/50',
                    !revealed && selections[i] && 'border-primary/50 bg-primary/5 text-foreground border-solid',
                    revealed && results[i] && 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-solid',
                    revealed && !results[i] && 'border-red-500 bg-red-500/10 text-red-600 border-solid',
                  )}
                  whileTap={!revealed ? { scale: 0.95 } : undefined}
                >
                  {selections[i] || (activeSlot === i ? '?' : '···')}
                  {revealed && (
                    <span className="ml-0.5">
                      {results[i]
                        ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 inline" />
                        : <XCircle className="h-3.5 w-3.5 text-red-500 inline" />}
                    </span>
                  )}
                </motion.button>
              )}
            </span>
          ))}
        </div>

        {/* Word bank chips */}
        {!revealed && (
          <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-dashed border-muted-foreground/20">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider self-center mr-1">{t.pick}</span>
            {wordBank.map((word, i) => {
              const usedCount = usedWords.filter((w) => w === word).length;
              const thisWordIndex = wordBank.slice(0, i).filter((w) => w === word).length;
              const isThisOneUsed = thisWordIndex < usedCount;

              return (
                <motion.button
                  key={`${word}-${i}`}
                  onClick={() => handleWordClick(word)}
                  disabled={isThisOneUsed}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                    isThisOneUsed
                      ? 'opacity-30 cursor-not-allowed border-muted bg-muted/50 text-muted-foreground'
                      : 'border-primary/30 bg-primary/5 text-foreground hover:bg-primary/15 hover:border-primary/50 cursor-pointer shadow-sm',
                  )}
                  whileHover={!isThisOneUsed ? { scale: 1.05 } : undefined}
                  whileTap={!isThisOneUsed ? { scale: 0.95 } : undefined}
                >
                  {word}
                </motion.button>
              );
            })}
          </div>
        )}

        <AnimatePresence>
          {revealed && (
            <motion.div
              className={cn(
                'mt-3 px-3 py-2 rounded-lg border text-xs',
                allCorrect ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
              )}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {allCorrect
                ? t.fillPerfect(blanks.length, blanks.length * 5)
                : `${wrongQuip} ${t.fillPartial(correctCount, blanks.length, blanks.join(', '))}`}
              {data.explanation && <p className="mt-1 text-muted-foreground">{data.explanation}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-3">
          {!revealed ? (
            <Button size="sm" className="h-7 text-xs" onClick={submit} disabled={!allFilled}>
              {t.checkAnswers}
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={reset}>
                <RotateCcw className="h-3 w-3" /> {t.tryAgain}
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 ml-auto"
                onClick={() => {
                  const answerDetail = blanks.map((b, i) => `"${selections[i]}" (correct: "${b}")`).join(', ');
                  sendMessage(
                    `[EXERCISE_RESULT] Word-bank: ${correctCount}/${blanks.length} correct. My answers: ${answerDetail}. Please continue teaching.`,
                  );
                }}
              >
                {t.continue} <ForwardArrow className="h-3 w-3" />
              </Button>
            </>
          )}
          {data.hint && !revealed && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-500 font-medium"
            >
              <Lightbulb className="h-3 w-3" />
              {t.hint}
            </button>
          )}
        </div>

        <AnimatePresence>
          {showHint && (
            <motion.p
              className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 italic"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {data.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Drag-and-Drop Ordering ───────────────────────────────────────────────────

interface OrderData {
  instruction: string;
  items: string[];
  correct: number[];   // correct order as indices into items
  explanation?: string;
}

function SortableItem({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex items-center gap-2.5 px-3 py-2 rounded-lg border bg-background text-sm cursor-grab active:cursor-grabbing',
        isDragging ? 'border-primary/50 bg-primary/5 shadow-lg z-50 opacity-90' : 'border-border/50 hover:border-primary/30',
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
      <span className="flex-1">{children}</span>
    </div>
  );
}

function OrderExercise({ data }: { data: OrderData }) {
  const [order, setOrder] = useState<string[]>(data.items.map((_, i) => String(i)));
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(false);
  const { s: t, wrongQuips } = useExerciseStrings();
  const [wrongQuip] = useState(() => pickQuip(wrongQuips ?? WRONG_ANSWER_QUIPS));
  const recordExerciseResult = useChatStore((s) => s.recordExerciseResult);
  const sendMessage = useChatStore((s) => s.sendMessage);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (revealed) return;
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setOrder((items) => {
        const oldIdx = items.indexOf(String(active.id));
        const newIdx = items.indexOf(String(over.id));
        return arrayMove(items, oldIdx, newIdx);
      });
    }
  };

  const submit = () => {
    const isCorrect = data.correct.every((correctIdx, pos) => order[pos] === String(correctIdx));
    setCorrect(isCorrect);
    setRevealed(true);
    recordExerciseResult(isCorrect);
    if (isCorrect) celebrate('micro');
  };

  const reset = () => {
    setOrder(data.items.map((_, i) => String(i)));
    setRevealed(false);
    setCorrect(false);
  };

  return (
    <motion.div
      className="my-3 rounded-xl border border-teal-500/20 bg-gradient-to-br from-teal-500/5 via-background to-cyan-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-teal-600">↕</span>
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.dragToOrder}</span>
            <p className="text-sm font-medium">{data.instruction}</p>
          </div>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {order.map((id, pos) => (
                <div key={id} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0">
                    {pos + 1}
                  </span>
                  <SortableItem id={id}>
                    <span className={cn(
                      revealed && data.correct[pos] === Number(id) && 'text-emerald-600 dark:text-emerald-400',
                      revealed && data.correct[pos] !== Number(id) && 'text-red-600 dark:text-red-400',
                    )}>
                      {data.items[Number(id)]}
                    </span>
                  </SortableItem>
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <AnimatePresence>
          {revealed && (
            <motion.div
              className={cn(
                'mt-3 px-3 py-2 rounded-lg border text-xs',
                correct ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
              )}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {correct ? t.orderPerfect : `${wrongQuip} ${t.orderCorrect(data.correct.map((i) => data.items[i]).join(' → '))}`}
              {data.explanation && <p className="mt-1 text-muted-foreground">{data.explanation}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-3">
          {!revealed ? (
            <Button size="sm" className="h-7 text-xs" onClick={submit}>{t.checkOrder}</Button>
          ) : (
            <>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={reset}>
                <RotateCcw className="h-3 w-3" /> {t.tryAgain}
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 ml-auto"
                onClick={() => {
                  const myOrder = order.map((id) => data.items[Number(id)]).join(' → ');
                  sendMessage(
                    `[EXERCISE_RESULT] Ordering exercise: "${data.instruction}" — My order: ${myOrder}. Result: ${correct ? 'CORRECT' : 'WRONG'}. Please continue teaching.`,
                  );
                }}
              >
                {t.continue} <ForwardArrow className="h-3 w-3" />
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Inline Code Exercise ─────────────────────────────────────────────────────

interface CodeExerciseData {
  instruction: string;
  starterCode: string;
  language?: string;
  expectedOutput?: string;
  hints?: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
}

function CodeExercise({ data }: { data: CodeExerciseData }) {
  const [code, setCode] = useState(data.starterCode);
  const [showHints, setShowHints] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const { s: t } = useExerciseStrings();
  const sendMessage = useChatStore((s) => s.sendMessage);

  const submit = () => {
    setSubmitted(true);
    celebrate('micro');
  };

  return (
    <motion.div
      className="my-3 rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 via-background to-indigo-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
            <Code2 className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.codeChallenge}</span>
            {data.difficulty && (
              <span className={cn(
                'ml-2 text-[9px] font-semibold px-1.5 py-0.5 rounded-full border',
                data.difficulty === 'easy' ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                data.difficulty === 'hard' ? 'text-red-500 bg-red-500/10 border-red-500/20' :
                'text-amber-500 bg-amber-500/10 border-amber-500/20',
              )}>
                {t.difficulty(data.difficulty)}
              </span>
            )}
            <p className="text-sm font-medium mt-0.5">{data.instruction}</p>
          </div>
        </div>

        <div dir="ltr" className="rounded-lg overflow-hidden border border-border/50">
          <div className="flex items-center justify-between bg-muted/80 px-3 py-1.5">
            <span className="text-[10px] font-mono text-muted-foreground">{data.language || 'code'}</span>
            <span className="text-[10px] text-muted-foreground">{t.editBelow}</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full p-3 bg-muted/30 text-sm font-mono text-foreground/90 resize-y min-h-[100px] outline-none focus:bg-muted/50 transition-colors"
            spellCheck={false}
          />
        </div>

        {data.expectedOutput && (
          <div className="mt-2 px-3 py-2 rounded-lg bg-muted/30 border border-border/30">
            <p className="text-[10px] text-muted-foreground font-mono">{t.expected} <span className="text-foreground/70">{data.expectedOutput}</span></p>
          </div>
        )}

        <AnimatePresence>
          {submitted && (
            <motion.div
              className="mt-3 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-400"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              {t.codeSubmitted}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-3">
          {!submitted ? (
            <Button size="sm" className="h-7 text-xs gap-1" onClick={submit}>
              <Zap className="h-3 w-3" /> {t.submitSolution}
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setSubmitted(false)}>
                <RotateCcw className="h-3 w-3" /> {t.edit}
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 ml-auto"
                onClick={() =>
                  sendMessage(
                    `[EXERCISE_RESULT] Code exercise: "${data.instruction}"\nMy solution:\n\`\`\`${data.language ?? 'code'}\n${code}\n\`\`\`\nPlease review and continue teaching.`,
                  )
                }
              >
                {t.shareAndContinue} <ForwardArrow className="h-3 w-3" />
              </Button>
            </>
          )}
          {data.hints && data.hints.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs gap-1 text-amber-600"
              onClick={() => {
                setShowHints(true);
                setHintIdx((i) => Math.min(i + 1, (data.hints?.length ?? 1) - 1));
              }}
            >
              <Lightbulb className="h-3 w-3" />
              {t.hintXofY(hintIdx + 1, data.hints.length)}
            </Button>
          )}
        </div>

        <AnimatePresence>
          {showHints && data.hints?.[hintIdx] && (
            <motion.p
              className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 italic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              💡 {data.hints[hintIdx]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Scenario Exercise (Multi-Step Decision) ─────────────────────────────────

interface ScenarioDecisionOption {
  label: string;
  consequence: string;
  isOptimal: boolean;
}

interface ScenarioDecision {
  question: string;
  options: ScenarioDecisionOption[];
}

interface ScenarioData {
  scenario: string;
  context: string;
  decisions: ScenarioDecision[];
}

function ScenarioExercise({ data }: { data: ScenarioData }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<number[]>([]);
  const [showConsequence, setShowConsequence] = useState(false);
  const [completed, setCompleted] = useState(false);
  const { s: t } = useExerciseStrings();
  const recordExerciseResult = useChatStore((s) => s.recordExerciseResult);
  const sendMessage = useChatStore((s) => s.sendMessage);

  const decisions = data.decisions || [];
  const currentDecision = decisions[currentStep];
  const optimalCount = selections.filter((sel, i) => decisions[i]?.options[sel]?.isOptimal).length;

  const handleSelect = (optionIdx: number) => {
    if (showConsequence) return;
    setSelections([...selections, optionIdx]);
    setShowConsequence(true);
  };

  const handleNext = () => {
    setShowConsequence(false);
    if (currentStep + 1 >= decisions.length) {
      setCompleted(true);
      const allOptimal = optimalCount === decisions.length;
      recordExerciseResult(allOptimal);
      if (allOptimal) celebrate('micro');
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setSelections([]);
    setShowConsequence(false);
    setCompleted(false);
  };

  return (
    <motion.div
      className="my-3 rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-background to-fuchsia-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-purple-600">🎭</span>
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.scenarioChallenge}</span>
            {!completed && (
              <span className="text-[10px] text-muted-foreground ml-2">{t.stepOf(currentStep + 1, decisions.length)}</span>
            )}
          </div>
        </div>

        {/* Scenario context */}
        <div className="mb-3 px-3 py-2 rounded-lg bg-purple-500/5 border border-purple-500/10">
          <p className="text-sm font-medium">{data.scenario}</p>
          <p className="text-xs text-muted-foreground mt-1">{data.context}</p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1 mb-3">
          {decisions.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-all',
                i < currentStep ? (selections[i] !== undefined && decisions[i]?.options[selections[i]]?.isOptimal
                  ? 'bg-emerald-500' : 'bg-amber-500')
                : i === currentStep ? 'bg-purple-500'
                : 'bg-muted',
              )}
            />
          ))}
        </div>

        {!completed && currentDecision && (
          <>
            <p className="text-sm font-medium mb-3">{currentDecision.question}</p>

            <div className="space-y-2">
              {currentDecision.options.map((opt, i) => {
                const isSelected = showConsequence && selections[currentStep] === i;
                return (
                  <motion.button
                    key={i}
                    onClick={() => handleSelect(i)}
                    disabled={showConsequence}
                    className={cn(
                      'w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-all',
                      !showConsequence && 'hover:border-purple-500/40 hover:bg-purple-500/5 cursor-pointer border-border/50',
                      isSelected && opt.isOptimal && 'border-emerald-500/40 bg-emerald-500/10',
                      isSelected && !opt.isOptimal && 'border-amber-500/40 bg-amber-500/10',
                      showConsequence && !isSelected && 'border-border/30 bg-muted/20 text-muted-foreground',
                    )}
                    whileHover={!showConsequence ? { scale: 1.01 } : {}}
                  >
                    <span className="font-medium">{opt.label}</span>
                    <AnimatePresence>
                      {showConsequence && isSelected && (
                        <motion.p
                          className="text-xs text-muted-foreground mt-1"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          {opt.consequence}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>

            {showConsequence && (
              <div className="mt-3 flex justify-end">
                <Button size="sm" className="h-7 text-xs gap-1" onClick={handleNext}>
                  {currentStep + 1 < decisions.length ? t.nextDecision : t.seeResults} <ForwardArrow className="h-3 w-3" />
                </Button>
              </div>
            )}
          </>
        )}

        {completed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className={cn(
              'px-3 py-2.5 rounded-lg border',
              optimalCount === decisions.length
                ? 'border-emerald-500/30 bg-emerald-500/10'
                : 'border-amber-500/30 bg-amber-500/10',
            )}>
              <p className={cn('text-xs font-semibold',
                optimalCount === decisions.length ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400',
              )}>
                {optimalCount === decisions.length
                  ? t.scenarioAllOptimal(decisions.length)
                  : t.scenarioPartial(optimalCount, decisions.length)}
              </p>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={reset}>
                <RotateCcw className="h-3 w-3" /> {t.retry}
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 ml-auto"
                onClick={() => {
                  sendMessage(
                    `[EXERCISE_RESULT] Scenario: "${data.scenario}" — ${optimalCount}/${decisions.length} optimal decisions. Please continue teaching.`,
                  );
                }}
              >
                {t.continue} <ForwardArrow className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Debug Exercise (Find the Bugs) ──────────────────────────────────────────

interface BugInfo {
  line: number;
  /** Verbatim copy of the buggy line — used to re-verify the AI's line number. */
  lineContent?: string;
  description: string;
  hint?: string;
}

interface DebugData {
  title: string;
  description: string;
  code: string;
  language?: string;
  bugs: BugInfo[];
  difficulty?: 'easy' | 'medium' | 'hard';
}

/**
 * AI-generated line numbers are frequently off by one or two — the model
 * miscounts lines inside a JSON-escaped code string. When a bug carries
 * `lineContent`, trust the content instead: find the matching line in the
 * code, preferring the match closest to the declared number. Bugs without
 * a usable anchor keep their declared line.
 */
function resolveBugLines(code: string, bugs: BugInfo[]): BugInfo[] {
  const lines = code.split('\n');
  return bugs.map((bug) => {
    const target = bug.lineContent?.trim();
    if (!target) return bug;
    const matches: number[] = [];
    lines.forEach((l, i) => {
      const t = l.trim();
      if (t && (t === target || t.includes(target) || target.includes(t))) {
        matches.push(i + 1);
      }
    });
    if (matches.length === 0) return bug;
    const closest = matches.reduce((best, m) =>
      Math.abs(m - bug.line) < Math.abs(best - bug.line) ? m : best,
    );
    return { ...bug, line: closest };
  });
}

function DebugExercise({ data }: { data: DebugData }) {
  const [selectedLines, setSelectedLines] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const { s: t, wrongQuips } = useExerciseStrings();
  const [wrongQuip] = useState(() => pickQuip(wrongQuips ?? WRONG_ANSWER_QUIPS));
  const recordExerciseResult = useChatStore((s) => s.recordExerciseResult);
  const sendMessage = useChatStore((s) => s.sendMessage);

  const codeLines = data.code.split('\n');
  const bugs = useMemo(() => resolveBugLines(data.code, data.bugs), [data.code, data.bugs]);
  const bugLines = new Set(bugs.map(b => b.line));
  const foundBugs = [...selectedLines].filter(l => bugLines.has(l)).length;
  const falsePositives = [...selectedLines].filter(l => !bugLines.has(l)).length;

  const toggleLine = (lineNum: number) => {
    if (revealed) return;
    const newSet = new Set(selectedLines);
    if (newSet.has(lineNum)) {
      newSet.delete(lineNum);
    } else {
      newSet.add(lineNum);
    }
    setSelectedLines(newSet);
  };

  const submit = () => {
    setRevealed(true);
    const allFound = foundBugs === data.bugs.length && falsePositives === 0;
    recordExerciseResult(allFound || foundBugs >= Math.ceil(data.bugs.length / 2));
    if (allFound) celebrate('micro');
  };

  const reset = () => {
    setSelectedLines(new Set());
    setRevealed(false);
    setShowHints(false);
  };

  const diffColor = data.difficulty === 'easy'
    ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
    : data.difficulty === 'hard'
      ? 'text-red-500 bg-red-500/10 border-red-500/20'
      : 'text-amber-500 bg-amber-500/10 border-amber-500/20';

  return (
    <motion.div
      className="my-3 rounded-xl border border-rose-500/20 bg-gradient-to-br from-rose-500/5 via-background to-orange-500/5 overflow-hidden"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center shrink-0 mt-0.5">
            <span className="text-xs font-bold text-rose-600">🐛</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.debugChallenge}</span>
              {data.difficulty && (
                <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded-full border', diffColor)}>
                  {t.difficulty(data.difficulty)}
                </span>
              )}
            </div>
            <p className="text-sm font-medium">{data.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{data.description}</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-2">{t.bugsToFind(data.bugs.length)}</p>

        {/* Code display with clickable lines */}
        <div dir="ltr" className="rounded-lg overflow-hidden border border-border/50">
          <div className="flex items-center justify-between bg-muted/80 px-3 py-1.5">
            <span className="text-[10px] font-mono text-muted-foreground">{data.language || 'code'}</span>
            <span className="text-[10px] text-muted-foreground">
              {t.linesSelected(selectedLines.size)}
            </span>
          </div>
          <div className="bg-muted/30 overflow-x-auto">
            {codeLines.map((line, i) => {
              const lineNum = i + 1;
              const isSelected = selectedLines.has(lineNum);
              const isBug = bugLines.has(lineNum);
              const showCorrect = revealed && isBug;
              const showFalsePositive = revealed && isSelected && !isBug;
              const showMissed = revealed && isBug && !isSelected;

              return (
                <button
                  key={i}
                  onClick={() => toggleLine(lineNum)}
                  disabled={revealed}
                  className={cn(
                    'w-full text-left flex items-center gap-0 font-mono text-xs transition-all',
                    !revealed && 'hover:bg-primary/5 cursor-pointer',
                    !revealed && isSelected && 'bg-rose-500/10 border-l-2 border-rose-500',
                    !revealed && !isSelected && 'border-l-2 border-transparent',
                    showCorrect && isSelected && 'bg-emerald-500/10 border-l-2 border-emerald-500',
                    showMissed && 'bg-amber-500/10 border-l-2 border-amber-500',
                    showFalsePositive && 'bg-red-500/10 border-l-2 border-red-500',
                    revealed && !isBug && !isSelected && 'border-l-2 border-transparent',
                  )}
                >
                  <span className="w-8 text-right pr-2 text-muted-foreground/50 select-none shrink-0 py-0.5">
                    {lineNum}
                  </span>
                  <span className="py-0.5 pr-3 whitespace-pre">{line}</span>
                  {revealed && isSelected && isBug && (
                    <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mr-2" />
                  )}
                  {showFalsePositive && (
                    <XCircle className="h-3 w-3 text-red-500 shrink-0 mr-2" />
                  )}
                  {showMissed && (
                    <span className="text-[10px] text-amber-600 shrink-0 mr-2">{t.missed}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bug explanations after reveal */}
        <AnimatePresence>
          {revealed && (
            <motion.div
              className="mt-3 space-y-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              <div className={cn(
                'px-3 py-2 rounded-lg border text-xs',
                foundBugs === data.bugs.length && falsePositives === 0
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
              )}>
                {foundBugs === data.bugs.length && falsePositives === 0 ? '' : `${wrongQuip} `}
                {t.foundBugs(foundBugs, data.bugs.length)}
                {falsePositives > 0 && t.falsePositives(falsePositives)}
                {foundBugs === data.bugs.length && falsePositives === 0 && t.bugsPerfect}
              </div>
              {bugs.map((bug, i) => (
                <div key={i} className="px-3 py-2 rounded-lg bg-muted/30 border border-border/30">
                  <p className="text-xs">
                    <span className="font-semibold text-rose-600">{t.lineLabel(bug.line)}</span>{' '}
                    <span className="text-muted-foreground">{bug.description}</span>
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 mt-3">
          {!revealed ? (
            <>
              <Button size="sm" className="h-7 text-xs" onClick={submit} disabled={selectedLines.size === 0}>
                {t.checkForBugs}
              </Button>
              <button
                onClick={() => setShowHints(!showHints)}
                className="flex items-center gap-1 text-[11px] text-amber-600 hover:text-amber-500 font-medium"
              >
                <Lightbulb className="h-3 w-3" />
                {showHints ? t.hideHints : t.showHints}
              </button>
            </>
          ) : (
            <>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={reset}>
                <RotateCcw className="h-3 w-3" /> {t.tryAgain}
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 ml-auto"
                onClick={() => {
                  sendMessage(
                    `[EXERCISE_RESULT] Debug: "${data.title}" — Found ${foundBugs}/${data.bugs.length} bugs${falsePositives > 0 ? `, ${falsePositives} false positives` : ''}. Please continue teaching.`,
                  );
                }}
              >
                {t.continue} <ForwardArrow className="h-3 w-3" />
              </Button>
            </>
          )}
        </div>

        {/* Hints */}
        <AnimatePresence>
          {showHints && !revealed && (
            <motion.div
              className="mt-2 space-y-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {data.bugs.map((bug, i) => (
                bug.hint && (
                  <p key={i} className="text-[11px] text-amber-700 dark:text-amber-400 italic pl-2">
                    {t.hintN(i + 1)} {bug.hint}
                  </p>
                )
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Main InteractiveBlock Router ─────────────────────────────────────────────

interface InteractiveBlockProps {
  language: string;   // 'exercise:mcq' | 'exercise:fill' | 'exercise:code' | 'exercise:order'
  content: string;    // JSON payload
  isStreaming?: boolean;
}

function parseJson<T>(content: string): T | null {
  try {
    const trimmed = content.trim();
    if (!trimmed) return null;
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

/** Normalize AI output: "option" -> "options", ensure options is an array */
function normalizeMCQData(raw: Record<string, unknown>): MCQData | null {
  const question = typeof raw.question === 'string' ? raw.question : null;
  const options = Array.isArray(raw.options)
    ? raw.options.map(String)
    : Array.isArray((raw as { option?: string[] }).option)
      ? (raw as { option: string[] }).option.map(String)
      : null;
  if (!question || !options || options.length === 0) return null;
  const correct = typeof raw.correct === 'number' ? raw.correct : 0;
  return {
    question,
    options,
    correct: Math.min(correct, options.length - 1),
    explanation: typeof raw.explanation === 'string' ? raw.explanation : undefined,
    hint: typeof raw.hint === 'string' ? raw.hint : undefined,
    difficulty: raw.difficulty === 'easy' || raw.difficulty === 'medium' || raw.difficulty === 'hard' ? raw.difficulty : undefined,
  };
}

export function InteractiveBlock({ language, content, isStreaming }: InteractiveBlockProps) {
  // Normalize: bare "exercise" defaults to mcq
  const rawType = language.startsWith('exercise:')
    ? language.replace('exercise:', '')
    : 'mcq';
  const type = rawType as ExerciseType;

  if (type === 'mcq') {
    const raw = parseJson<Record<string, unknown>>(content);
    if (!raw) {
      if (isStreaming) {
        return (
          <div className="my-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs text-muted-foreground">Loading exercise...</p>
            <pre className="mt-2 text-[10px] font-mono text-muted-foreground/70 overflow-x-auto">{content.slice(0, 200)}{content.length > 200 ? '…' : ''}</pre>
          </div>
        );
      }
      return null;
    }
    const data = normalizeMCQData(raw);
    if (!data) return null;
    return <MCQExercise data={data} />;
  }

  if (type === 'fill') {
    const data = parseJson<FillData>(content);
    if (!data) return null;
    return <FillExercise data={data} />;
  }

  if (type === 'order') {
    const data = parseJson<OrderData>(content);
    if (!data) return null;
    return <OrderExercise data={data} />;
  }

  if (type === 'code') {
    const data = parseJson<CodeExerciseData>(content);
    if (!data) return null;
    return <CodeExercise data={data} />;
  }

  if (type === 'scenario') {
    const data = parseJson<ScenarioData>(content);
    if (!data) return null;
    return <ScenarioExercise data={data} />;
  }

  if (type === 'debug') {
    const data = parseJson<DebugData>(content);
    if (!data) return null;
    return <DebugExercise data={data} />;
  }

  return null;
}

// eslint-disable-next-line react-refresh/only-export-components
export function isExerciseLanguage(lang: string): boolean {
  return lang === 'exercise' || lang.startsWith('exercise:');
}
