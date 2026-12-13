/**
 * The last answer to a request, by a key the caller picks, kept in memory for
 * the tab's life: a page shown again draws that answer at once and refreshes
 * it in the background (stale while revalidate). Bounded, oldest first out.
 */

const MAX_ENTRIES = 100;

const entries = new Map<string, unknown>();

export function readCache<T>(key: string): T | undefined {
  return entries.get(key) as T | undefined;
}

export function writeCache<T>(key: string, value: T): void {
  entries.delete(key);
  entries.set(key, value);
  if (entries.size > MAX_ENTRIES) entries.delete(entries.keys().next().value as string);
}

export function clearCache(prefix?: string): void {
  if (!prefix) {
    entries.clear();
    return;
  }
  for (const key of [...entries.keys()]) if (key.startsWith(prefix)) entries.delete(key);
}
