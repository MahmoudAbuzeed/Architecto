/**
 * Detection for the Learn depth-contract callout blockquotes:
 *   > 🧠 Mental model: …   (engineer tracks)
 *   > 🧭 Framework: …      (practitioner tracks)
 *
 * Detection is emoji-anchored (not English-text-anchored) so localized lessons
 * ("> 🧠 نموذج ذهني: …") are recognized too.
 */

export type CalloutKind = 'mental-model' | 'framework';

export function detectCallout(text: string): CalloutKind | null {
  const t = text.trimStart();
  if (t.startsWith('🧠')) return 'mental-model';
  if (t.startsWith('🧭')) return 'framework';
  return null;
}

/**
 * Flatten a hast node (react-markdown's `node` prop) to its plain text.
 * Used instead of walking React children — nested markdown (bold/italic)
 * makes React children shape fragile, while hast is a stable tree.
 */
export function hastToText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as { type?: string; value?: string; children?: unknown[] };
  if (n.type === 'text') return n.value ?? '';
  return (n.children ?? []).map(hastToText).join('');
}
