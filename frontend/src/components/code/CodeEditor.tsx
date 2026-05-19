import { useCallback, useEffect, useRef, useState } from 'react';
import Editor, { type Monaco, type OnMount } from '@monaco-editor/react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const LANGUAGE_OPTIONS = [
  { id: 'javascript', label: 'JavaScript', monacoId: 'javascript', dot: '#f7df1e' },
  { id: 'typescript', label: 'TypeScript', monacoId: 'typescript', dot: '#3178c6' },
  { id: 'python', label: 'Python', monacoId: 'python', dot: '#3572a5' },
  { id: 'java', label: 'Java', monacoId: 'java', dot: '#b07219' },
  { id: 'cpp', label: 'C++', monacoId: 'cpp', dot: '#f34b7d' },
  { id: 'go', label: 'Go', monacoId: 'go', dot: '#00add8' },
];

interface CodeEditorProps {
  code: string;
  language: string;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
  readOnly?: boolean;
}

/**
 * Skeleton shown while Monaco loads from CDN. Without this the user sees a
 * blank pane and assumes the editor is broken — Monaco's loader can take a
 * couple seconds on first paint, and longer on cold networks.
 *
 * Designed to feel like a code surface that already exists, rather than a
 * "spinner over a dark box" — fake line numbers + shimmering tokens read as
 * "your editor is about to appear here," not as "something is wrong."
 */
