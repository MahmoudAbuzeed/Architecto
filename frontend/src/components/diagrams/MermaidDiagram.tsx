import { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Copy,
  Download,
  AlertCircle,
  RefreshCw,
  Code2,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { log } from '@/lib/log';
import { sanitizeMermaidCode, aggressiveSimplify } from '@/lib/mermaid-sanitize';
import { injectMermaidConfig } from '@/lib/mermaid-frontmatter';
import { animateDrawOn, isRoughlyInViewport } from '@/lib/svg-draw-on';
import { useIsDark } from '@/hooks/useIsDark';
import { useJuice } from '@/hooks/useJuice';

// Initialize mermaid v11 with permissive settings and better spacing.
// Per-diagram theme/look overrides ride in as YAML frontmatter (injected at
// render time by injectMermaidConfig) — never by mutating this global config.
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
// Lives in @/lib/mermaid-sanitize so the regex pipeline is unit-testable
// (see mermaid-sanitize.spec.ts — it guards against a cross-line pipe
// mis-pairing regression that corrupted otherwise-fixable diagrams).

interface MermaidDiagramProps {
  code: string;
  title?: string;
  /** Learn-mode whiteboard styling: hand-drawn look + one-time draw-on animation. */
  sketchy?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────

let renderCounter = 0;

export function MermaidDiagram({ code, title, sketchy }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [cleanCode, setCleanCode] = useState<string>('');
  const [showRawCode, setShowRawCode] = useState(false);
  // User-controlled zoom for the rendered diagram. Uses the CSS `zoom`
  // property (not transform) so the layout box resizes too — big diagrams
  // can be shrunk to fit and small ones enlarged, with the scroll container
  // adapting automatically. 1 = the diagram's natural fit (default look).
  const [zoom, setZoom] = useState(1);
  const isDark = useIsDark();
  const { reduced } = useJuice();
  // Draw-on runs once per component instance — never again on retries,
  // theme-flip re-renders, or prop-identical re-renders.
  const hasDrawnRef = useRef(false);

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
        // Theme/look ride in as per-diagram frontmatter — injected AFTER
        // sanitizing (the sanitizer would mangle a frontmatter block).
        const { svg } = await queuedRender(
          id,
          injectMermaidConfig(attempt.code, { sketchy: !!sketchy, dark: isDark }),
        );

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
            if (sketchy && !hasDrawnRef.current) {
              hasDrawnRef.current = true;
              const svgEl = containerRef.current.querySelector('svg');
              // Off-screen (reopening an old session): show the final state —
              // no mass animation; the draw-on is for the diagram just taught.
              if (svgEl && !reduced && isRoughlyInViewport(svgEl)) {
                animateDrawOn(svgEl);
              }
            }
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
  }, [sketchy, isDark, reduced]);

  useEffect(() => {
    renderDiagram(code);
  }, [code, renderDiagram]);

  const handleRetry = () => {
    renderDiagram(code);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(cleanCode || code);
  };

  const zoomIn = () => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(0.4, +(z - 0.2).toFixed(2)));
  const zoomReset = () => setZoom(1);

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
          <div className="relative">
            {svgContent && (
              <div className="absolute top-1 right-1 z-10 flex items-center gap-0.5 rounded-md border border-border bg-background/90 p-0.5 shadow-sm backdrop-blur">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={zoomOut}
                  disabled={zoom <= 0.4}
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <button
                  onClick={zoomReset}
                  title="Reset zoom"
                  className="min-w-[2.75rem] rounded px-1 text-xs font-medium tabular-nums text-muted-foreground hover:text-foreground"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={zoomIn}
                  disabled={zoom >= 3}
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={zoomReset}
                  title="Fit to width"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            )}
            <div className="overflow-auto max-h-[75vh]">
              <div
                ref={containerRef}
                style={{ zoom }}
                className="min-h-[200px] [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:min-h-[200px]"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
