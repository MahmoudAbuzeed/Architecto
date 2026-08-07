import { describe, expect, it } from 'vitest';
import { injectMermaidConfig, seedFromCode } from './mermaid-frontmatter';

describe('injectMermaidConfig', () => {
  const code = 'graph TD\n  a --> b';

  it('prepends frontmatter starting on line 1 and keeps the diagram intact', () => {
    const out = injectMermaidConfig(code, { sketchy: true, dark: false });
    expect(out.startsWith('---\nconfig:\n')).toBe(true);
    expect(out.endsWith(`---\n${code}`)).toBe(true);
  });

  it('adds the handDrawn look + a seed only when sketchy', () => {
    const sketchy = injectMermaidConfig(code, { sketchy: true, dark: false });
    expect(sketchy).toContain('look: handDrawn');
    expect(sketchy).toMatch(/handDrawnSeed: \d+/);

    const plain = injectMermaidConfig(code, { sketchy: false, dark: false });
    expect(plain).not.toContain('look:');
    expect(plain).not.toContain('handDrawnSeed');
  });

  it('follows the app theme', () => {
    expect(injectMermaidConfig(code, { sketchy: false, dark: true })).toContain(
      'theme: dark',
    );
    expect(
      injectMermaidConfig(code, { sketchy: false, dark: false }),
    ).toContain('theme: default');
  });

  it('uses the same seed for the same code (stable wobble across re-renders)', () => {
    const a = injectMermaidConfig(code, { sketchy: true, dark: false });
    const b = injectMermaidConfig(code, { sketchy: true, dark: true });
    const seed = (s: string) => /handDrawnSeed: (\d+)/.exec(s)?.[1];
    expect(seed(a)).toBeDefined();
    expect(seed(a)).toBe(seed(b));
  });
});

describe('seedFromCode', () => {
  it('is deterministic and always in 1..999 (0 can mean "randomize")', () => {
    const samples = ['', 'graph TD\n a-->b', 'sequenceDiagram', 'x'.repeat(5000)];
    for (const s of samples) {
      const seed = seedFromCode(s);
      expect(seed).toBe(seedFromCode(s));
      expect(seed).toBeGreaterThanOrEqual(1);
      expect(seed).toBeLessThanOrEqual(999);
    }
  });
});
