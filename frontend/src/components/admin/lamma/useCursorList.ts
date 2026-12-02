import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import type { Page } from '@/types/lamma';

export interface CursorList<T> {
  items: T[];
  isLoading: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
  reload: () => void;
  /** Drops a row the admin just acted on (approved, dismissed…). */
  remove: (id: string) => void;
  update: (id: string, patch: Partial<T>) => void;
}

/**
 * A list Lamma serves in cursor pages (`{items, nextCursor}`). Changing `deps`
 * starts over; an answer for an older request is dropped.
 */
export function useCursorList<T extends { id: string }>(
  fetchPage: (cursor: string | undefined, signal: AbortSignal) => Promise<Page<T>>,
  deps: DependencyList,
): CursorList<T> {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const fetchRef = useRef(fetchPage);
  fetchRef.current = fetchPage;
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);

  const load = useCallback((from: string | undefined, append: boolean) => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    const gen = ++generation.current;
    setIsLoading(true);
    setError(null);
    fetchRef
      .current(from, ctrl.signal)
      .then((page) => {
        if (gen !== generation.current) return;
        setItems((prev) => {
          if (!append) return page.items;
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...page.items.filter((r) => !seen.has(r.id))];
        });
        setCursor(page.nextCursor);
      })
      .catch((e: unknown) => {
        if (gen !== generation.current || ctrl.signal.aborted) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (gen === generation.current) setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    setItems([]);
    setCursor(null);
    load(undefined, false);
    return () => controller.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    items,
    isLoading,
    error,
    hasMore: cursor !== null,
    loadMore: () => {
      if (cursor && !isLoading) load(cursor, true);
    },
    reload: () => load(undefined, false),
    remove: (id) => setItems((prev) => prev.filter((r) => r.id !== id)),
    update: (id, patch) =>
      setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r))),
  };
}
