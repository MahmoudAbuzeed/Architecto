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

  // Axios error with a request but no response (network/timeout/CORS/offline).
  if (err?.isAxiosError || err?.request) {
    return { message: 'Network error. Please check your connection.' };
  }

  // Plain Error or unknown throw.
  if (err?.message) return { message: err.message };
  return { message: fallbackForStatus() };
}
