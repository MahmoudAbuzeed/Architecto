import * as Sentry from '@sentry/react';

const isDev = import.meta.env.DEV;

type Extras = Record<string, unknown> | undefined;

function toBreadcrumbLevel(level: 'debug' | 'info' | 'warn' | 'error') {
  return level === 'warn' ? 'warning' : level;
}

function emitBreadcrumb(
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  extras: Extras,
) {
  Sentry.addBreadcrumb({
    level: toBreadcrumbLevel(level),
    message,
    data: extras,
  });
}

/**
 * Frontend logger that routes to console in dev and Sentry in prod.
 *
 * - `debug`/`info` are dev-only; in prod they no-op (kept for code clarity).
 * - `warn` adds a Sentry breadcrumb in prod; visible only when an error fires.
 * - `error` adds a breadcrumb AND captures the exception so it appears in the
 *   Sentry issues feed.
 *
 * Use this instead of `console.error` so production logs go somewhere useful.
 */
export const log = {
  debug(message: string, extras?: Extras): void {
    if (isDev) console.debug(`[debug] ${message}`, extras ?? '');
  },
  info(message: string, extras?: Extras): void {
    if (isDev) console.info(`[info] ${message}`, extras ?? '');
    else emitBreadcrumb('info', message, extras);
  },
  warn(message: string, extras?: Extras): void {
    if (isDev) console.warn(`[warn] ${message}`, extras ?? '');
    emitBreadcrumb('warn', message, extras);
  },
  error(message: string, error?: unknown, extras?: Extras): void {
    if (isDev) console.error(`[error] ${message}`, error ?? '', extras ?? '');
    emitBreadcrumb('error', message, extras);
    if (error !== undefined) {
      const captured = error instanceof Error ? error : new Error(String(error));
      Sentry.captureException(captured, {
        tags: { source: 'log.error' },
        extra: { message, ...(extras ?? {}) },
      });
    } else {
      Sentry.captureMessage(message, 'error');
    }
  },
};
