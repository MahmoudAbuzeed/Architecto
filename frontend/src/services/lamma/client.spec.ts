import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

const toastMock = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn(), info: vi.fn() }));
vi.mock('../../lib/toast', () => ({ toast: toastMock }));

import api from '../api';
import lamma, { architectoUser, LAMMA_CACHE, resetLammaClient } from './client';
import { readCache, writeCache } from '../../lib/request-cache';
import { tokenStorage } from '../../lib/tokenStorage';

function respond(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  if (status >= 400) {
    return Promise.reject(
      new AxiosError(`status ${status}`, 'ERR_BAD_RESPONSE', config, null, {
        status,
        statusText: String(status),
        data,
        headers: {},
        config,
      }),
    );
  }
  return Promise.resolve({ status, statusText: 'OK', data, headers: {}, config });
}

const inAMinute = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

describe('Lamma admin client', () => {
  const originalApiAdapter = api.defaults.adapter;
  const originalLammaAdapter = lamma.defaults.adapter;
  let mints: number;
  let architecto: AxiosAdapter;
  let lammaServer: AxiosAdapter;

  beforeEach(() => {
    resetLammaClient();
    toastMock.error.mockClear();
    mints = 0;
    architecto = (config) => {
      mints += 1;
      return respond(config, 200, { token: `t${mints}`, expiresAt: inAMinute(15) });
    };
    lammaServer = (config) => respond(config, 200, { auth: config.headers.Authorization });
    api.defaults.adapter = (config) => architecto(config);
    lamma.defaults.adapter = (config) => lammaServer(config);
  });

  afterEach(() => {
    api.defaults.adapter = originalApiAdapter;
    lamma.defaults.adapter = originalLammaAdapter;
  });

  it('mints one token for every request waiting on it', async () => {
    const results = await Promise.all([lamma.get('/a'), lamma.get('/b'), lamma.get('/c')]);
    expect(mints).toBe(1);
    expect(results.map((r) => r.data.auth)).toEqual(['Bearer t1', 'Bearer t1', 'Bearer t1']);
    await lamma.get('/d');
    expect(mints).toBe(1);
  });

  it('keeps the token for this tab, so a reloaded page does not mint again', async () => {
    await lamma.get('/a');
    const held = JSON.parse(sessionStorage.getItem('lamma-admin-token') ?? '{}');
    expect(held.token).toBe('t1');

    vi.resetModules();
    const reloaded = await import('./client');
    const freshApi = (await import('../api')).default;
    freshApi.defaults.adapter = (config) => architecto(config);
    reloaded.default.defaults.adapter = (config) => lammaServer(config);
    const res = await reloaded.default.get('/b');
    expect(res.data.auth).toBe('Bearer t1');
    expect(mints).toBe(1);
  });

  it('forgets the token and the cached pages when the Architecto user signs out or changes', async () => {
    const jwt = (sub: string) => `h.${btoa(JSON.stringify({ sub }))}.s`;
    tokenStorage.setTokens(jwt('admin-1'), 'r1');
    await lamma.get('/a');
    writeCache(`${LAMMA_CACHE}stats`, { n: 1 });

    tokenStorage.setTokens(jwt('admin-1'), 'r2');
    expect(sessionStorage.getItem('lamma-admin-token')).not.toBeNull();

    tokenStorage.setTokens(jwt('admin-2'), 'r3');
    expect(sessionStorage.getItem('lamma-admin-token')).toBeNull();
    expect(readCache(`${LAMMA_CACHE}stats`)).toBeUndefined();
    await lamma.get('/b');
    expect(mints).toBe(2);

    tokenStorage.clear();
    expect(sessionStorage.getItem('lamma-admin-token')).toBeNull();
  });

  it('reads who an Architecto token is for', () => {
    expect(architectoUser(null)).toBeNull();
    expect(architectoUser(`h.${btoa(JSON.stringify({ sub: 42 }))}.s`)).toBe('42');
    expect(architectoUser('not-a-jwt')).toBe('not-a-jwt');
  });

  it('mints again when the token is about to expire', async () => {
    architecto = (config) => {
      mints += 1;
      return respond(config, 200, { token: `t${mints}`, expiresAt: inAMinute(0.5) });
    };
    await lamma.get('/a');
    await lamma.get('/b');
    expect(mints).toBe(2);
  });

  it('answers a Lamma 401 by minting once more, never by signing out of Architecto', async () => {
    const clear = vi.spyOn(tokenStorage, 'clear');
    let calls = 0;
    lammaServer = (config) => {
      calls += 1;
      return calls === 1
        ? respond(config, 401, { code: 'UNAUTHORIZED', message: 'Unauthorized' })
        : respond(config, 200, { auth: config.headers.Authorization });
    };
    const res = await lamma.get('/admin/stats');
    expect(res.data.auth).toBe('Bearer t2');
    expect(mints).toBe(2);
    expect(clear).not.toHaveBeenCalled();
    clear.mockRestore();
  });

  it('gives up after a second 401', async () => {
    lammaServer = (config) => respond(config, 401, { code: 'UNAUTHORIZED', message: 'Nope' });
    await expect(lamma.get('/admin/stats')).rejects.toBeInstanceOf(AxiosError);
    expect(mints).toBe(2);
  });

  it('says so when Architecto refuses the token', async () => {
    architecto = (config) => respond(config, 403, { message: 'Admin access required' });
    await expect(lamma.get('/admin/stats')).rejects.toMatchObject({
      name: 'LammaAccessError',
      status: 403,
    });
    expect(toastMock.error).toHaveBeenCalledWith(
      'Lamma admin is unavailable: Admin access required',
    );
  });

  it('shows Lamma’s own message for a refused action', async () => {
    lammaServer = (config) =>
      respond(config, 400, { code: 'CATALOG_QUIZ_READONLY', message: 'Edit the file' });
    await expect(lamma.put('/admin/quizzes/q/draft', {})).rejects.toBeInstanceOf(AxiosError);
    expect(toastMock.error).toHaveBeenCalledWith('Edit the file');
  });
});
