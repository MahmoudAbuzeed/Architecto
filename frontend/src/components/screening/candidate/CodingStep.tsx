import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { CodeEditor } from '@/components/code/CodeEditor';
import { Loader2, Play, Send, CheckCircle2, XCircle } from 'lucide-react';
import type { CodingContent } from '../editors/types';

/** Coerce arbitrary AI-generated values to a renderable string, never throws. */
function asText(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

interface RunResult {
  results: Array<{
    order: number;
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    isHidden: boolean;
    runtime: number;
    error?: string;
  }>;
  passed: number;
  total: number;
  runtime: number;
}

interface Props {
  content: CodingContent;
  onRun: (code: string, language: string) => Promise<RunResult>;
  onSubmit: (submission: { code: string; language: string }) => Promise<void>;
  submitting: boolean;
}

export function CodingStep({ content, onRun, onSubmit, submitting }: Props) {
  const [code, setCode] = useState(content.starterCode ?? '');
  const [language, setLanguage] = useState(content.language ?? 'javascript');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  const handleRun = async () => {
    setRunning(true);
    setRunError(null);
    try {
      const result = await onRun(code, language);
      setRunResult(result);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Failed to run code');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = () => onSubmit({ code, language });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h3 className="text-base font-semibold">{content.title}</h3>}
        {content.timeLimitSeconds != null && <Badge variant="outline">⏱ {content.timeLimitSeconds}s</Badge>}
        {content.expectedTimeComplexity && <Badge variant="outline">{content.expectedTimeComplexity}</Badge>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-4">
        <div className="space-y-3 text-sm">
          {content.problemStatement && (
            <div>
              <Label className="text-xs text-muted-foreground">Problem</Label>
              <p className="whitespace-pre-wrap">{content.problemStatement}</p>
            </div>
          )}
          {(content.inputFormat || content.outputFormat) && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              {content.inputFormat && <div><strong>Input:</strong> {content.inputFormat}</div>}
              {content.outputFormat && <div><strong>Output:</strong> {content.outputFormat}</div>}
            </div>
          )}
          {content.constraints && content.constraints.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Constraints</Label>
              <ul className="list-disc list-inside text-xs">{content.constraints.map((c, i) => <li key={i}>{asText(c)}</li>)}</ul>
            </div>
          )}
          {content.examples && content.examples.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Examples</Label>
              <div className="space-y-1.5">
                {content.examples.map((ex, i) => (
                  <pre key={i} className="bg-muted/50 rounded p-2 text-[11px] whitespace-pre-wrap font-mono">In:  {asText(ex.input)}{'\n'}Out: {asText(ex.output)}{ex.explanation ? `\n→ ${asText(ex.explanation)}` : ''}</pre>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col h-[520px] border rounded-md overflow-hidden">
          <CodeEditor
            code={code}
            language={language}
            onCodeChange={setCode}
            onLanguageChange={setLanguage}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-3 border-t">
        <div className="text-xs text-muted-foreground">
          {runResult && (
            <span className={runResult.passed === runResult.total ? 'text-emerald-600' : 'text-amber-600'}>
              {runResult.passed}/{runResult.total} public tests passed
            </span>
          )}
          {runError && <span className="text-destructive">{runError}</span>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRun} disabled={running || submitting}>
            {running ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
            Run
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || running}>
            {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            Submit
          </Button>
        </div>
      </div>

      {runResult && (
        <div className="space-y-2 text-xs">
          <Label className="text-xs text-muted-foreground">Public test results</Label>
          {runResult.results.map((r, i) => (
            <div key={i} className="flex items-start gap-2 rounded border p-2">
              {r.passed
                ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                : <XCircle className="h-4 w-4 text-destructive shrink-0" />}
              <div className="flex-1 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div><span className="text-muted-foreground">In:</span> {r.input}</div>
                <div><span className="text-muted-foreground">Expected:</span> {r.expectedOutput}</div>
                <div><span className="text-muted-foreground">Got:</span> {r.actualOutput || (r.error ?? '—')}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
