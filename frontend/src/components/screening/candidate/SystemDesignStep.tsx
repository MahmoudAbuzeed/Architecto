import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PenLine, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { SystemDesignContent } from '../editors/types';
import type { StepHandle } from './step-handle';

interface Props {
  content: SystemDesignContent;
}

interface BriefSection {
  id: string;
  num: string;
  label: string;
  render: () => React.ReactNode;
}

// Minimal scoped CSS for the brief markdown rendering & framed canvas.
// All colors come from shadcn tokens.
const SCOPED_CSS = `
.sd-step .sd-brief h1,
.sd-step .sd-brief h2,
.sd-step .sd-brief h3 {
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--foreground);
}
.sd-step .sd-brief h2 { font-size: 0.95rem; margin: 1rem 0 0.35rem; }
.sd-step .sd-brief h2:first-child { margin-top: 0; }
.sd-step .sd-brief h3 { font-size: 0.875rem; margin: 0.75rem 0 0.25rem; }
.sd-step .sd-brief p { font-size: 0.85rem; line-height: 1.6; color: var(--muted-foreground); margin: 0.4rem 0; }
.sd-step .sd-brief ul { margin: 0.4rem 0; padding-left: 1rem; }
.sd-step .sd-brief ul li { font-size: 0.85rem; line-height: 1.55; color: var(--muted-foreground); list-style: disc; margin: 0.25rem 0; }
.sd-step .sd-brief strong { color: var(--foreground); font-weight: 600; }
.sd-step .sd-brief code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  background: var(--muted);
  padding: 0.05rem 0.32rem;
  border-radius: 3px;
  border: 1px solid var(--border);
}
`;

