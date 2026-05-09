import { useRef, useState, useEffect, useMemo } from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2, Send, ChevronLeft, Maximize2, Minimize2,
  PenLine, X, BookOpen, Check, FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import '@/styles/screening-atelier.css';
import type { SystemDesignContent } from '../editors/types';

interface Props {
  content: SystemDesignContent;
  onSubmit: (submission: { sceneJson: unknown; pngBase64: string | null; rationale: string }) => Promise<void>;
  submitting: boolean;
}

// Minimal scoped CSS for the brief markdown rendering & framed canvas.
// All colors come from shadcn tokens — no custom palette.
const SCOPED_CSS = `
.sd-step .sd-brief h1,
.sd-step .sd-brief h2,
.sd-step .sd-brief h3 {
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--foreground);
}
.sd-step .sd-brief h2 {
  font-size: 0.95rem;
  margin: 1rem 0 0.35rem;
}
.sd-step .sd-brief h2:first-child { margin-top: 0; }
.sd-step .sd-brief h3 {
  font-size: 0.875rem;
  margin: 0.75rem 0 0.25rem;
}
.sd-step .sd-brief p {
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--muted-foreground);
  margin: 0.4rem 0;
}
.sd-step .sd-brief ul {
  margin: 0.4rem 0;
  padding-left: 0;
  list-style: none;
}
.sd-step .sd-brief ul li {
  font-size: 0.85rem;
  line-height: 1.55;
  color: var(--muted-foreground);
  position: relative;
  padding-left: 1.1rem;
  margin: 0.3rem 0;
}
.sd-step .sd-brief ul li::before {
  content: '';
  position: absolute;
  left: 0.1rem;
  top: 0.6rem;
  width: 0.5rem;
  height: 1px;
  background: var(--foreground);
  opacity: 0.55;
}
.sd-step .sd-brief strong { color: var(--foreground); font-weight: 600; }
.sd-step .sd-brief code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78rem;
  background: var(--muted);
  padding: 0.05rem 0.32rem;
  border-radius: 3px;
  border: 1px solid var(--border);
}
.sd-step .sd-blueprint {
  background-color: var(--card);
  background-image:
    linear-gradient(color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px);
  background-size: 80px 80px, 80px 80px;
}
.sd-step .sd-corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 1px solid var(--foreground);
  pointer-events: none;
  opacity: 0.45;
}
.sd-step .sd-corner.tl { top: 6px; left: 6px; border-right: 0; border-bottom: 0; }
.sd-step .sd-corner.tr { top: 6px; right: 6px; border-left: 0; border-bottom: 0; }
.sd-step .sd-corner.bl { bottom: 6px; left: 6px; border-right: 0; border-top: 0; }
.sd-step .sd-corner.br { bottom: 6px; right: 6px; border-left: 0; border-top: 0; }
`;

interface BriefSection {
  id: string;
  num: string;
  label: string;
  render: () => React.ReactNode;
}

