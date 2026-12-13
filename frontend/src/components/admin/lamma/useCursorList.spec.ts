import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { clearCache } from '@/lib/request-cache';
import { useCursorList } from './useCursorList';

type Row = { id: string };
const page = (ids: string[], nextCursor: string | null = null) => ({ items: ids.map((id) => ({ id })), nextCursor });

describe('useCursorList', () => {
  beforeEach(() => clearCache());

  it('with a cache key, shows the rows last on screen at once and fetches the first page again', async () => {
    const first = renderHook(() =>
      useCursorList<Row>(() => Promise.resolve(page(['a', 'b'], 'b')), [], { cacheKey: 'list' }),
    );
    await waitFor(() => expect(first.result.current.items).toHaveLength(2));
    act(() => first.result.current.remove('a'));
    first.unmount();

    let answer: (p: ReturnType<typeof page>) => void = () => undefined;
    const next = renderHook(() =>
      useCursorList<Row>(() => new Promise((resolve) => (answer = resolve)), [], { cacheKey: 'list' }),
    );
    expect(next.result.current.items.map((r) => r.id)).toEqual(['b']);
    expect(next.result.current.isLoading).toBe(true);
    act(() => answer(page(['c'])));
    await waitFor(() => expect(next.result.current.items.map((r) => r.id)).toEqual(['c']));
    expect(next.result.current.hasMore).toBe(false);
  });

  it('without a key, starts empty every time', async () => {
    const first = renderHook(() => useCursorList<Row>(() => Promise.resolve(page(['a'])), []));
    await waitFor(() => expect(first.result.current.items).toHaveLength(1));
    first.unmount();
    const next = renderHook(() => useCursorList<Row>(() => new Promise(() => undefined), []));
    expect(next.result.current.items).toEqual([]);
  });
});
