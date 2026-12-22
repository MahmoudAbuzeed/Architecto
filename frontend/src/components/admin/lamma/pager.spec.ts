import { describe, expect, it } from 'vitest';
import { pageCountOf, pagerSlots } from './pager';

describe('pagerSlots', () => {
  it('shows every page when there are seven or fewer', () => {
    expect(pagerSlots(0, 1)).toEqual([0]);
    expect(pagerSlots(3, 7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('keeps five in a row at the start and at the end', () => {
    expect(pagerSlots(0, 20)).toEqual([0, 1, 2, 3, 4, 'gap', 19]);
    expect(pagerSlots(19, 20)).toEqual([0, 'gap', 15, 16, 17, 18, 19]);
  });

  it('shows the pages either side of the current one in the middle', () => {
    expect(pagerSlots(10, 20)).toEqual([0, 'gap', 9, 10, 11, 'gap', 19]);
  });

  it('never hides a single page behind a gap', () => {
    expect(pagerSlots(3, 20)).toEqual([0, 1, 2, 3, 4, 'gap', 19]);
    expect(pagerSlots(16, 20)).toEqual([0, 'gap', 15, 16, 17, 18, 19]);
  });

  it('treats a page past the end as the last one', () => {
    expect(pagerSlots(40, 20)).toEqual(pagerSlots(19, 20));
  });
});

describe('pageCountOf', () => {
  it('counts a partial page, and one page for an empty list', () => {
    expect(pageCountOf(61, 30)).toBe(3);
    expect(pageCountOf(60, 30)).toBe(2);
    expect(pageCountOf(0, 30)).toBe(1);
  });
});
