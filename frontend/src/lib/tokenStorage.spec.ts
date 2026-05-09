import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tokenStorage } from './tokenStorage';

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when no tokens are set', () => {
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it('persists and reads tokens via setTokens', () => {
    tokenStorage.setTokens('a-token', 'r-token');
    expect(tokenStorage.getAccessToken()).toBe('a-token');
    expect(tokenStorage.getRefreshToken()).toBe('r-token');
  });

  it('updates only the access token via setAccessToken', () => {
    tokenStorage.setTokens('a1', 'r1');
    tokenStorage.setAccessToken('a2');
    expect(tokenStorage.getAccessToken()).toBe('a2');
    expect(tokenStorage.getRefreshToken()).toBe('r1');
  });

  it('clear() removes both tokens', () => {
    tokenStorage.setTokens('a', 'r');
    tokenStorage.clear();
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it('notifies subscribers synchronously on writes', () => {
    const listener = vi.fn();
    const unsubscribe = tokenStorage.subscribe(listener);

    tokenStorage.setTokens('a', 'r');
    expect(listener).toHaveBeenCalledWith({
      accessToken: 'a',
      refreshToken: 'r',
    });

    tokenStorage.clear();
    expect(listener).toHaveBeenLastCalledWith({
      accessToken: null,
      refreshToken: null,
    });

    unsubscribe();
    tokenStorage.setTokens('x', 'y');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('returns null from getters when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('unavailable');
    });

    expect(tokenStorage.getAccessToken()).toBeNull();
    spy.mockRestore();
  });

  it('does not throw when setItem fails', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    expect(() => tokenStorage.setTokens('a', 'r')).not.toThrow();
    spy.mockRestore();
  });
});
