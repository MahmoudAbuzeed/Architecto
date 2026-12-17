import { describe, expect, it } from 'vitest';
import { ADMIN_NAV, ADMIN_SECTIONS, activeNavEntry } from './admin-nav';

describe('admin nav', () => {
  it('lists every page once', () => {
    const paths = ADMIN_NAV.map((item) => item.to);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('keeps group keys unique within a menu', () => {
    for (const section of ADMIN_SECTIONS) {
      const keys = section.groups.map((g) => g.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('names the page a path belongs to, the deepest match winning', () => {
    expect(activeNavEntry('/admin')?.label).toBe('Dashboard');
    expect(activeNavEntry('/admin/users/42')?.label).toBe('Users');
    expect(activeNavEntry('/admin/lamma')?.section.key).toBe('lamma');
    const player = activeNavEntry('/admin/lamma/users/abc');
    expect(player?.label).toBe('Players');
    expect(player?.group.key).toBe('players');
    expect(activeNavEntry('/admin/lamma/quizzes/new')?.label).toBe('Quizzes & Packs');
    expect(activeNavEntry('/admin/lamma/premium')?.label).toBe('Premium Packs');
    expect(activeNavEntry('/admin/lamma/premium')?.group.key).toBe('content');
    expect(activeNavEntry('/admin/lamma/questions')?.group.key).toBe('content');
    expect(activeNavEntry('/admin/lamma/statistics')?.label).toBe('Statistics');
    expect(activeNavEntry('/admin/lamma/statistics')?.group.key).toBe('content');
    expect(activeNavEntry('/admin/lamma/moderation')?.label).toBe('Moderation');
    expect(activeNavEntry('/admin/lamma/moderation')?.group.key).toBe('players');
    expect(activeNavEntry('/admin/lamma/live/r1/watch')?.label).toBe('Live Rooms');
    expect(activeNavEntry('/dashboard')).toBeUndefined();
  });

  it('does not treat a deeper page as the overview', () => {
    expect(activeNavEntry('/admin/lamma/review')?.label).toBe('Packs to Review');
    expect(activeNavEntry('/admin/subscriptions')?.label).toBe('Subscriptions');
  });
});
