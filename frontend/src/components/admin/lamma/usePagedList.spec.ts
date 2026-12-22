import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { clearCache } from '@/lib/request-cache';
import type { Page } from '@/types/lamma';
import { usePagedList } from './usePagedList';

type Row = { id: string };

/** A server holding `total` rows named r0, r1…, served `pageSize` a page. */
const server = (total: number, pageSize = 3) =>
  vi.fn(
    (page: number): Promise<Page<Row>> =>
      Promise.resolve({
        items: Array.from({ length: Math.max(0, Math.min(pageSize, total - page * pageSize)) }, (_, i) => ({
          id: `r${page * pageSize + i}`,
        })),
        total,
        page,
        pageSize,
      }),
  );

const ids = (rows: Row[]) => rows.map((r) => r.id);

describe('usePagedList', () => {
  beforeEach(() => clearCache());

  it('fetches the first page and counts the pages', async () => {
    const fetch = server(7);
    const { result } = renderHook(() => usePagedList<Row>((p) => fetch(p), []));
    await waitFor(() => expect(ids(result.current.items)).toEqual(['r0', 'r1', 'r2']));
    expect(result.current).toMatchObject({ total: 7, page: 0, pageSize: 3, pageCount: 3, isLoading: false });
    expect(fetch).toHaveBeenCalledWith(0);
  });

  it('goes to the page asked for', async () => {
    const fetch = server(7);
    const { result } = renderHook(() => usePagedList<Row>((p) => fetch(p), []));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.setPage(2));
    await waitFor(() => expect(ids(result.current.items)).toEqual(['r6']));
    expect(result.current.page).toBe(2);
  });

  it('starts again from the first page when its filters change', async () => {
    const fetch = server(7);
    const { result, rerender } = renderHook(({ q }) => usePagedList<Row>((p) => fetch(p), [q]), {
      initialProps: { q: 'a' },
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.setPage(1));
    await waitFor(() => expect(result.current.page).toBe(1));
    rerender({ q: 'b' });
    await waitFor(() => expect(ids(result.current.items)).toEqual(['r0', 'r1', 'r2']));
    expect(fetch).toHaveBeenLastCalledWith(0);
  });

  it('with a cache key, comes back on the page last shown, drawn at once and fetched again', async () => {
    const fetch = server(7);
    const first = renderHook(() => usePagedList<Row>((p) => fetch(p), [], { cacheKey: 'list' }));
    await waitFor(() => expect(first.result.current.isLoading).toBe(false));
    act(() => first.result.current.setPage(1));
    await waitFor(() => expect(ids(first.result.current.items)).toEqual(['r3', 'r4', 'r5']));
    act(() => first.result.current.remove('r4'));
    first.unmount();

    let answer: (p: Page<Row>) => void = () => undefined;
    const next = renderHook(() =>
      usePagedList<Row>(() => new Promise((resolve) => (answer = resolve)), [], { cacheKey: 'list' }),
    );
    expect(ids(next.result.current.items)).toEqual(['r3', 'r5']);
    expect(next.result.current).toMatchObject({ page: 1, total: 6, isLoading: true });
    act(() => answer({ items: [{ id: 'r3' }, { id: 'r5' }, { id: 'r6' }], total: 6, page: 1, pageSize: 3 }));
    await waitFor(() => expect(ids(next.result.current.items)).toEqual(['r3', 'r5', 'r6']));
  });

  it('fetches a page again once the admin has acted on every row of it', async () => {
    const fetch = server(5);
    const { result } = renderHook(() => usePagedList<Row>((p) => fetch(p), []));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    fetch.mockClear();
    act(() => result.current.remove('r0'));
    expect(result.current).toMatchObject({ total: 4 });
    expect(fetch).not.toHaveBeenCalled();
    act(() => {
      result.current.remove('r1');
      result.current.remove('r2');
    });
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(0));
  });

  it('shows the last page there is when rows went away past the one asked for', async () => {
    const fetch = server(4);
    const { result } = renderHook(() => usePagedList<Row>((p) => fetch(p), []));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.setPage(5));
    await waitFor(() => expect(result.current.page).toBe(1));
    expect(ids(result.current.items)).toEqual(['r3']);
  });

  it('keeps the rows shown when a page fails, and tries that page again', async () => {
    const fetch = server(7);
    const { result } = renderHook(() => usePagedList<Row>((p) => fetch(p), []));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    fetch.mockRejectedValueOnce(new Error('down'));
    act(() => result.current.setPage(1));
    await waitFor(() => expect(result.current.error?.message).toBe('down'));
    expect(ids(result.current.items)).toEqual(['r0', 'r1', 'r2']);
    act(() => result.current.reload());
    await waitFor(() => expect(ids(result.current.items)).toEqual(['r3', 'r4', 'r5']));
    expect(result.current.error).toBeNull();
  });
});
