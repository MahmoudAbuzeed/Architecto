import { act, renderHook, waitFor } from '@testing-library/react';
import { useAsyncData } from './useAsyncData';
import { clearCache, readCache } from '@/lib/request-cache';

const flush = (): Promise<void> =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('useAsyncData', () => {
  it('with a cache key, shows the last answer at once and refreshes it', async () => {
    clearCache();
    const first = renderHook(() => useAsyncData(() => Promise.resolve('old'), [], { cacheKey: 'k' }));
    await waitFor(() => expect(first.result.current.data).toBe('old'));
    first.unmount();
    expect(readCache('k')).toBe('old');

    let answer: (v: string) => void = () => undefined;
    const next = renderHook(() =>
      useAsyncData(() => new Promise<string>((resolve) => (answer = resolve)), [], { cacheKey: 'k' }),
    );
    expect(next.result.current.data).toBe('old');
    expect(next.result.current.isLoading).toBe(true);
    act(() => answer('new'));
    await waitFor(() => expect(next.result.current.data).toBe('new'));
    expect(readCache('k')).toBe('new');
  });

  it('with a key that changes, shows what that key had', async () => {
    clearCache();
    const { result, rerender } = renderHook(
      ({ id }) => useAsyncData(() => Promise.resolve(`v${id}`), [id], { cacheKey: `k${id}` }),
      { initialProps: { id: 1 } },
    );
    await waitFor(() => expect(result.current.data).toBe('v1'));
    rerender({ id: 2 });
    await waitFor(() => expect(result.current.data).toBe('v2'));
    rerender({ id: 1 });
    expect(result.current.data).toBe('v1');
  });

  it('starts in loading state and resolves with data', async () => {
    const fetcher = vi.fn().mockResolvedValue({ id: 1, name: 'ok' });
    const { result } = renderHook(() => useAsyncData(fetcher, []));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual({ id: 1, name: 'ok' });
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('exposes the rejection as an Error', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useAsyncData(fetcher, []));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('boom');
    expect(result.current.data).toBeNull();
  });

  it('wraps non-Error rejections in an Error', async () => {
    const fetcher = vi.fn().mockRejectedValue('string failure');
    const { result } = renderHook(() => useAsyncData(fetcher, []));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('string failure');
  });

  it('respects initialData and skip', async () => {
    const fetcher = vi.fn();
    const { result } = renderHook(() =>
      useAsyncData(fetcher, [], { initialData: ['seed'], skip: true }),
    );

    await flush();
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.data).toEqual(['seed']);
    expect(result.current.isLoading).toBe(false);
  });

  it('refetches when deps change', async () => {
    let id = 1;
    const fetcher = vi.fn(async () => ({ id }));
    const { result, rerender } = renderHook(
      ({ key }: { key: number }) => useAsyncData(() => fetcher(), [key]),
      { initialProps: { key: 1 } },
    );
    await waitFor(() => expect(result.current.data).toEqual({ id: 1 }));

    id = 2;
    rerender({ key: 2 });
    await waitFor(() => expect(result.current.data).toEqual({ id: 2 }));
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('aborts the in-flight request when the component unmounts', async () => {
    let signalRef: AbortSignal | undefined;
    const fetcher = vi.fn(
      (signal: AbortSignal) =>
        new Promise<string>((resolve, reject) => {
          signalRef = signal;
          signal.addEventListener('abort', () => reject(new Error('aborted')));
          // never resolves on its own
          void resolve;
        }),
    );

    const { result, unmount } = renderHook(() => useAsyncData(fetcher, []));
    expect(result.current.isLoading).toBe(true);

    unmount();
    expect(signalRef?.aborted).toBe(true);
  });

  it('refetch() re-runs the fetcher', async () => {
    let count = 0;
    const fetcher = vi.fn(async () => ++count);
    const { result } = renderHook(() => useAsyncData(fetcher, []));
    await waitFor(() => expect(result.current.data).toBe(1));

    await act(async () => {
      await result.current.refetch();
    });
    expect(result.current.data).toBe(2);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
