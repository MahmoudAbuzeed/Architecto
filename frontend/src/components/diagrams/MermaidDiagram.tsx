import { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Download, AlertCircle, RefreshCw, Code2 } from 'lucide-react';
import { log } from '@/lib/log';

// Initialize mermaid v10 with permissive settings and better spacing
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  flowchart: {
    useMaxWidth: true,
    htmlLabels: true,
    curve: 'monotoneX',
    rankSpacing: 80,
    nodeSpacing: 60,
    padding: 20,
    defaultRenderer: 'dagre-wrapper',
  },
  sequence: {
    useMaxWidth: true,
    wrap: true,
    actorMargin: 80,
    messageFontSize: 13,
  },
  fontFamily: 'system-ui, -apple-system, sans-serif',
  themeVariables: {
    fontSize: '14px',
  },
});

// ─── Global render queue ─────────────────────────────────────────────
// Mermaid's render() creates temporary DOM elements and is NOT safe
// to call concurrently. This queue ensures only one render runs at a time.
let renderQueue: Promise<void> = Promise.resolve();

function queuedRender(
  id: string,
  code: string,
): Promise<{ svg: string }> {
  return new Promise((resolve, reject) => {
    renderQueue = renderQueue.then(async () => {
      // Small delay between renders to let DOM settle
      await new Promise((r) => setTimeout(r, 50));
      try {
        // Clean up any orphaned mermaid elements from previous failed renders
        document
          .querySelectorAll('[id^="dmermaid-"], [id^="d' + id + '"]')
          .forEach((el) => el.remove());
        const result = await mermaid.render(id, code);
        resolve(result);
      } catch (err) {
        // Clean up on failure too
        document
          .querySelectorAll('[id^="dmermaid-"], [id^="d' + id + '"]')
          .forEach((el) => el.remove());
        reject(err);
      }
    });
  });
}

// ─── Sanitizer ───────────────────────────────────────────────────────

interface MermaidDiagramProps {
  code: string;
  title?: string;
}

/**
 * Sanitize AI-generated Mermaid code to fix common parse issues.
 */
function sanitizeMermaidCode(raw: string): string {
  let code = raw.trim();

  // 1. Strip markdown code fences (```mermaid ... ``` or ``` ... ```)
  code = code.replace(/^```(?:mermaid)?\s*\n?/i, '');
  code = code.replace(/\n?\s*```\s*$/i, '');
  code = code.trim();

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
function aggressiveSimplify(code: string): string {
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

// ─── Component ───────────────────────────────────────────────────────

let renderCounter = 0;

export function MermaidDiagram({ code, title }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [cleanCode, setCleanCode] = useState<string>('');
  const [showRawCode, setShowRawCode] = useState(false);

  const renderDiagram = useCallback(async (diagramCode: string) => {
    if (!diagramCode?.trim() || !containerRef.current) return;

    setError(null);
    setSvgContent('');

    const sanitized = sanitizeMermaidCode(diagramCode);
    setCleanCode(sanitized);

    // Try rendering with multiple fallback strategies
    const attempts = [
      { label: 'sanitized', code: sanitized },
      { label: 'aggressive-simplify', code: aggressiveSimplify(sanitized) },
    ];

    for (const attempt of attempts) {
      if (!attempt.code.trim()) continue;

      try {
        const id = `mermaid-${++renderCounter}-${Date.now()}`;
        const { svg } = await queuedRender(id, attempt.code);

        if (svg) {
          setSvgContent(svg);
          if (containerRef.current) {
            // Use a safe DOM parser instead of direct innerHTML to prevent XSS
            const parser = new DOMParser();
            const doc = parser.parseFromString(svg, 'image/svg+xml');
            const svgElement = doc.documentElement;
            // Remove any script elements from the parsed SVG
            svgElement.querySelectorAll('script').forEach((el) => el.remove());
            containerRef.current.replaceChildren(
              document.importNode(svgElement, true),
            );
          }
          console.log(
            `[MermaidDiagram] Rendered successfully with ${attempt.label} strategy`,
          );
          return; // Success!
        }
      } catch (err) {
        log.warn(`[MermaidDiagram] ${attempt.label} attempt failed`, {
          error: err instanceof Error ? err.message : err,
        });
        continue; // Try next strategy
      }
    }

    // All attempts failed
    setError(
      'The AI-generated diagram syntax had a parsing error. You can view and copy the raw Mermaid code below.',
    );
    log.error('[MermaidDiagram] All render attempts failed', undefined, {
      diagramCode,
      sanitized,
    });
  }, []);

  useEffect(() => {
    renderDiagram(code);
  }, [code, renderDiagram]);

  const handleRetry = () => {
    renderDiagram(code);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(cleanCode || code);
  };

  const handleDownloadSvg = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'diagram'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      {title && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{title}</CardTitle>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowRawCode((v) => !v)}
                title="Toggle raw code"
              >
                <Code2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopyCode}
                title="Copy Mermaid code"
              >
                <Copy className="h-4 w-4" />
              </Button>
              {svgContent && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDownloadSvg}
                  title="Download SVG"
                >
                  <Download className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      )}
      <CardContent>
        {showRawCode && (
          <div className="mb-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Raw Mermaid Code (sanitized):
            </p>
            <pre className="text-xs bg-muted p-3 rounded overflow-x-auto whitespace-pre-wrap font-mono max-h-60 overflow-y-auto">
              {cleanCode || code}
            </pre>
          </div>
        )}

        {error ? (
          <div className="text-sm text-destructive p-4 bg-destructive/10 rounded-md space-y-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">Diagram rendering issue</p>
                <p className="text-xs mt-1 text-muted-foreground">{error}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleRetry}>
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </Button>
            </div>
            <details open>
              <summary className="cursor-pointer text-xs font-medium">
                View raw Mermaid code
              </summary>
              <pre className="mt-2 text-xs bg-muted p-3 rounded overflow-x-auto whitespace-pre-wrap font-mono max-h-60 overflow-y-auto">
                {cleanCode || code}
              </pre>
            </details>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="overflow-x-auto min-h-[200px] [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:min-h-[200px]"
          />
        )}
      </CardContent>
    </Card>
  );
}
