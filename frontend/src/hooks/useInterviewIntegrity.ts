import { useEffect, useState, useRef, useCallback } from 'react';

/**
 * Integrity flags collected while a candidate takes an interview / screening.
 * Sent up with every step submission so the AI reviewer can detect AI-extension
 * text injection, copy-paste patterns, tab switching, etc.
 */
export interface IntegrityFlags {
  tabSwitches: number;
  pasteEvents: number;
  rightClicks: number;
  timestamps: Array<{ question: string; startMs: number; endMs: number }>;
  keystrokeCount: number;
  totalCharsTyped: number;
  burstEvents: number;
  typingCadence: number[];
  focusLossDurations: number[];
  inputSnapshots: Array<{ time: number; lengthDelta: number; keystrokes: number }>;
}

/**
 * Tracks integrity signals: tab switches, paste events, dev-tools attempts,
 * keystrokes-vs-chars typed (catches AI extensions that inject text), typing
 * cadence sampled every 2s, and per-question time spent.
 *
 * Shared by every step renderer in the candidate-facing screening flow.
 */
export function useInterviewIntegrity() {
  const flags = useRef<IntegrityFlags>({
    tabSwitches: 0,
    pasteEvents: 0,
    rightClicks: 0,
    timestamps: [],
    keystrokeCount: 0,
    totalCharsTyped: 0,
    burstEvents: 0,
    typingCadence: [],
    focusLossDurations: [],
    inputSnapshots: [],
  });
  const [warnings, setWarnings] = useState(0);

  const samplingRef = useRef({ charsSinceLastSample: 0, keystrokesSinceLastSample: 0 });
  const focusLostAt = useRef<number | null>(null);
  const lastTextLengths = useRef<Map<HTMLTextAreaElement, number>>(new Map());

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        flags.current.tabSwitches++;
        focusLostAt.current = Date.now();
        setWarnings((w) => w + 1);
      } else if (focusLostAt.current) {
        flags.current.focusLossDurations.push(Date.now() - focusLostAt.current);
        focusLostAt.current = null;
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') {
        flags.current.pasteEvents++;
        setWarnings((w) => w + 1);
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      flags.current.rightClicks++;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.metaKey && e.altKey && (e.key === 'i' || e.key === 'j' || e.key === 'c')) ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        flags.current.tabSwitches++;
        setWarnings((w) => w + 1);
        return;
      }
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA' && e.key.length === 1) {
        flags.current.keystrokeCount++;
        samplingRef.current.keystrokesSinceLastSample++;
      }
    };

    const handleInput = (e: Event) => {
      const target = e.target as HTMLTextAreaElement;
      if (target.tagName !== 'TEXTAREA') return;
      const prevLen = lastTextLengths.current.get(target) || 0;
      const newLen = target.value.length;
      const delta = newLen - prevLen;
      lastTextLengths.current.set(target, newLen);

      if (delta > 0) {
        flags.current.totalCharsTyped += delta;
        samplingRef.current.charsSinceLastSample += delta;
      }

      if (delta > 40 && samplingRef.current.keystrokesSinceLastSample < delta * 0.3) {
        flags.current.burstEvents++;
        setWarnings((w) => w + 1);
      }
    };

    const cadenceInterval = setInterval(() => {
      const { charsSinceLastSample, keystrokesSinceLastSample } = samplingRef.current;
      if (charsSinceLastSample > 0 || keystrokesSinceLastSample > 0) {
        const cps = charsSinceLastSample / 2;
        flags.current.typingCadence.push(Math.round(cps * 100) / 100);
        flags.current.inputSnapshots.push({
          time: Date.now(),
          lengthDelta: charsSinceLastSample,
          keystrokes: keystrokesSinceLastSample,
        });
      }
      samplingRef.current = { charsSinceLastSample: 0, keystrokesSinceLastSample: 0 };
    }, 2000);

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('input', handleInput);

    return () => {
      clearInterval(cadenceInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('input', handleInput);
    };
  }, []);

  const recordQuestionTime = useCallback((questionKey: string, startMs: number) => {
    flags.current.timestamps.push({ question: questionKey, startMs, endMs: Date.now() });
  }, []);

  return { flags, warnings, recordQuestionTime };
}
