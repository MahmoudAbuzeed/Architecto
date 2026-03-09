import { useCallback, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy } from 'lucide-react';

// Map common markdown language tags to Monaco language IDs
const LANGUAGE_MAP: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  rb: 'ruby',
  yml: 'yaml',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  md: 'markdown',
  dockerfile: 'dockerfile',
  tf: 'hcl',
  rs: 'rust',
  cs: 'csharp',
  kt: 'kotlin',
  swift: 'swift',
  sql: 'sql',
  graphql: 'graphql',
  json: 'json',
  xml: 'xml',
  html: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  java: 'java',
  go: 'go',
  cpp: 'cpp',
  c: 'c',
  php: 'php',
  r: 'r',
  scala: 'scala',
  perl: 'perl',
  lua: 'lua',
  dart: 'dart',
  elixir: 'elixir',
  erlang: 'erlang',
  haskell: 'haskell',
  clojure: 'clojure',
  typescript: 'typescript',
  javascript: 'javascript',
  python: 'python',
  ruby: 'ruby',
  yaml: 'yaml',
  rust: 'rust',
};

interface ReadOnlyCodeBlockProps {
  code: string;
  language: string;
}

export function ReadOnlyCodeBlock({ code, language }: ReadOnlyCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const monacoLanguage = LANGUAGE_MAP[language.toLowerCase()] || language.toLowerCase();
  const lineCount = code.split('\n').length;
  // 20px per line + 12px top padding + 8px bottom padding
  const editorHeight = Math.min(Math.max(lineCount * 20 + 20, 60), 500);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  const options = useMemo(
    () => ({
      readOnly: true,
      minimap: { enabled: false },
      fontSize: 13,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
      fontLigatures: true,
      lineNumbers: 'on' as const,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      wordWrap: 'on' as const,
      padding: { top: 8, bottom: 8 },
      renderLineHighlight: 'none' as const,
      bracketPairColorization: { enabled: true },
      scrollbar: {
        vertical: 'hidden' as const,
        horizontal: 'auto' as const,
        verticalScrollbarSize: 0,
      },
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      overviewRulerBorder: false,
      domReadOnly: true,
      contextmenu: false,
      folding: false,
      glyphMargin: false,
      lineDecorationsWidth: 0,
      lineNumbersMinChars: 3,
      guides: { indentation: false },
    }),
    [],
  );

  return (
    <div className="my-2 rounded-lg overflow-hidden border border-border/50">
      <div className="flex items-center justify-between bg-muted/80 px-3 py-1.5 text-xs text-muted-foreground">
        <span>{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div style={{ height: editorHeight }}>
        <Editor
          height="100%"
          language={monacoLanguage}
          value={code}
          theme="vs-dark"
          options={options}
          loading={
            <pre className="p-3 bg-muted/30 text-sm font-mono text-foreground/90 overflow-x-auto">
              {code}
            </pre>
          }
        />
      </div>
    </div>
  );
}
