import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import { readCache, writeCache } from '@/lib/request-cache';
import type { Page } from '@/types/lamma';
import { pageCountOf } from './pager';

export interface PagedList<T> {
  items: T[];
  /** Rows the filters match on the server. */
  total: number;
  /** From 0. */
  page: number;
  pageSize: number;
  pageCount: number;
  isLoading: boolean;
  error: Error | null;
  setPage: (page: number) => void;
  reload: () => void;
  /** Drops a row the admin just acted on (approved, dismissed…); an emptied page is fetched again. */
  remove: (id: string) => void;
  update: (id: string, patch: Partial<T>) => void;
}

type View<T> = Omit<Page<T>, 'pageSize'> & { pageSize: number | null };

const EMPTY: View<never> = { items: [], total: 0, page: 0, pageSize: null };

/**
 * A list Lamma serves in numbered pages (`{items, total, page, pageSize}`).
 * Changing `deps` goes back to the first page; an answer for an older request
 * is dropped. With a `cacheKey` (which should name the deps), the page last
 * shown under it comes back at once, on the same page, and is fetched again
 * behind it.
 */
export function usePagedList<T extends { id: string }>(
  fetchPage: (page: number, signal: AbortSignal) => Promise<Page<T>>,
  deps: DependencyList,
  opts: { cacheKey?: string } = {},
): PagedList<T> {
  const { cacheKey } = opts;
  const cachedAt = (key: string | undefined) => (key === undefined ? undefined : readCache<View<T>>(key));
  const [view, setView] = useState<View<T>>(() => cachedAt(cacheKey) ?? EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const refill = useRef(false);

  const load = useCallback((page: number) => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    const gen = ++generation.current;
    setIsLoading(true);
    setError(null);
    setView((v) => (v.page === page ? v : { ...v, page }));
    fetchRef
      .current(page, ctrl.signal)
      .then((res) => {
        if (gen !== generation.current) return;
        const last = pageCountOf(res.total, res.pageSize) - 1;
        // Rows went away since this page was last shown: show the last page there is.
        if (res.items.length === 0 && page > last) {
          load(last);
          return;
        }
        setView({ items: res.items, total: res.total, page, pageSize: res.pageSize });
        setIsLoading(false);
      })
      .catch((e: unknown) => {
        if (gen !== generation.current || ctrl.signal.aborted) return;
        setError(e instanceof Error ? e : new Error(String(e)));
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    const cached = cachedAt(cacheKey);
    setView(cached ?? EMPTY);
    load(cached?.page ?? 0);
    return () => controller.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // What is on screen, the admin's own changes to it included, is what comes back next time.
  useEffect(() => {
    if (cacheKey !== undefined && !isLoading && !error) writeCache<View<T>>(cacheKey, view);
  }, [cacheKey, view, isLoading, error]);

  useEffect(() => {
    if (!refill.current || isLoading) return;
    refill.current = false;
    if (view.items.length === 0 && view.total > 0) load(view.page);
  }, [view, isLoading, load]);

  const pageSize = view.pageSize ?? Math.max(view.items.length, 1);
  return {
    items: view.items,
    total: view.total,
    page: view.page,
    pageSize,
    pageCount: pageCountOf(view.total, pageSize),
    isLoading,
    error,
    setPage: (page) => {
      if (page >= 0 && (page !== view.page || error)) load(page);
    },
    reload: () => load(view.page),
    remove: (id) => {
      refill.current = true;
      setView((v) =>
        v.items.some((r) => r.id === id)
          ? { ...v, items: v.items.filter((r) => r.id !== id), total: Math.max(0, v.total - 1) }
          : v,
      );
    },
    update: (id, patch) =>
      setView((v) => ({ ...v, items: v.items.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
  };
}
