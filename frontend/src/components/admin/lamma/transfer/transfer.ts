import {
  TRANSFERABLE_FORMATS,
  type DocItem,
  type QuizRow,
  type QuizSource,
  type TransferResult,
} from '@/types/lamma';

/**
 * Questions sent from one of Lamma's packs to another: which packs can take
 * them and how to word what happened. Pure: the dialogs render it, the spec
 * checks it.
 */

const OWN: QuizSource[] = ['house', 'catalog'];

/** A pack whose questions can be sent elsewhere, or that can take some. */
export const isTransferable = (pack: Pick<QuizRow, 'format' | 'source' | 'status'>) =>
  OWN.includes(pack.source) && pack.status !== 'REMOVED' && TRANSFERABLE_FORMATS.includes(pack.format);

/**
 * The packs questions can be sent to, of [rows]: Lamma's own, in a format
 * whose questions stand alone, without the packs they come from ([except])
 * and with [words] in the title or slug. The admins' own packs come first.
 */
export function packChoices(rows: QuizRow[], except: string[] = [], words = ''): QuizRow[] {
  const skip = new Set(except);
  const needle = words.trim().toLowerCase();
  return rows
    .filter((row) => isTransferable(row) && !skip.has(row.id))
    .filter(
      (row) =>
        !needle ||
        row.title.toLowerCase().includes(needle) ||
        (row.catalogSlug ?? '').toLowerCase().includes(needle),
    )
    .sort(
      (a, b) =>
        Number(a.source === 'catalog') - Number(b.source === 'catalog') || a.title.localeCompare(b.title, 'ar'),
    );
}

/** What a question is called in a list: its words, else its answer, else its id. */
export const questionLabel = (item: DocItem): string =>
  item.prompt?.text?.trim() || item.answer?.canonical?.trim() || item.id;

/** What a transfer did, in one line for the admin. */
export function transferSummary(result: TransferResult): string {
  const n = result.questions.length;
  const what = `${n} question${n === 1 ? '' : 's'} ${result.mode === 'move' ? 'moved' : 'copied'}`;
  if (result.to.draft)
    return `${what} into the draft of «${result.to.title}». Publish it from its editor to reach players.`;
  return result.to.publishedVersion === null
    ? `${what} to «${result.to.title}».`
    : `${what} to «${result.to.title}»: version ${result.to.publishedVersion} is live.`;
}
