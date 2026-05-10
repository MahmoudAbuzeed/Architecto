import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@sentry/react', () => ({
  addBreadcrumb: vi.fn(),
  captureException: vi.fn(),
  captureMessage: vi.fn(),
}));

import * as Sentry from '@sentry/react';
import { log } from './log';

const addBreadcrumb = vi.mocked(Sentry.addBreadcrumb);
const captureException = vi.mocked(Sentry.captureException);
const captureMessage = vi.mocked(Sentry.captureMessage);

describe('log', () => {
  let consoleSpy: {
    debug: ReturnType<typeof vi.spyOn>;
    info: ReturnType<typeof vi.spyOn>;
    warn: ReturnType<typeof vi.spyOn>;
    error: ReturnType<typeof vi.spyOn>;
  };

  beforeEach(() => {
    addBreadcrumb.mockClear();
    captureException.mockClear();
    captureMessage.mockClear();
    consoleSpy = {
      debug: vi.spyOn(console, 'debug').mockImplementation(() => {}),
      info: vi.spyOn(console, 'info').mockImplementation(() => {}),
      warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
      error: vi.spyOn(console, 'error').mockImplementation(() => {}),
    };
  });

  afterEach(() => {
    Object.values(consoleSpy).forEach((spy) => spy.mockRestore());
  });

  it('warn() emits a Sentry breadcrumb at level "warning"', () => {
    log.warn('cache stale');
    expect(addBreadcrumb).toHaveBeenCalledWith(
      expect.objectContaining({ level: 'warning', message: 'cache stale' }),
    );
  });

  it('error() captures an Error to Sentry with extras', () => {
    const err = new Error('boom');
    log.error('upload failed', err, { fileId: 'abc' });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException).toHaveBeenCalledWith(
      err,
      expect.objectContaining({
        tags: { source: 'log.error' },
        extra: { message: 'upload failed', fileId: 'abc' },
      }),
    );
  });

  it('error() wraps non-Error values before capturing', () => {
    log.error('odd reject', 'string-rejection');
    expect(captureException).toHaveBeenCalledTimes(1);
    const arg = captureException.mock.calls[0]?.[0];
    expect(arg).toBeInstanceOf(Error);
    expect((arg as Error).message).toBe('string-rejection');
  });

  it('error() without an Error sends a captureMessage', () => {
    log.error('contextless failure');
    expect(captureMessage).toHaveBeenCalledWith('contextless failure', 'error');
    expect(captureException).not.toHaveBeenCalled();
  });

  it('debug/info do not capture exceptions', () => {
    log.debug('whatever');
    log.info('also whatever');
    expect(captureException).not.toHaveBeenCalled();
  });
});
