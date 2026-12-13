import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import { readCache, writeCache } from '@/lib/request-cache';

export interface AsyncDataState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export interface UseAsyncDataOptions<T> {
  initialData?: T | null;
  /**
   * If true, the fetcher is not invoked until set to false.
   * Useful when the request depends on data that isn't ready yet.
   */
  skip?: boolean;
  /**
   * Keeps the last answer under this key: the next mount (or a return to the
   * same key) shows it at once while the request runs again. `isLoading` is
   * still true meanwhile; pages show a spinner only when there is no data.
   */
  cacheKey?: string;
}

/**
 * Generic hook for one-shot async fetches (GET-style requests).
 * Replaces the [isLoading, setIsLoading] / [error, setError] / [data, setData]
 * triple that 8+ pages currently reimplement.
 *
 * The fetcher receives an AbortSignal. Pass it to axios `{ signal }` or fetch
 * to cancel in-flight requests when the component unmounts or deps change.
 */
export function useAsyncData<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList,
  opts: UseAsyncDataOptions<T> = {},
): AsyncDataState<T> {
  const { initialData = null, skip = false, cacheKey } = opts;

  const [data, setData] = useState<T | null>(() =>
    cacheKey !== undefined ? (readCache<T>(cacheKey) ?? initialData) : initialData,
  );
  const cacheKeyRef = useRef(cacheKey);
  cacheKeyRef.current = cacheKey;
  const [isLoading, setIsLoading] = useState<boolean>(!skip);
  const [error, setError] = useState<Error | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(async (signal: AbortSignal) => {
    const key = cacheKeyRef.current;
    if (key !== undefined) {
      const cached = readCache<T>(key);
      if (cached !== undefined) setData(cached);
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current(signal);
      if (signal.aborted) return;
      if (key !== undefined) writeCache(key, result);
      setData(result);
    } catch (e) {
      if (signal.aborted) return;
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skip) {
      setIsLoading(false);
      return;
    }
    const controller = new AbortController();
    void run(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, run, ...deps]);

  const refetch = useCallback(async () => {
    const controller = new AbortController();
    await run(controller.signal);
  }, [run]);

  return { data, isLoading, error, refetch };
}
