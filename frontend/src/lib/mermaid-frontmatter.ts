/**
 * Per-diagram Mermaid config via YAML frontmatter (mermaid v11).
 *
 * `mermaid.render()` has no per-call config parameter and mutating the global
 * `mermaid.initialize()` state per diagram would leak styling across consumers
 * (Learn wants hand-drawn, Design mode wants the classic look). Frontmatter is
 * data attached to exactly one render.
 *
 * MUST be injected AFTER `sanitizeMermaidCode`/`aggressiveSimplify` — the
 * sanitizer prepends `graph TD` when it sees `---` outside a declaration and
 * its line filters would corrupt a frontmatter block.
 */

export interface MermaidRenderOptions {
  /** Hand-drawn whiteboard look (rough.js via mermaid v11 `look: handDrawn`). */
  sketchy: boolean;
  /** Render with mermaid's dark theme (follows the app `dark` class). */
  dark: boolean;
}

/**
 * Deterministic seed so the hand-drawn wobble is stable across re-renders and
 * retries of the same diagram (0 is avoided — it can mean "randomize").
 */
export function seedFromCode(code: string): number {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0;
  return (Math.abs(h) % 999) + 1;
}

export function injectMermaidConfig(
  code: string,
  opts: MermaidRenderOptions,
): string {
  const lines = ['---', 'config:', `  theme: ${opts.dark ? 'dark' : 'default'}`];
  if (opts.sketchy) {
    lines.push('  look: handDrawn', `  handDrawnSeed: ${seedFromCode(code)}`);
  }
  lines.push('---');
  return `${lines.join('\n')}\n${code}`;
}
