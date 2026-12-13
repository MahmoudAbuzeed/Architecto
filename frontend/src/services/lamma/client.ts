import axios, { type InternalAxiosRequestConfig } from 'axios';
import api from '../api';
import { toast } from '../../lib/toast';
import { getApiErrorMessage, isCancelledRequest } from '../../lib/api-error';
import { clearCache } from '../../lib/request-cache';
import { tokenStorage } from '../../lib/tokenStorage';

/**
 * Lamma's API. In development Vite proxies `/lamma-api` to a local Lamma
 * backend; a build sets VITE_LAMMA_API_URL to the deployed one.
 */
export const LAMMA_API_URL =
  (import.meta.env.VITE_LAMMA_API_URL as string | undefined) || '/lamma-api';

/** Mint a new token this long before the current one expires. */
const RENEW_BEFORE_MS = 60_000;

interface MintedToken {
  token: string;
  expiresAt: string;
}

/**
 * The token outlives a reload in this tab (sessionStorage), so a reloaded page
 * does not wait on Architecto before its first Lamma call. It is short-lived
 * (15 minutes) and opens Lamma's admin routes only; Architecto's own tokens
 * already live in localStorage.
 */
const STORAGE_KEY = 'lamma-admin-token';

type Held = { token: string; expiresAt: number };

function stored(): Held | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const held = JSON.parse(raw) as Held;
    return typeof held?.token === 'string' && typeof held.expiresAt === 'number' ? held : null;
  } catch {
    return null;
  }
}

function store(held: Held | null): void {
  try {
    if (held) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(held));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode, quota): the token stays in memory only.
  }
}

let current: Held | null = stored();
let minting: Promise<string> | null = null;

/** Raised when Architecto will not hand out a Lamma token (not an admin, offline). */
export class LammaAccessError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'LammaAccessError';
    this.status = status;
  }
}

/**
 * A token Architecto signs for its admins, accepted by Lamma's admin routes.
 * Kept in memory only and minted once for every caller waiting on it.
 */
export function lammaToken(): Promise<string> {
  if (current && current.expiresAt - Date.now() > RENEW_BEFORE_MS) {
    return Promise.resolve(current.token);
  }
  if (!minting) {
    minting = api
      .post<MintedToken>('/admin/lamma/token', undefined, {
        suppressErrorToast: true,
      })
      .then(({ data }) => {
        current = { token: data.token, expiresAt: Date.parse(data.expiresAt) };
        store(current);
        return data.token;
      })
      .catch((error: unknown) => {
        const info = getApiErrorMessage(error);
        throw new LammaAccessError(info.message, info.status);
      })
      .finally(() => {
        minting = null;
      });
  }
  return minting;
}

export function forgetLammaToken(): void {
  current = null;
  store(null);
}

/** Every cached answer from Lamma is kept under this prefix (`useAsyncData`, `useCursorList`). */
export const LAMMA_CACHE = 'lamma:';

/** A cache key for a Lamma request: its name and every filter it depends on. */
export const lammaKey = (...parts: Array<string | number | boolean | null | undefined>) =>
  LAMMA_CACHE + parts.map((p) => p ?? '').join('|');

/**
 * Who an Architecto access token is for (its `sub`; read, not verified): a
 * refreshed token keeps it, signing out or in as someone else changes it.
 */
export function architectoUser(accessToken: string | null): string | null {
  if (!accessToken) return null;
  try {
    const payload = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const sub = (JSON.parse(atob(payload)) as { sub?: unknown }).sub;
    return typeof sub === 'string' || typeof sub === 'number' ? String(sub) : accessToken;
  } catch {
    return accessToken;
  }
}

// Signing out of Architecto, or in as someone else, ends the Lamma session
// too: the token and the pages' cached answers belong to the admin who had them.
let architectoSession = architectoUser(tokenStorage.getAccessToken());
tokenStorage.subscribe(({ accessToken }) => {
  const user = architectoUser(accessToken);
  if (user === architectoSession) return;
  architectoSession = user;
  forgetLammaToken();
  clearCache(LAMMA_CACHE);
});

type RetriableConfig = InternalAxiosRequestConfig & { _lammaRetried?: boolean };

const lamma = axios.create({
  baseURL: LAMMA_API_URL,
  headers: { 'Content-Type': 'application/json', 'Accept-Language': 'en' },
});

lamma.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await lammaToken()}`;
  return config;
});

lamma.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (isCancelledRequest(error)) return Promise.reject(error);
    if (error instanceof LammaAccessError) {
      toast.error(`Lamma admin is unavailable: ${error.message}`);
      return Promise.reject(error);
    }
    const config = (error as { config?: RetriableConfig }).config;
    const info = getApiErrorMessage(error);
    // Lamma's own 401 never signs anyone out of Architecto: mint once more.
    if (info.status === 401 && config && !config._lammaRetried) {
      config._lammaRetried = true;
      forgetLammaToken();
      return lamma(config);
    }
    if (!config?.suppressErrorToast && info.status !== 404) {
      toast.error(
        info.status === undefined
          ? 'Cannot reach the Lamma server.'
          : info.status === 429
            ? 'Too many requests to Lamma — please slow down.'
            : info.message,
      );
    }
    return Promise.reject(error);
  },
);

export default lamma;

/** For tests: start from no token. */
export function resetLammaClient(): void {
  current = null;
  minting = null;
  store(null);
}
