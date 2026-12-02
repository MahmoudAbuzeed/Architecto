import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { DraftProblem, QuizDoc, QuizMeta } from '@/types/lamma';
import { saveErrorText } from './problems';
import { schemaGaps } from './schema-gaps';

export type SaveState = 'saved' | 'dirty' | 'saving' | 'blocked' | 'error';

export interface Autosave {
  state: SaveState;
  error: string | null;
  /** Schema gaps found here: nothing is sent until they are gone. */
  gaps: string[];
  problems: Array<DraftProblem | string>;
  partyProblems: string[];
  /** Saves now if anything is pending; true once the server has the latest version. */
  flush: () => Promise<boolean>;
}

interface Options {
  quizId: string | null;
  meta: QuizMeta;
  doc: QuizDoc | null;
  enabled: boolean;
  initialProblems?: Array<DraftProblem | string>;
  initialPartyProblems?: string[];
  delayMs?: number;
}

/**
 * Saves the draft a moment after the admin stops typing. The local document
 * stays the source of truth: a save's answer only brings back the server's
 * problems, never the document, so typing during a save loses nothing.
 */
export function useAutosave({
  quizId,
  meta,
  doc,
  enabled,
  initialProblems = [],
  initialPartyProblems = [],
  delayMs = 1200,
}: Options): Autosave {
  const [state, setState] = useState<SaveState>('saved');
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState(initialProblems);
  const [partyProblems, setPartyProblems] = useState(initialPartyProblems);
  const gaps = useMemo(() => (doc ? schemaGaps(doc) : []), [doc]);

  const revision = useRef(0);
  const savedRevision = useRef(0);
  const lastRequest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ meta, doc, gaps });
  latest.current = { meta, doc, gaps };
  const first = useRef(true);

  const save = useCallback(async (): Promise<boolean> => {
    const { meta: m, doc: d, gaps: g } = latest.current;
    if (!quizId || !d) return false;
    if (g.length) {
      setState('blocked');
      return false;
    }
    const rev = revision.current;
    const request = ++lastRequest.current;
    setState('saving');
    try {
      const draft = await lammaQuizService.saveDraft(quizId, { ...m, doc: d });
      if (request === lastRequest.current) {
        setProblems(draft.problems ?? []);
        setPartyProblems(draft.partyProblems ?? []);
      }
      savedRevision.current = Math.max(savedRevision.current, rev);
      if (request === lastRequest.current) {
        setError(null);
        setState(revision.current === rev ? 'saved' : 'dirty');
      }
      return revision.current === rev;
    } catch (e) {
      if (request === lastRequest.current) {
        setError(saveErrorText(e));
        setState('error');
      }
      return false;
    }
  }, [quizId]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!enabled) return;
    revision.current += 1;
    if (timer.current) clearTimeout(timer.current);
    if (gaps.length) {
      setState('blocked');
      return;
    }
    setState('dirty');
    timer.current = setTimeout(() => void save(), delayMs);
    // A change to meta or doc is what schedules a save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta, doc]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    if (revision.current === savedRevision.current && state === 'saved') return true;
    return save();
  }, [save, state]);

  return { state, error, gaps, problems, partyProblems, flush };
}
