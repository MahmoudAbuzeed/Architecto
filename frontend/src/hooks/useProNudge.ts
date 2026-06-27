import { useCallback } from 'react';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { PRO_NUDGES, type ProNudge } from '@/lib/pro-nudges';

/**
 * Frequency-gating logic for the ProTipWidget. Keeps the upsell "gentle":
 * free users only, once per browser session, at most once per day, never the
 * same line twice in a row, and it goes quiet after a few hard dismissals.
 * Persisted in localStorage so the daily/dismiss caps survive reloads.
 */
const STORAGE_KEY = 'architecto:proNudge';
const MAX_DISMISSALS = 4;

type NudgeState = {
  lastShownDate: string; // YYYY-MM-DD
  dismissCount: number;
  lastId: string;
};

// One appearance per browser session (resets on full page reload, not on SPA
// navigation — that's intentional: the widget is shown once per visit at most).
let shownThisSession = false;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readState(): NudgeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<NudgeState>;
      return {
        lastShownDate: parsed.lastShownDate ?? '',
        dismissCount: parsed.dismissCount ?? 0,
        lastId: parsed.lastId ?? '',
      };
    }
  } catch {
    // ignore malformed/blocked storage
  }
  return { lastShownDate: '', dismissCount: 0, lastId: '' };
}

function writeState(patch: Partial<NudgeState>) {
  try {
    const next = { ...readState(), ...patch };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage write failures (private mode, etc.)
  }
}

export function useProNudge() {
  const isFreeUser = useIsFreeUser();

  const shouldShow = useCallback((): boolean => {
    if (!isFreeUser) return false;
    if (shownThisSession) return false;
    const state = readState();
    if (state.dismissCount >= MAX_DISMISSALS) return false;
    if (state.lastShownDate === today()) return false;
    return true;
  }, [isFreeUser]);

  const pickNudge = useCallback((): ProNudge => {
    const { lastId } = readState();
    const candidates = PRO_NUDGES.filter((n) => n.id !== lastId);
    const pool = candidates.length > 0 ? candidates : PRO_NUDGES;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  // Mark the nudge as shown today (also flips the per-session flag).
  const markShown = useCallback((id: string) => {
    shownThisSession = true;
    writeState({ lastShownDate: today(), lastId: id });
  }, []);

  // Hard dismiss (X / "Maybe later"): counts toward the "go quiet" quota.
  const dismiss = useCallback(() => {
    writeState({ dismissCount: readState().dismissCount + 1 });
  }, []);

  // Soft snooze (clicked through to pricing): don't show again today, but don't
  // penalize the user toward the silence threshold.
  const snooze = useCallback(() => {
    writeState({ lastShownDate: today() });
  }, []);

  return { shouldShow, pickNudge, markShown, dismiss, snooze };
}
