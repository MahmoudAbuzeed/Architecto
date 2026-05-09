const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';

export interface TokenSnapshot {
  accessToken: string | null;
  refreshToken: string | null;
}

type Listener = (snapshot: TokenSnapshot) => void;

const listeners = new Set<Listener>();

function snapshot(): TokenSnapshot {
  return {
    accessToken: getItem(ACCESS_KEY),
    refreshToken: getItem(REFRESH_KEY),
  };
}

function getItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable (private mode, quota); fail silent.
  }
}

function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function notify(): void {
  const current = snapshot();
  listeners.forEach((fn) => fn(current));
}

/**
 * Single source of truth for auth tokens.
 *
 * Why a module (not a hook): `services/api.ts` axios interceptors run outside
 * React and need synchronous token reads. This module is consumable by both
 * React (via `subscribe`) and plain JS (via direct getter calls).
 *
 * Why manual `notify()`: the browser `storage` event only fires in *other*
 * tabs, not the tab that wrote the change. Calling notify() in setTokens/clear
 * keeps the writing tab's listeners in sync.
 */
export const tokenStorage = {
  getAccessToken(): string | null {
    return getItem(ACCESS_KEY);
  },
  getRefreshToken(): string | null {
    return getItem(REFRESH_KEY);
  },
  setTokens(accessToken: string, refreshToken: string): void {
    setItem(ACCESS_KEY, accessToken);
    setItem(REFRESH_KEY, refreshToken);
    notify();
  },
  setAccessToken(accessToken: string): void {
    setItem(ACCESS_KEY, accessToken);
    notify();
  },
  clear(): void {
    removeItem(ACCESS_KEY);
    removeItem(REFRESH_KEY);
    notify();
  },
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === ACCESS_KEY || e.key === REFRESH_KEY) notify();
  });
}
