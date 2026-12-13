import { describe, expect, it } from 'vitest';
import { clearCache, readCache, writeCache } from './request-cache';

describe('request cache', () => {
  it('keeps the last answer per key, a hundred keys at most, the oldest out first', () => {
    clearCache();
    for (let i = 0; i < 101; i++) writeCache(`k${i}`, i);
    expect(readCache('k0')).toBeUndefined();
    expect(readCache('k1')).toBe(1);
    writeCache('k1', 'again');
    writeCache('k101', 101);
    expect(readCache('k1')).toBe('again');
    expect(readCache('k2')).toBeUndefined();
  });

  it('clears one prefix, or everything', () => {
    clearCache();
    writeCache('lamma:a', 1);
    writeCache('other:b', 2);
    clearCache('lamma:');
    expect(readCache('lamma:a')).toBeUndefined();
    expect(readCache('other:b')).toBe(2);
    clearCache();
    expect(readCache('other:b')).toBeUndefined();
  });
});
