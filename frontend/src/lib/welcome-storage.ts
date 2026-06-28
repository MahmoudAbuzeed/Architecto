/**
 * localStorage for the WelcomeModal's "don't repeat the last line" rotation.
 * Tracks the last-shown message id per kind so login and signup rotate
 * independently. Same try/catch idiom as hooks/useProNudge.ts — never throws on
 * blocked/private storage. No daily/seen gate: the modal shows every login and
 * signup by design (only the message rotates).
 */
import type { WelcomeKind } from './welcome-messages';

const STORAGE_KEY = 'architecto:welcome';

// Cap how many times the welcome modal can pop in a single day so frequent
// logins don't get spammed with greetings.
const MAX_PER_DAY = 10;

type WelcomeState = {
  loginLastId: string;
  signupLastId: string;
  factLastId: string;
  shownDate: string; // YYYY-MM-DD of the last day we counted shows
  shownCount: number; // shows so far on shownDate
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readState(): WelcomeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WelcomeState>;
      return {
        loginLastId: parsed.loginLastId ?? '',
        signupLastId: parsed.signupLastId ?? '',
        factLastId: parsed.factLastId ?? '',
        shownDate: parsed.shownDate ?? '',
        shownCount: parsed.shownCount ?? 0,
      };
    }
  } catch {
    // ignore malformed/blocked storage
  }
  return { loginLastId: '', signupLastId: '', factLastId: '', shownDate: '', shownCount: 0 };
}

function writeState(patch: Partial<WelcomeState>): void {
  try {
    const next: WelcomeState = { ...readState(), ...patch };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage write failures (private mode, etc.)
  }
}

export function readWelcomeLastId(kind: WelcomeKind): string {
  const state = readState();
  return kind === 'signup' ? state.signupLastId : state.loginLastId;
}

export function writeWelcomeLastId(kind: WelcomeKind, id: string): void {
  writeState(kind === 'signup' ? { signupLastId: id } : { loginLastId: id });
}

export function readFactLastId(): string {
  return readState().factLastId;
}

export function writeFactLastId(id: string): void {
  writeState({ factLastId: id });
}

/** True if the welcome modal hasn't hit its daily cap yet (resets each day). */
export function canShowWelcomeToday(): boolean {
  const state = readState();
  if (state.shownDate !== today()) return true; // new day → counter resets
  return state.shownCount < MAX_PER_DAY;
}

/** Record one welcome show toward today's cap. */
export function recordWelcomeShown(): void {
  const state = readState();
  const sameDay = state.shownDate === today();
  writeState({ shownDate: today(), shownCount: sameDay ? state.shownCount + 1 : 1 });
}
