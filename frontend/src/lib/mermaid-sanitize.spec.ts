import { describe, expect, it } from 'vitest';
import mermaid from 'mermaid';
import { sanitizeMermaidCode, aggressiveSimplify } from './mermaid-sanitize';

mermaid.initialize({ startOnLoad: false, securityLevel: 'loose' });

/**
 * REGRESSION FIXTURE — June 2026, "Array Mastery" lesson.
 *
 * The AI emitted unquoted `O(n)` labels (fixable), but the sanitizer's edge-label
 * regex used `[^|]*`, which also matches newlines. It paired the CLOSING pipe of
 * `|Sorted/Opposite ends|` with the OPENING pipe of `|No|` on the next line and
 * quoted the whole span, producing garbage like:
 *
 *   B -->|Sorted/Opposite ends|" C['Two Pointer Technique O(n)']
 *   B -->"|No|" D{Need to track subarrays?}
 *
 * which failed BOTH render strategies and showed the learner an error box.
 */
const ARRAY_MASTERY_DIAGRAM = `graph TD
    A[Raw Array Problem] --> B{Can we use Two Pointers?}
    B -->|Sorted/Opposite ends| C[Two Pointer Technique O(n)]
    B -->|No| D{Need to track subarrays?}
    D -->|Yes| E[Sliding Window O(n)]
    D -->|No| F{Need cumulative data?}
    F -->|Yes| G[Prefix Sum O(n)]
    F -->|No| H{Need to partition?}
    H -->|Yes| I[Dutch National Flag O(n)]
    H -->|No| J[Consider other patterns]

    C --> K[Linear Solution]
    E --> K
    G --> K
    I --> K
    J --> L["Might need O(n²) brute force"]`;

describe('sanitizeMermaidCode — AI-authored frontmatter is stripped', () => {
  it('removes a YAML frontmatter block so injected config stays the single source of truth', () => {
    const out = sanitizeMermaidCode(
      '---\nconfig:\n  look: handDrawn\n  theme: forest\n---\ngraph TD\n  a --> b',
    );
    expect(out.startsWith('graph TD')).toBe(true);
    expect(out).not.toContain('handDrawn');
    expect(out).not.toContain('forest');
  });

  it('no longer prepends "graph TD" above a frontmatter block (old `---` heuristic)', () => {
    const out = sanitizeMermaidCode(
      '---\ntitle: My diagram\n---\nsequenceDiagram\n  A->>B: hi',
    );
    expect(out.startsWith('sequenceDiagram')).toBe(true);
  });
});

describe('sanitizeMermaidCode — cross-line corruption regression', () => {
  const out = sanitizeMermaidCode(ARRAY_MASTERY_DIAGRAM);

  it('quotes every bracket label containing parentheses', () => {
    expect(out).toContain('C["Two Pointer Technique O(n)"]');
    expect(out).toContain('E["Sliding Window O(n)"]');
    expect(out).toContain('G["Prefix Sum O(n)"]');
    expect(out).toContain('I["Dutch National Flag O(n)"]');
  });

  it('leaves edge labels intact', () => {
    expect(out).toContain('-->|Sorted/Opposite ends|');
    expect(out).toContain('-->|No|');
    expect(out).toContain('-->|Yes|');
  });

  it('never pairs a closing pipe with the next line\'s opening pipe', () => {
    // The corruption signatures from the incident:
    expect(out).not.toMatch(/\|"\s+\w+[[{]/); // |" C[...
    expect(out).not.toMatch(/-->"/); //          B -->"|No|"
    expect(out).not.toMatch(/\['/); //           single-quoted ['label']
  });

  it('keeps an even pipe count on every line', () => {
    for (const line of out.split('\n')) {
      const pipes = (line.match(/\|/g) || []).length;
      expect(pipes % 2, `odd pipe count on: ${line.trim()}`).toBe(0);
    }
  });

  it('leaves already-quoted labels untouched', () => {
    expect(out).toContain('L["Might need O(n²) brute force"]');
  });

  it('produces output that mermaid actually parses', async () => {
    await expect(mermaid.parse(out)).resolves.toBeTruthy();
  });
});

describe('sanitizeMermaidCode — label quoting', () => {
  it('quotes a minimal two-line repro of the mis-pairing case', async () => {
    const out = sanitizeMermaidCode(
      `graph TD\n  A -->|yes| B[Lookup O(1)]\n  A -->|no| C[Scan O(n)]`,
    );
    expect(out).toContain('B["Lookup O(1)"]');
    expect(out).toContain('C["Scan O(n)"]');
    expect(out).toContain('-->|yes|');
    expect(out).toContain('-->|no|');
    await expect(mermaid.parse(out)).resolves.toBeTruthy();
  });

  it('normalizes single-quoted labels to double quotes', () => {
    const out = sanitizeMermaidCode(
      `graph TD\n  A['Two Pointer O(n)'] --> B\n  B -->|'HTTP/2'| C{'Need O(1)?'}`,
    );
    expect(out).toContain('A["Two Pointer O(n)"]');
    expect(out).toContain('|"HTTP/2"|');
    expect(out).toContain('{"Need O(1)?"}');
  });

  it('quotes rhombus labels containing parentheses', () => {
    const out = sanitizeMermaidCode(`graph TD\n  A --> B{Need O(1) lookup?}\n  B --> C[Done]`);
    expect(out).toContain('B{"Need O(1) lookup?"}');
  });

  it('quotes edge labels with special characters only when they follow an arrow', () => {
    const out = sanitizeMermaidCode(`graph TD\n  A -->|O(n) check| B[Next]`);
    expect(out).toContain('-->|"O(n) check"|');
  });

  it('does not touch plain labels', () => {
    const src = `graph TD\n  A[Raw Array Problem] --> B[Consider other patterns]`;
    expect(sanitizeMermaidCode(src)).toBe(src);
  });
});

describe('sanitizeMermaidCode — existing behaviors', () => {
  it('strips markdown fences', () => {
    const out = sanitizeMermaidCode('```mermaid\ngraph TD\n  A --> B\n```');
    expect(out.startsWith('graph TD')).toBe(true);
    expect(out).not.toContain('```');
  });

  it('decodes HTML entities', () => {
    const out = sanitizeMermaidCode('graph TD\n  A --&gt; B');
    expect(out).toContain('A --> B');
  });

  it('renames the reserved node ID `end`', () => {
    const out = sanitizeMermaidCode('graph TD\n  A --> end[Finish]');
    expect(out).toContain('endNode');
    expect(out).not.toMatch(/-->\s*end\b/);
  });

  it('removes style/classDef/click directives', () => {
    const out = sanitizeMermaidCode(
      'graph TD\n  A --> B\n  style A fill:#f9f\n  classDef red fill:#f00\n  click A href "x"',
    );
    expect(out).not.toContain('style A');
    expect(out).not.toContain('classDef');
    expect(out).not.toContain('click');
  });

  it('prepends a graph declaration when missing', () => {
    const out = sanitizeMermaidCode('A --> B\nB --> C');
    expect(out.startsWith('graph TD')).toBe(true);
  });
});

describe('aggressiveSimplify', () => {
  it('keeps structure and strips edge labels', () => {
    const out = aggressiveSimplify('graph TD\nA -->|label| B\nC[Node]\nrandom prose line');
    expect(out).toContain('graph TD');
    expect(out).toContain('A --> B');
    expect(out).toContain('C[Node]');
    expect(out).not.toContain('random prose');
  });
});
