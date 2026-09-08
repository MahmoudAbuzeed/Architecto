/**
 * Consistent extraction of a user-facing message + code + status from any error
 * thrown by an axios call. Used by both the api.ts response interceptor (the
 * global safety net) and individual callers, so message parsing lives in one
 * place. Leaf module — imports nothing from api.ts (keeps api.ts free to import
 * this statically without a cycle).
 */
export interface ApiErrorInfo {
  message: string;
  code?: string;
  status?: number;
}

interface ErrorLike {
  response?: {
    status?: number;
    data?: { message?: string | string[]; code?: string; error?: string };
  };
  request?: unknown;
  isAxiosError?: boolean;
  message?: string;
  name?: string;
  code?: string;
}

/** Axios error code for a request aborted via `signal` / CancelToken. */
export const CANCELLED_REQUEST_CODE = 'ERR_CANCELED';

/**
 * True when the error is a deliberate client-side cancellation — an axios
 * `CanceledError` (`code: 'ERR_CANCELED'`) or a raw fetch `AbortError`. Axios
 * models a cancellation as an AxiosError with NO `response`, so without this
 * check it is indistinguishable from an offline/network failure and gets
 * surfaced to the user as one (the walkthrough TTS hook aborts in-flight
 * `/tts/synthesize` calls on every skip/pause, which used to toast
 * "Network error" each time).
 */
export function isCancelledRequest(error: unknown): boolean {
  const err = error as ErrorLike | null;
  if (!err) return false;
  return (
    err.code === CANCELLED_REQUEST_CODE ||
    err.name === 'CanceledError' ||
    err.name === 'AbortError'
  );
}

function fallbackForStatus(status?: number): string {
  switch (status) {
    case 400:
      return 'Please check your input and try again.';
    case 401:
      return 'Please sign in again.';
    case 403:
      return "You don't have access to that.";
    case 404:
      return 'Not found.';
    case 409:
      return 'That conflicts with something that already exists.';
    case 429:
      return 'Too many requests — please slow down.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export function getApiErrorMessage(error: unknown): ApiErrorInfo {
  const err = error as ErrorLike | null;
  const response = err?.response;

  // Axios error with a server response.
  if (response) {
    const status = response.status;
    const code = response.data?.code;
    const raw = response.data?.message;
    // NestJS class-validator returns `message` as a string[] on 400.
    const serverMessage = Array.isArray(raw) ? raw.filter(Boolean).join('; ') : raw;
    return {
      status,
      code,
      message: serverMessage || response.data?.error || fallbackForStatus(status),
    };
  }

  // Deliberate cancellation (unmount / superseded request). Not a network
  // problem — callers should treat it as a no-op, never show it to the user.
  if (isCancelledRequest(err)) {
    return { message: 'Request cancelled.', code: CANCELLED_REQUEST_CODE };
  }

  // Axios error with a request but no response (network/timeout/CORS/offline).
  if (err?.isAxiosError || err?.request) {
    return { message: 'Network error. Please check your connection.' };
  }

  // Plain Error or unknown throw.
  if (err?.message) return { message: err.message };
  return { message: fallbackForStatus() };
}
