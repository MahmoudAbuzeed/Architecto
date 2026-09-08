import axios from 'axios';
import { tokenStorage } from '../lib/tokenStorage';
import { toast } from '../lib/toast';
import { getApiErrorMessage, isCancelledRequest } from '../lib/api-error';

declare module 'axios' {
  // Per-request opt-out of the global error toast. Set this on requests whose
  // caller already renders its own error UI (inline banner / dialog / modal) so
  // the safety net below doesn't double-surface. It only gates the generic
  // toast — paywall/credits/ban modal routing always fires regardless.
  export interface AxiosRequestConfig {
    suppressErrorToast?: boolean;
  }
}

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints that should NOT trigger the 401 refresh/redirect logic
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh'];

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Deliberate client-side cancellation (AbortController / superseded
    // request — e.g. the walkthrough TTS hook aborting an in-flight
    // /tts/synthesize when the user skips or pauses). Axios rejects these as an
    // AxiosError with NO response, which is byte-for-byte the shape of an
    // offline failure, so bail out before any handling below: no refresh, no
    // modal routing and — the bug this guards — no "Network error" toast.
    if (isCancelledRequest(error)) {
      return Promise.reject(error);
    }

    const requestUrl = error.config?.url || '';

    // Skip the refresh/redirect logic for auth endpoints — let the
    // caller handle the error directly (e.g. show "Invalid credentials")
    if (AUTH_ENDPOINTS.some((ep) => requestUrl.includes(ep))) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const code: string | undefined = error.response?.data?.code;
    const suppress = error.config?.suppressErrorToast === true;

    // ---- 403: bans + Pro gates. These open modals and ALWAYS fire (a caller
    // that suppresses the generic toast still wants the paywall modal). ----
    if (status === 403) {
      const msg = error.response?.data?.message || '';

      // Banned/suspended user → hard logout + redirect.
      if (msg.includes('suspended')) {
        tokenStorage.clear();
        sessionStorage.setItem('banMessage', msg);
        window.location.href = '/login';
        return Promise.reject(error);
      }

      // Free user hit a Pro-gated action (e.g. a 2nd design). This is the one
      // chokepoint every axios request passes through, so handle it here rather
      // than relying on each caller — many call sites only `log.error(...)`,
      // which swallowed this 403 and left the user with a silent no-op.
      // (SSE streaming uses fetch(), not this instance, and handles the code in
      // the store's stream-error callback — so no double-fire.)
      if (code === 'UPGRADE_REQUIRED') {
        const creditExhaustion = /credit|subscribe/i.test(msg);
        // Lazy import to avoid a static api ↔ chat.store import cycle.
        import('../store/chat.store').then(({ useChatStore }) => {
          if (creditExhaustion) {
            // Paid user out of credits → depletion modal, not the upsell.
            useChatStore.getState().setShowOutOfCredits(true);
          } else {
            // Map the request URL to the right upsell copy. Order matters:
            // '/mock-interview' must be checked before '/interview' (substring),
            // and specific feature paths before the generic '/learn' catch-all.
            // Also: '/learn/topics/generated/:slug/start' CONTAINS the substring
            // '/learn/topics/generate', so the generated-start path (a daily-lesson
            // cap) must be matched BEFORE the generate path (the generation gate).
            const reasonByPath = [
              ['/tts', 'voice'],
              ['/company-prep', 'company-prep'],
              ['/career-paths', 'career'],
              ['/mock-interview', 'mock'],
              ['/interview', 'interview'],
              ['/walkthrough', 'walkthrough'],
              ['/learn/topics/generated', 'learn-daily'],
              ['/learn/topics/generate', 'generate-topics'],
              ['/learn', 'learn-daily'],
            ] as const;
            const reason =
              reasonByPath.find(([path]) => requestUrl.includes(path))?.[1] ??
              'design';
            useChatStore.getState().setShowUpgradeToPro(true, reason);
          }
        });
        return Promise.reject(error);
      }

      // Progression gate (e.g. topic locked). Not a paywall — a softer info
      // toast. Callers that render their own calm dialog set suppressErrorToast.
      if (code === 'TOPIC_LOCKED') {
        if (!suppress) toast.info(getApiErrorMessage(error).message);
        return Promise.reject(error);
      }
    }

    if (status === 401) {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken && !error.config._retry) {
        error.config._retry = true;
        try {
          const { data } = await api.post('/auth/refresh', { refreshToken });
          tokenStorage.setTokens(data.accessToken, data.refreshToken);
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(error.config);
        } catch {
          tokenStorage.clear();
          window.location.href = '/login';
        }
      } else {
        tokenStorage.clear();
        window.location.href = '/login';
      }
      // Never toast a 401 — it always ends in a refresh-retry or a redirect.
      return Promise.reject(error);
    }

    // ---- Platform AI outage (Anthropic out of credit / down / kill-switch).
    // A 503 with code AI_UNAVAILABLE — NOT the user's plan. Raise the app-wide
    // banner (always, even when the caller suppresses its own toast) + a
    // non-blocking toast. Handled here so every non-streaming AI call gets the
    // honest outage experience instead of a generic "went wrong" 500 toast. ----
    if (code === 'AI_UNAVAILABLE') {
      import('../store/chat.store').then(({ useChatStore }) => {
        useChatStore.getState().setAiOutage(true);
      });
      if (!suppress) {
        toast.error(
          getApiErrorMessage(error).message ||
            'AI features are temporarily unavailable. Please try again shortly.',
        );
      }
      return Promise.reject(error);
    }

    // ---- Code-execution backend (Piston) outage. A 503 the CodingWorkspace
    // renders inline as a "temporarily unavailable" banner in the Result panel,
    // so keep the global toast quiet here to avoid double-surfacing. (Distinct
    // from AI_UNAVAILABLE — this is only the interview code runner, not Claude.)
    if (code === 'CODE_EXECUTION_UNAVAILABLE') {
      return Promise.reject(error);
    }

    // ---- Generic safety net: surface everything else the caller didn't opt
    // out of, so a user action never fails silently. ----
    if (!suppress) {
      const info = getApiErrorMessage(error);
      if (info.status === undefined) {
        // Network / timeout / offline (no response).
        toast.error(info.message);
      } else if (info.status === 404) {
        // Benign for many polls/optional resources — let callers surface it.
      } else if (info.status === 429) {
        toast.error('Too many requests — please slow down.');
      } else if (info.status >= 500) {
        toast.error('Something went wrong. Please try again.');
      } else {
        // 400 validation, 403 access-denied, 409 conflict, etc. — server copy.
        toast.error(info.message);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
