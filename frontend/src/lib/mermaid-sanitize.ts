/**
 * Sanitizers for AI-generated Mermaid code.
 *
 * Extracted from MermaidDiagram.tsx so the regex pipeline is unit-testable:
 * a cross-line pipe-pairing bug here once corrupted otherwise-fixable
 * diagrams into unparseable output (see mermaid-sanitize.spec.ts for the
 * regression fixture). Keep every regex single-line-scoped — a character
 * class that matches `\n` will eventually pair delimiters across statements.
 */

/**
 * Sanitize AI-generated Mermaid code to fix common parse issues.
 */
export function sanitizeMermaidCode(raw: string): string {
  let code = raw.trim();

  // 1. Strip markdown code fences (```mermaid ... ``` or ``` ... ```)
  code = code.replace(/^```(?:mermaid)?\s*\n?/i, '');
  code = code.replace(/\n?\s*```\s*$/i, '');
  code = code.trim();

  // 1b. Strip any AI-authored YAML frontmatter. The renderer injects its own
  //     config frontmatter AFTER sanitizing (see mermaid-frontmatter.ts) —
  //     keeping model-authored frontmatter would double it up, and step 11's
  //     `---` heuristic would corrupt it anyway.
  code = code.replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, '').trim();

  // 2. Replace ONLY actual HTML tags — NOT comparison operators like <= or >=
  //    Match tags with proper tag names: <br>, </div>, <img/>, <span class="x">
  code = code.replace(/<br\s*\/?>/gi, '\\n');
  code = code.replace(/<\/?(b|i|strong|em|div|span|p|ul|ol|li|h[1-6]|a|img|table|tr|td|th|pre|code)(\s[^>]*)?\/?>/gi, '');

  // 3. Decode HTML entities
  code = code.replace(/&lt;/g, '<');
  code = code.replace(/&gt;/g, '>');
  code = code.replace(/&amp;/g, '&');
  code = code.replace(/&quot;/g, '"');
  code = code.replace(/&#39;/g, "'");
  code = code.replace(/&nbsp;/g, ' ');

  // 4. Fix 'end' used as a node ID (reserved keyword)
  code = code.replace(/\bend\s*(\[|\(|{)/gi, 'endNode$1');
  code = code.replace(/-->\s*end\b(?!\w)/gi, '--> endNode');
  code = code.replace(/\bend\b\s*-->/gi, 'endNode -->');
  code = code.replace(/-\.->\s*end\b(?!\w)/gi, '-.-> endNode');
  code = code.replace(/\bend\b\s*-\.->/gi, 'endNode -.->');
  code = code.replace(/==>\s*end\b(?!\w)/gi, '==> endNode');
  code = code.replace(/\bend\b\s*==>/gi, 'endNode ==>');

  // 5. Remove style/classDef/click directives
  code = code.replace(/^\s*style\s+.*$/gm, '');
  code = code.replace(/^\s*classDef\s+.*$/gm, '');
  code = code.replace(/:::\w+/g, '');
  code = code.replace(/^\s*click\s+.*$/gm, '');

  // 6. Fix subgraph declarations missing explicit IDs
  code = code.replace(
    /^(\s*subgraph)\s+([^[\n]+)$/gm,
    (_match, keyword: string, rest: string) => {
      const trimmed = rest.trim();
      if (/^\w+\s*\[/.test(trimmed)) return `${keyword} ${trimmed}`;
      if (/^\w+$/.test(trimmed)) return `${keyword} ${trimmed}`;
      if (/^\w+\s*\["/.test(trimmed)) return `${keyword} ${trimmed}`;
      // Multi-word title without ID — generate an ID
      const id =
        'sg_' +
        trimmed
          .replace(/[^a-zA-Z0-9]/g, '')
          .substring(0, 12)
          .toLowerCase();
      return `${keyword} ${id}["${trimmed.replace(/"/g, "'")}"]`;
    },
  );

  // 7a. Normalize single-quoted labels to double quotes (Mermaid only honors ")
  code = code.replace(/\['([^'\]\n]*)'\]/g, '["$1"]');
  code = code.replace(/\{'([^'{}\n]*)'\}/g, '{"$1"}');
  code = code.replace(/\|'([^'|\n]*)'\|/g, '|"$1"|');

  // 7b. Fix node labels with unquoted special characters inside brackets.
  //     [^\]\n] keeps each match on ONE line — without it a stray "[" pairs
  //     with a "]" on a later line and corrupts everything in between.
  code = code.replace(/\[([^\]\n"'][^\]\n]*)\]/g, (_match, content: string) => {
    if (/[(),:;{}|/\\]/.test(content)) {
      return `["${content.replace(/"/g, "'")}"]`;
    }
    return `[${content}]`;
  });

  // 7c. Same for decision/rhombus labels: B{Need O(1) lookup?}
  code = code.replace(/\{([^{}\n"'][^{}\n]*)\}/g, (_match, content: string) => {
    if (/[(),;]/.test(content)) {
      return `{"${content.replace(/"/g, "'")}"}`;
    }
    return `{${content}}`;
  });

  // 8. Fix edge labels with unquoted special characters.
  //    The opening pipe must directly follow an arrow ([->=]) so we never pair
  //    the CLOSING pipe of one label with the OPENING pipe of the next label —
  //    that mis-pairing swallowed whole node definitions and injected stray
  //    quotes into otherwise-fixable diagrams. [^|\n] keeps it on one line.
  code = code.replace(
    /([->=]\s*)\|([^|\n"'][^|\n]*[(),:;{}][^|\n]*)\|/g,
    (_match, arrow: string, content: string) => {
      return `${arrow}|"${content.replace(/"/g, "'")}"|`;
    },
  );

  // 9. Protect comparison operators in sequence diagram messages
  //    Wrap labels containing < or > in quotes if they aren't already
  //    e.g. "Wallet->>Wallet: Validate amount <= balance"
  //    The <= is fine in Mermaid, but just in case, we leave it untouched.

  // 10. Remove triple+ blank lines
  code = code.replace(/\n{3,}/g, '\n\n');

  // 11. Ensure there's a valid diagram type declaration at the start
  const firstLine = code.split('\n')[0].trim().toLowerCase();
  const validStarts = [
    'graph',
    'flowchart',
    'sequencediagram',
    'classdiagram',
    'statediagram',
    'erdiagram',
    'gantt',
    'pie',
    'gitgraph',
    'journey',
    'c4context',
    'mindmap',
    'timeline',
  ];
  const hasValidStart = validStarts.some((s) => firstLine.startsWith(s));
  if (!hasValidStart) {
    if (code.includes('-->') || code.includes('---')) {
      code = 'graph TD\n' + code;
    }
  }

  return code.trim();
}

/**
 * Last-resort simplification: strip to basic structure only.
 */
export function aggressiveSimplify(code: string): string {
  const lines = code.split('\n');
  const result: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Keep diagram type declaration
    if (
      result.length === 0 &&
      /^(graph|flowchart|sequenceDiagram|classDiagram)/i.test(trimmed)
    ) {
      result.push(trimmed);
      continue;
    }

    // Keep arrow lines (node --> node)
    if (/^\w+.*?(-->|-.->|==>|->>|-->>)/.test(trimmed)) {
      // Strip edge labels to be safe
      result.push(trimmed.replace(/\|[^|]*\|/g, ''));
      continue;
    }

    // Keep node declarations: NodeId[label] or NodeId(label) or NodeId{label}
    if (/^\w+\s*[[({]/.test(trimmed)) {
      result.push(trimmed);
      continue;
    }

    // Keep subgraph/end
    if (/^subgraph\s/i.test(trimmed) || /^end$/i.test(trimmed)) {
      result.push(trimmed);
      continue;
    }

    // Keep sequence diagram keywords
    if (
      /^(participant|actor|Note|loop|alt|opt|par|rect)\s/i.test(trimmed)
    ) {
      result.push(trimmed);
      continue;
    }

    // Keep sequence diagram arrows (Actor->>Actor: message)
    if (/^[A-Za-z]\w*\s*->>/.test(trimmed) || /^[A-Za-z]\w*\s*-->>/.test(trimmed)) {
      result.push(trimmed);
      continue;
    }
  }

  return result.join('\n');
}
