import { useCallback, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';

// Map markdown language tags to Prism language identifiers
const LANGUAGE_MAP: Record<string, string> = {
  js: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
  py: 'python',
  rb: 'ruby',
  yml: 'yaml',
  sh: 'bash',
  zsh: 'bash',
  md: 'markdown',
  dockerfile: 'docker',
  tf: 'hcl',
  rs: 'rust',
  cs: 'csharp',
  kt: 'kotlin',
};

interface ReadOnlyCodeBlockProps {
  code: string;
  language: string;
}

export function ReadOnlyCodeBlock({ code, language }: ReadOnlyCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const prismLanguage = LANGUAGE_MAP[language.toLowerCase()] || language.toLowerCase();

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className="my-2 rounded-lg overflow-hidden border border-border/50" dir="ltr">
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
      <SyntaxHighlighter
        language={prismLanguage}
        style={oneDark}
        customStyle={{
          margin: 0,
          borderRadius: 0,
          fontSize: '13px',
          padding: '12px',
          maxHeight: '500px',
          direction: 'ltr',
          textAlign: 'left',
          unicodeBidi: 'isolate',
        }}
        codeTagProps={{
          style: {
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
            direction: 'ltr',
            unicodeBidi: 'isolate',
          },
        }}
        showLineNumbers
        lineNumberStyle={{ color: '#636d83', fontSize: '12px', minWidth: '2.5em' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
