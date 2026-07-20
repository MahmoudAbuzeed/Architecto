import { LEVELS, levelProgress } from './levels.config';

describe('levelProgress', () => {
  it('starts at level 1 (Breadboard) with zero XP', () => {
    expect(levelProgress(0)).toEqual({
      level: 1,
      levelName: 'Breadboard',
      totalXp: 0,
      currentLevelXp: 0,
      nextLevelXp: 250,
    });
  });

  it('clamps negative XP to level 1', () => {
    expect(levelProgress(-50).level).toBe(1);
    expect(levelProgress(-50).totalXp).toBe(0);
  });

  it('promotes exactly at the threshold', () => {
    expect(levelProgress(249).level).toBe(1);
    expect(levelProgress(250).level).toBe(2);
    expect(levelProgress(250).levelName).toBe('Single Server');
  });

  it('maps the design fixture: 1,240 XP → Load Balancer, next at 1,500', () => {
    const p = levelProgress(1240);
    expect(p.levelName).toBe('Load Balancer');
    expect(p.nextLevelXp).toBe(1500);
    expect(p.currentLevelXp).toBe(750);
  });

  it('caps at the top level with null nextLevelXp', () => {
    const top = LEVELS[LEVELS.length - 1];
    const p = levelProgress(top.cumulativeXp + 999999);
    expect(p.level).toBe(top.level);
    expect(p.levelName).toBe(top.name);
    expect(p.nextLevelXp).toBeNull();
  });

  it('has strictly increasing thresholds', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i].cumulativeXp).toBeGreaterThan(
        LEVELS[i - 1].cumulativeXp,
      );
      expect(LEVELS[i].level).toBe(LEVELS[i - 1].level + 1);
    }
  });
});