export const SystemDesignStep = forwardRef<StepHandle, Props>(function SystemDesignStep({ content }, ref) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const [rationale, setRationale] = useState('');
  const [rationaleOpen, setRationaleOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('context');
  const [elementCount, setElementCount] = useState(0);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const briefScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      const api = apiRef.current;
      if (!api) return;
      const els = api.getSceneElements();
      setElementCount(els.length);
      if (els.length > 0) setSavedAt(new Date());
    }, 4000);
    return () => clearInterval(t);
  }, []);

  useImperativeHandle(ref, () => ({
    getSubmission: async () => {
      const api = apiRef.current;
      if (!api) return { sceneJson: null, pngBase64: null, rationale };
      const elements = api.getSceneElements();
      let pngBase64: string | null = null;
      if (elements.length > 0) {
        try {
          const blob = await exportToBlob({
            elements,
            appState: { ...api.getAppState(), exportWithDarkMode: false },
            files: api.getFiles(),
            getDimensions: () => ({ width: 1600, height: 1000, scale: 1 }),
          });
          pngBase64 = await new Promise<string | null>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(',')[1] || null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
          });
        } catch {
          pngBase64 = null;
        }
      }
      const sceneJson = {
        elements: JSON.parse(JSON.stringify(elements)),
        appState: { viewBackgroundColor: api.getAppState().viewBackgroundColor },
      };
      return { sceneJson, pngBase64, rationale };
    },
    hasContent: () => elementCount > 0 || rationale.trim().length > 0,
  }), [rationale, elementCount]);

  const sections = useMemo<BriefSection[]>(() => {
    const out: BriefSection[] = [];
    if (content.scenario) {
      out.push({
        id: 'context', num: '01', label: 'Brief',
        render: () => (
          <div className="sd-brief">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content.scenario || ''}</ReactMarkdown>
          </div>
        ),
      });
    }
    if (content.scaleHints?.length) {
      out.push({
        id: 'scale', num: '02', label: 'Scale',
        render: () => (
          <ul className="space-y-2 list-disc list-inside">
            {content.scaleHints!.map((h, i) => (
              <li key={i} className="text-sm leading-relaxed text-muted-foreground">{h}</li>
            ))}
          </ul>
        ),
      });
    }
    if (content.functionalRequirements?.length) {
      out.push({
        id: 'functional', num: '03', label: 'Functional',
        render: () => (
          <ul className="space-y-2 list-disc list-inside">
            {content.functionalRequirements!.map((r, i) => (
              <li key={i} className="text-sm leading-relaxed text-muted-foreground">{r}</li>
            ))}
          </ul>
        ),
      });
    }
    if (content.nonFunctionalRequirements?.length) {
      out.push({
        id: 'nonfunctional', num: '04', label: 'Non-functional',
        render: () => (
          <ul className="space-y-2 list-disc list-inside">
            {content.nonFunctionalRequirements!.map((r, i) => (
              <li key={i} className="text-sm leading-relaxed text-muted-foreground">{r}</li>
            ))}
          </ul>
        ),
      });
    }
    if (content.mustCover?.length) {
      out.push({
        id: 'mustcover', num: '05', label: 'Must cover',
        render: () => (
          <div className="flex flex-wrap gap-1.5">
            {content.mustCover!.map((m, i) => (
              <Badge key={i} variant="secondary" className="gap-1.5">
                <Check className="h-3 w-3" />
                {m}
              </Badge>
            ))}
          </div>
        ),
      });
    }
    if (content.outOfScope?.length) {
      out.push({
        id: 'outofscope', num: '06', label: 'Out of scope',
        render: () => (
          <div className="flex flex-wrap gap-1.5">
            {content.outOfScope!.map((m, i) => (
              <Badge key={i} variant="outline" className="border-dashed text-muted-foreground line-through">
                {m}
              </Badge>
            ))}
          </div>
        ),
      });
    }
    return out;
  }, [content]);

  useEffect(() => {
    const root = briefScrollRef.current;
    if (!root) return;
    const headings = Array.from(root.querySelectorAll<HTMLElement>('[data-section-id]'));
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.getAttribute('data-section-id') || '');
      },
      { root, rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );
    headings.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, [sections]);

  function scrollToSection(id: string) {
    const root = briefScrollRef.current;
    if (!root) return;
    const target = root.querySelector<HTMLElement>(`[data-section-id="${id}"]`);
    if (target) {
      root.scrollTo({ top: target.offsetTop - 16, behavior: 'smooth' });
      setActiveSection(id);
    }
  }

  const title = content.title || 'System design';
  const expected = content.expectedDurationMinutes ?? null;

  return (
    <>
      <style>{SCOPED_CSS}</style>
      <div className="sd-step flex flex-col h-[calc(100vh-12rem)] min-h-[640px] border rounded-md overflow-hidden bg-card">
        {/* Compact title strip */}
        <div className="border-b px-5 py-3 flex items-center gap-4 bg-muted/20">
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold tracking-tight truncate">{title}</h2>
          </div>
          {expected != null && (
            <Badge variant="outline" className="shrink-0">⏱ {expected}m budget</Badge>
          )}
          <Button
            variant={rationale.trim().length > 0 ? 'default' : 'outline'}
            size="sm"
            onClick={() => setRationaleOpen(true)}
            className="gap-2 shrink-0"
          >
            <PenLine className="h-3.5 w-3.5" />
            Rationale
            {rationale.length > 0 && (
              <span className="text-[10px] opacity-80 tabular-nums">{rationale.length}</span>
            )}
          </Button>
        </div>

        {/* Fixed-width split — no collapse, no resize */}
        <div className="flex-1 grid grid-cols-[360px_minmax(0,1fr)] overflow-hidden">
          {/* Brief panel */}
          <aside className="border-r bg-background flex flex-col overflow-hidden">
            <nav className="px-3 py-2 border-b overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                {sections.map((s) => {
                  const active = activeSection === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => scrollToSection(s.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      <span className="tabular-nums opacity-70">{s.num}</span>
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div ref={briefScrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
              {sections.map((s) => (
                <section key={s.id} data-section-id={s.id} className="scroll-mt-4">
                  <header className="flex items-baseline gap-2 mb-2.5 pb-1.5 border-b">
                    <span className="text-[10px] uppercase tracking-wider tabular-nums text-primary font-semibold">
                      {s.num}
                    </span>
                    <h3 className="text-sm font-semibold tracking-tight">{s.label}</h3>
                  </header>
                  <div>{s.render()}</div>
                </section>
              ))}
            </div>
          </aside>

          {/* Canvas pane */}
          <div className="flex flex-col overflow-hidden relative bg-background">
            <div className="flex items-center justify-between px-4 py-2 border-b text-xs">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-primary" />
                  Whiteboard
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {elementCount} {elementCount === 1 ? 'element' : 'elements'}
                </span>
                {savedAt && (
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500">
                    <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                    autosaved
                  </span>
                )}
              </div>
              <span className="hidden lg:inline text-muted-foreground">
                Drag to add boxes · Hold space to pan · ⌘Z to undo
              </span>
            </div>

            <div className="flex-1 relative">
              <Excalidraw
                excalidrawAPI={(api) => { apiRef.current = api; }}
                UIOptions={{
                  canvasActions: { loadScene: false, saveToActiveFile: false, export: false },
                }}
                theme="light"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rationale modal */}
      <Dialog open={rationaleOpen} onOpenChange={setRationaleOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Walk us through your design</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground leading-relaxed">
            What tradeoffs did you make? What would you redesign at{' '}
            <code className="bg-muted px-1.5 py-0.5 rounded text-[11px]">100x</code> scale?
            Optional — candidates who explain their reasoning consistently score higher.
          </p>
          <Textarea
            rows={10}
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="Read path: edge → CDN → search service → ES cluster (geo-sharded). Write path: agent portal → ingest queue → indexer → ES via batch upserts. Eventual consistency acceptable here because…"
            className="resize-none leading-relaxed"
            autoFocus
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {rationale.length} / 4000 characters
            </span>
            <Button onClick={() => setRationaleOpen(false)} size="sm" className="gap-2">
              <X className="h-3.5 w-3.5" />
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
});
