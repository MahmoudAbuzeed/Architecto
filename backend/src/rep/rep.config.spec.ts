import { LearnCategory } from '@prisma/client';
import {
  allowedDifficulties,
  CATEGORY_GROUPS,
  fnv1a,
  groupForCategory,
  scoreLabelFor,
} from './rep.config';

describe('scoreLabelFor', () => {
  it('maps score bands to labels', () => {
    expect(scoreLabelFor(10)).toBe('strong');
    expect(scoreLabelFor(8)).toBe('strong');
    expect(scoreLabelFor(7)).toBe('almost');
    expect(scoreLabelFor(5)).toBe('almost');
    expect(scoreLabelFor(4)).toBe('keep-going');
    expect(scoreLabelFor(0)).toBe('keep-going');
  });
});

describe('CATEGORY_GROUPS', () => {
  it('partitions every LearnCategory into exactly one group', () => {
    const all = Object.values(LearnCategory);
    const seen = new Map<string, string>();
    for (const [group, categories] of Object.entries(CATEGORY_GROUPS)) {
      for (const c of categories) {
        expect(seen.has(c)).toBe(false);
        seen.set(c, group);
      }
    }
    expect(seen.size).toBe(all.length);
  });

  it('routes representative categories to the expected group', () => {
    expect(groupForCategory(LearnCategory.SYSTEM_DESIGN)).toBe('engineering');
    expect(groupForCategory(LearnCategory.SCRUM_MASTER)).toBe('management');
    expect(groupForCategory(LearnCategory.PROJECT_MANAGEMENT)).toBe(
      'management',
    );
    expect(groupForCategory(LearnCategory.PRODUCT_STRATEGY)).toBe('product');
    expect(groupForCategory(LearnCategory.UI_DESIGN)).toBe('product');
    expect(groupForCategory(LearnCategory.KUBERNETES)).toBe('engineering');
  });
});

describe('allowedDifficulties', () => {
  it('ladders up with completed count', () => {
    expect(allowedDifficulties(0)).toEqual(['easy']);
    expect(allowedDifficulties(4)).toEqual(['easy']);
    expect(allowedDifficulties(5)).toEqual(['easy', 'medium']);
    expect(allowedDifficulties(19)).toEqual(['easy', 'medium']);
    expect(allowedDifficulties(20)).toEqual(['medium', 'hard']);
  });
});

describe('fnv1a', () => {
  it('is deterministic and spreads across inputs', () => {
    expect(fnv1a('user-1:2026-07-20')).toBe(fnv1a('user-1:2026-07-20'));
    expect(fnv1a('user-1:2026-07-20')).not.toBe(fnv1a('user-1:2026-07-21'));
    expect(fnv1a('user-1:2026-07-20')).not.toBe(fnv1a('user-2:2026-07-20'));
  });

  it('returns an unsigned 32-bit integer', () => {
    for (const s of ['', 'a', 'user:day', 'تجربة']) {
      const h = fnv1a(s);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(0xffffffff);
      expect(Number.isInteger(h)).toBe(true);
    }
  });
});