export function SystemDesignStep({ content, onSubmit, submitting }: Props) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const [rationale, setRationale] = useState('');
  const [briefOpen, setBriefOpen] = useState(true);
  const [rationaleOpen, setRationaleOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreen) setFullscreen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [fullscreen]);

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
          <ul className="space-y-2">
            {content.scaleHints!.map((h, i) => (
              <li key={i} className="flex items-start gap-3 text-[0.85rem] leading-relaxed text-muted-foreground">
                <span className="atelier-numeric text-[10px] text-muted-foreground/70 tracking-widest pt-1">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        ),
      });
    }
    if (content.functionalRequirements?.length) {
      out.push({
        id: 'functional', num: '03', label: 'Functional',
        render: () => (
          <ul className="space-y-2">
            {content.functionalRequirements!.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-[0.85rem] leading-relaxed text-muted-foreground">
                <span className="mt-[0.55rem] h-px w-3 bg-foreground/55 shrink-0" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        ),
      });
    }
    if (content.nonFunctionalRequirements?.length) {
      out.push({
        id: 'nonfunctional', num: '04', label: 'Non-functional',
        render: () => (
          <ul className="space-y-2">
            {content.nonFunctionalRequirements!.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-[0.85rem] leading-relaxed text-muted-foreground">
                <span className="mt-[0.55rem] h-px w-3 bg-foreground/55 shrink-0" />
                <span>{r}</span>
              </li>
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
              <span key={i} className="atelier-tint-ink inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-medium tracking-wide">
                <Check className="h-3 w-3" />
                {m}
              </span>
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
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-muted-foreground/50 bg-transparent px-2.5 py-1 text-[0.72rem] text-muted-foreground line-through decoration-muted-foreground/40">
                {m}
              </span>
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

  async function handleSubmit() {
    const api = apiRef.current;
    if (!api) {
      await onSubmit({ sceneJson: null, pngBase64: null, rationale });
      return;
    }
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
    await onSubmit({ sceneJson, pngBase64, rationale });
  }

  const title = content.title || 'System design';
  const expected = content.expectedDurationMinutes ?? null;
  const totalSections = sections.length;
  const wordCount = (content.scenario || '').trim().split(/\s+/).filter(Boolean).length;

  return (
    <>
      <style>{SCOPED_CSS}</style>
      <div className={`screening-revamp sd-step ${fullscreen ? 'fixed inset-0 z-[60] bg-background' : 'min-h-[calc(100vh-3.5rem)]'} flex flex-col`}>
        {/* Title block */}
        <div className="border-b">
          <div className="px-6 lg:px-10 py-5 flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-3 atelier-smallcaps text-[10px] text-muted-foreground">
              <span className="inline-block w-6 h-px bg-muted-foreground/60" />
              Brief / System Design
              <span className="inline-block w-6 h-px bg-muted-foreground/60" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="atelier-display text-xl sm:text-2xl md:text-3xl font-bold leading-tight tracking-tight">
                {title}
              </h1>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {expected != null && (
                <Badge variant="outline" className="gap-1.5 px-2.5 py-1">
                  <span className="atelier-smallcaps text-[9px] text-muted-foreground">budget</span>
                  <span className="atelier-numeric text-xs">{expected}m</span>
                </Badge>
              )}
              <Badge variant="outline" className="gap-1.5 px-2.5 py-1">
                <span className="atelier-smallcaps text-[9px] text-muted-foreground">words</span>
                <span className="atelier-numeric text-xs">{wordCount}</span>
              </Badge>
            </div>
          </div>
        </div>

        {/* Main split */}
        <div className="flex-1 flex overflow-hidden">
          {/* Brief panel */}
          <motion.aside
            initial={false}
            animate={{ width: briefOpen ? 420 : 56 }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className="border-r bg-muted/30 flex flex-col"
          >
            {briefOpen ? (
              <>
                <div className="px-6 pt-6 pb-3 border-b flex items-center justify-between">
                  <div className="flex items-baseline gap-3">
                    <span className="atelier-smallcaps text-[10px] text-muted-foreground">Spec sheet</span>
                    <span className="atelier-numeric text-[10px] text-muted-foreground">
                      / {totalSections.toString().padStart(2, '0')} sections
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setBriefOpen(false)}
                    aria-label="Collapse brief"
                    className="rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>

                <nav className="px-3 pt-3 pb-2 border-b overflow-x-auto">
                  <div className="flex gap-1 min-w-max">
                    {sections.map((s) => {
                      const active = activeSection === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => scrollToSection(s.id)}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                            active
                              ? 'bg-foreground text-background'
                              : 'text-muted-foreground hover:bg-muted'
                          }`}
                        >
                          <span className={`atelier-numeric text-[9px] tracking-[0.15em] ${active ? 'opacity-90' : 'opacity-60'}`}>
                            {s.num}
                          </span>
                          <span>{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </nav>

                <div ref={briefScrollRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-8 scrollbar-hide">
                  {sections.map((s) => (
                    <section key={s.id} data-section-id={s.id} className="scroll-mt-4">
                      <header className="flex items-baseline gap-3 mb-3 pb-2 border-b">
                        <span className="atelier-numeric text-[10px] tracking-[0.2em] text-primary">
                          {s.num}
                        </span>
                        <span className="atelier-smallcaps text-[10px] text-muted-foreground">/</span>
                        <h2 className="atelier-display text-base font-semibold tracking-tight">
                          {s.label}
                        </h2>
                      </header>
                      <div>{s.render()}</div>
                    </section>
                  ))}

                  <div className="pt-6 pb-2 flex items-center gap-3 text-muted-foreground">
                    <div className="flex-1 h-px bg-border" />
                    <span className="atelier-smallcaps text-[10px]">end of brief</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center pt-4 gap-2">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setBriefOpen(true)}
                  aria-label="Expand brief"
                  className="rounded-full"
                >
                  <BookOpen className="h-4 w-4" />
                </Button>
                <div className="rotate-180 [writing-mode:vertical-rl] mt-3 atelier-smallcaps text-[10px] text-muted-foreground">
                  Spec Sheet
                </div>
              </div>
            )}
          </motion.aside>

          {/* Canvas pane */}
          <div className="flex-1 flex flex-col overflow-hidden relative bg-muted/30">
            <div className="flex items-center justify-between px-6 py-3 border-b">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary" />
                  <span className="atelier-smallcaps text-[10px] text-muted-foreground">Whiteboard</span>
                </div>
                <span className="text-border">·</span>
                <span className="atelier-numeric text-[11px] text-muted-foreground">
                  {elementCount} {elementCount === 1 ? 'element' : 'elements'}
                </span>
                {savedAt && (
                  <>
                    <span className="text-border">·</span>
                    <span className="atelier-smallcaps text-[10px] text-emerald-600 dark:text-emerald-500 flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                      autosaved
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden lg:inline-flex atelier-smallcaps text-[10px] text-muted-foreground">
                  Drag to add boxes · Hold space to pan · ⌘Z to undo
                </span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setFullscreen((v) => !v)}
                  aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  title={fullscreen ? 'Exit fullscreen (Esc)' : 'Enter fullscreen'}
                  className="rounded-full"
                >
                  {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>

            <div className="flex-1 relative">
              <div className="sd-blueprint absolute inset-3 rounded-md overflow-hidden border shadow-sm">
                <span className="sd-corner tl" />
                <span className="sd-corner tr" />
                <span className="sd-corner bl" />
                <span className="sd-corner br" />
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

        {/* Bottom action bar */}
        <div className="border-t bg-background">
          <div className="px-6 lg:px-10 py-3 flex items-center gap-3 flex-wrap">
            <Button
              variant={rationaleOpen ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRationaleOpen((v) => !v)}
              className="gap-2 rounded-full"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Write rationale</span>
              <span className={`atelier-numeric text-[10px] px-1.5 py-0.5 rounded ${
                rationaleOpen ? 'bg-primary-foreground/15' : 'bg-muted text-muted-foreground'
              }`}>
                {rationale.length}
              </span>
            </Button>

            <div className="hidden md:flex items-center gap-2 ml-2 text-muted-foreground">
              <span className="atelier-smallcaps text-[10px]">tip</span>
              <span className="text-xs italic">
                Talk through tradeoffs — read path, write path, consistency.
              </span>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 atelier-smallcaps text-[10px] text-muted-foreground">
                <kbd className="rounded border bg-muted px-1.5 py-0.5 atelier-numeric text-[10px] normal-case">⌘</kbd>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 atelier-numeric text-[10px] normal-case">↵</kbd>
                <span>submit</span>
              </div>
              <Button onClick={handleSubmit} disabled={submitting} className="gap-2 rounded-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Submitting design</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Submit design</span>
                    <span className="atelier-smallcaps text-[10px] opacity-70">final</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Rationale slide-up drawer */}
        <AnimatePresence>
          {rationaleOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-[2px]"
              onClick={() => setRationaleOpen(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="screening-revamp absolute bottom-0 inset-x-0 mx-auto max-w-4xl border-t bg-card text-card-foreground rounded-t-2xl shadow-2xl"
              >
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <div className="flex items-baseline gap-3">
                    <span className="atelier-numeric text-[10px] text-primary">✶</span>
                    <h3 className="atelier-display text-lg font-semibold tracking-tight">Walk us through your design</h3>
                  </div>
                  <Button variant="ghost" size="icon-sm" onClick={() => setRationaleOpen(false)} className="rounded-full">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="px-6 pt-4 pb-2">
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                    What tradeoffs did you make? What would you redesign at{' '}
                    <code className="atelier-numeric bg-muted px-1.5 py-0.5 rounded">100x</code> scale?
                    Optional — but candidates who explain their reasoning consistently score higher.
                  </p>
                </div>
                <div className="px-6 pb-5">
                  <Textarea
                    rows={8}
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Read path: edge → CDN → search service → ES cluster (geo-sharded). Write path: agent portal → ingest queue → indexer → ES via batch upserts. Eventual consistency acceptable here because…"
                    className="resize-none leading-relaxed"
                    autoFocus
                  />
                  <div className="flex items-center justify-between pt-3">
                    <span className="atelier-numeric text-[10px] text-muted-foreground atelier-smallcaps">
                      {rationale.length} / 4000 characters
                    </span>
                    <Button onClick={() => setRationaleOpen(false)} size="sm" className="gap-2 rounded-full">
                      <FileText className="h-3.5 w-3.5" />
                      Save & close
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