function EditorSkeleton({ stalled }: { stalled: boolean }) {
  // Deterministic, code-shaped widths — looks like real lines, not random bars.
  const lines: Array<{ indent: number; tokens: number[] }> = [
    { indent: 0, tokens: [44, 88] },
    { indent: 2, tokens: [32, 56, 28] },
    { indent: 2, tokens: [40, 72, 64] },
    { indent: 4, tokens: [56, 96] },
    { indent: 4, tokens: [28, 84] },
    { indent: 2, tokens: [48] },
    { indent: 0, tokens: [40, 64] },
    { indent: 2, tokens: [36, 52, 28] },
    { indent: 4, tokens: [60, 80, 32] },
    { indent: 2, tokens: [44] },
  ];

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#0e1117] font-mono">
      {/* Gutter */}
      <div className="flex w-10 shrink-0 flex-col items-end py-3.5 pr-2 text-[10.5px] leading-[20px] text-muted-foreground/40 select-none">
        {lines.map((_, i) => (
          <span key={i} className="tabular-nums">{i + 1}</span>
        ))}
      </div>
      {/* Lines */}
      <div className="relative flex-1 py-3.5 pr-4">
        <div className="space-y-[6px]">
          {lines.map((ln, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5"
              style={{ paddingLeft: `${ln.indent * 8}px` }}
            >
              {ln.tokens.map((w, j) => (
                <span
                  key={j}
                  className="h-2.5 rounded-[3px] bg-foreground/[0.07]"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
          ))}
        </div>
        {/* Subtle scanning shimmer */}
        <div className="pointer-events-none absolute inset-0 -translate-x-full animate-[editor-shimmer_2.4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.04] to-transparent" />
        {/* Status pill — non-intrusive, bottom-right */}
        <div className="absolute bottom-3 right-4 flex items-center gap-1.5 rounded-full border border-border/30 bg-background/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur">
          <Loader2 className="h-2.5 w-2.5 animate-spin" />
          {stalled ? 'still loading…' : 'preparing editor'}
        </div>
      </div>
      {/* Inline keyframes — scoped here so we don't leak into globals. */}
      <style>{`
        @keyframes editor-shimmer {
          0%   { transform: translateX(-100%); }
          60%  { transform: translateX(100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}

export function CodeEditor({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  readOnly = false,
}: CodeEditorProps) {
  const monacoLang = LANGUAGE_OPTIONS.find((l) => l.id === language)?.monacoId || 'javascript';
  const activeLang = LANGUAGE_OPTIONS.find((l) => l.id === language) ?? LANGUAGE_OPTIONS[0];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const [mountState, setMountState] = useState<'loading' | 'ready' | 'stalled'>('loading');

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      onCodeChange(value ?? '');
    },
    [onCodeChange],
  );

  const handleBeforeMount = useCallback((monaco: Monaco) => {
    // Register a slightly more refined dark theme that blends with the app surface.
    monaco.editor.defineTheme('architecto-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6b7280', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c084fc' },
        { token: 'string', foreground: '86efac' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'type', foreground: '7dd3fc' },
        { token: 'function', foreground: '93c5fd' },
      ],
      colors: {
        'editor.background': '#0e1117',
        'editor.foreground': '#e5e7eb',
        'editorLineNumber.foreground': '#3f4854',
        'editorLineNumber.activeForeground': '#9ca3af',
        'editor.lineHighlightBackground': '#1a1f29',
        'editor.lineHighlightBorder': '#1a1f29',
        'editor.selectionBackground': '#2a3a5a',
        'editorCursor.foreground': '#a5b4fc',
        'editorIndentGuide.background': '#1f2937',
        'editorIndentGuide.activeBackground': '#374151',
        'editorWidget.background': '#11161e',
        'editorWidget.border': '#1f2937',
        'editorSuggestWidget.background': '#11161e',
        'editorSuggestWidget.border': '#1f2937',
        'editorSuggestWidget.selectedBackground': '#1f2937',
      },
    });
  }, []);

  const handleMount: OnMount = useCallback((editor) => {
    editorRef.current = editor;
    setMountState('ready');
    // Force one layout pass — guards against flexbox parents that resolve to
    // zero height on the first paint (the original render bug).
    requestAnimationFrame(() => editor.layout());
  }, []);

  // Force Monaco to recompute layout whenever the wrapper resizes. `automaticLayout`
  // already does this internally, but it fails silently when the parent goes
  // from 0 → real height in a single frame (common inside flex columns).
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      editorRef.current?.layout();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Surface a "stalled" state if Monaco never mounts in a reasonable window —
  // usually means the CDN is blocked. The user can still see and edit the code
  // via the textarea fallback once we move there, but for now we just message.
  useEffect(() => {
    if (mountState !== 'loading') return;
    const t = setTimeout(() => {
      setMountState((s) => (s === 'loading' ? 'stalled' : s));
    }, 8000);
    return () => clearTimeout(t);
  }, [mountState]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0e1117]">
      {/* Editor chrome — language pill + status dot */}
      <div className="flex shrink-0 items-center gap-2 border-b border-border/40 bg-card/40 px-3 py-1.5 backdrop-blur">
        <span
          className="inline-block h-1.5 w-1.5 rounded-full ring-2 ring-background"
          style={{ backgroundColor: activeLang.dot }}
          aria-hidden
        />
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Language
        </span>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="h-6 cursor-pointer rounded-md border border-border/60 bg-background/80 px-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {LANGUAGE_OPTIONS.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-1.5">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full transition-colors',
              mountState === 'ready'
                ? 'bg-emerald-500'
                : mountState === 'stalled'
                  ? 'bg-amber-500 animate-pulse'
                  : 'bg-muted-foreground/50 animate-pulse',
            )}
            aria-hidden
          />
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            {mountState === 'ready'
              ? 'Editor ready'
              : mountState === 'stalled'
                ? 'Slow connection'
                : 'Loading'}
          </span>
        </div>
      </div>

      {/* Editor surface */}
      <div ref={wrapRef} className="relative min-h-0 flex-1">
        <Editor
          height="100%"
          width="100%"
          language={monacoLang}
          value={code}
          onChange={handleEditorChange}
          beforeMount={handleBeforeMount}
          onMount={handleMount}
          theme="architecto-dark"
          loading={<EditorSkeleton stalled={mountState === 'stalled'} />}
          options={{
            minimap: { enabled: false },
            fontSize: 13.5,
            fontFamily:
              "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, Menlo, monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            readOnly,
            padding: { top: 14, bottom: 14 },
            renderLineHighlight: 'all',
            bracketPairColorization: { enabled: true },
            guides: {
              indentation: true,
              bracketPairs: true,
              highlightActiveIndentation: true,
            },
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            scrollbar: {
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
              alwaysConsumeMouseWheel: false,
            },
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            overviewRulerBorder: false,
          }}
        />
      </div>
    </div>
  );
}
