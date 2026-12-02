import type { QuizDoc } from '@/types/lamma';

/** Item, option, region, bucket and media ids must match `^[a-zA-Z0-9_-]{1,40}$`. */
export const ID_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

function randomPart(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

/** A short id with `prefix` that is not in `taken` (and is added to it). */
export function newId(prefix: string, taken: Set<string>): string {
  const safe = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'x';
  for (let length = 5; ; length++) {
    const id = `${safe}${randomPart(Math.min(length, 12))}`;
    if (!taken.has(id)) {
      taken.add(id);
      return id;
    }
  }
}

/** Every id the document already uses, of any kind, so a new one never collides. */
export function takenIds(doc: QuizDoc): Set<string> {
  const ids = new Set<string>();
  for (const m of doc.media ?? []) ids.add(m.id);
  for (const o of doc.pool ?? []) ids.add(o.id);
  for (const b of doc.buckets ?? []) ids.add(b.id);
  for (const r of doc.regions ?? []) ids.add(r.id);
  for (const item of doc.items) {
    ids.add(item.id);
    for (const o of item.input.options ?? []) ids.add(o.id);
  }
  return ids;
}
