export type PagerSlot = number | 'gap';

/**
 * The page buttons of a pager (pages from 0): the first, the last and the
 * ones around the current page, five in a row at either end so the bar keeps
 * its length. A gap never stands for a single page.
 */
export function pagerSlots(page: number, pageCount: number): PagerSlot[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i);
  const current = Math.min(Math.max(page, 0), pageCount - 1);
  let start = Math.max(1, Math.min(current - 1, pageCount - 5));
  let end = Math.min(pageCount - 2, Math.max(current + 1, 4));
  if (start === 2) start = 1;
  if (end === pageCount - 3) end = pageCount - 2;
  const slots: PagerSlot[] = [0];
  if (start > 1) slots.push('gap');
  for (let p = start; p <= end; p++) slots.push(p);
  if (end < pageCount - 2) slots.push('gap');
  slots.push(pageCount - 1);
  return slots;
}

/** How many pages `total` rows fill, at least one. */
export const pageCountOf = (total: number, pageSize: number) =>
  Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
