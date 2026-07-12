import { toast as sonnerToast } from 'sonner';

/**
 * Thin wrapper over sonner so callers never import the library directly — this
 * is the single chokepoint for app-wide toast behaviour (dedupe, defaults).
 *
 * De-dupe: identical messages collapse into one toast by giving sonner a stable
 * `id` derived from the text. Critical for request fan-out (e.g. a page that
 * fires several parallel requests that all fail with the same error) — the user
 * sees one toast, not a stack of duplicates.
 */
function toastId(message: string): string {
  // Small, stable hash of the message so repeats reuse the same toast slot.
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    hash = (hash << 5) - hash + message.charCodeAt(i);
    hash |= 0;
  }
  return `t${hash}`;
}

export const toast = {
  error(message: string) {
    sonnerToast.error(message, { id: toastId(message) });
  },
  success(message: string) {
    sonnerToast.success(message, { id: toastId(message) });
  },
  info(message: string) {
    sonnerToast.info(message, { id: toastId(message) });
  },
};
