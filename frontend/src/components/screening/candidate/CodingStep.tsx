import { forwardRef, useImperativeHandle, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { CodeEditor } from '@/components/code/CodeEditor';
import { Loader2, Play, CheckCircle2, XCircle, Clock } from 'lucide-react';
import type { CodingContent } from '../editors/types';
import type { StepHandle } from './step-handle';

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
}

export const CodingStep = forwardRef<StepHandle, Props>(function CodingStep({ content, onRun }, ref) {
  const [code, setCode] = useState(content.starterCode ?? '');
  const [language, setLanguage] = useState(content.language ?? 'javascript');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    getSubmission: () => ({ code, language }),
    hasContent: () => code.trim() !== (content.starterCode ?? '').trim() && code.trim().length > 0,
  }), [code, language, content.starterCode]);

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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h3 className="text-base font-semibold tracking-tight">{content.title}</h3>}
        {content.timeLimitSeconds != null && (
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" /> {content.timeLimitSeconds}s
          </Badge>
        )}
        {content.expectedTimeComplexity && <Badge variant="outline">{content.expectedTimeComplexity}</Badge>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-4">
        <div className="space-y-4 text-sm overflow-y-auto lg:max-h-[560px] pr-1">
          {content.problemStatement && (
            <section>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Problem</Label>
              <p className="whitespace-pre-wrap mt-1.5 leading-relaxed">{content.problemStatement}</p>
            </section>
          )}
          {(content.inputFormat || content.outputFormat) && (
            <section className="grid grid-cols-2 gap-3 rounded-md border bg-muted/30 p-3">
              {content.inputFormat && (
                <div>
                  <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Input</Label>
                  <p className="text-xs mt-1">{content.inputFormat}</p>
                </div>
              )}
              {content.outputFormat && (
                <div>
                  <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Output</Label>
                  <p className="text-xs mt-1">{content.outputFormat}</p>
                </div>
              )}
            </section>
          )}
          {content.constraints && content.constraints.length > 0 && (
            <section>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Constraints</Label>
              <ul className="list-disc list-inside text-xs mt-1.5 space-y-0.5">
                {content.constraints.map((c, i) => <li key={i}>{asText(c)}</li>)}
              </ul>
            </section>
          )}
          {content.examples && content.examples.length > 0 && (
            <section>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Examples</Label>
              <div className="space-y-2 mt-1.5">
                {content.examples.map((ex, i) => (
                  <pre key={i} className="bg-muted/60 rounded-md p-2.5 text-[11px] whitespace-pre-wrap font-mono leading-relaxed border">
                    <span className="text-muted-foreground">In:</span>  {asText(ex.input)}{'\n'}
                    <span className="text-muted-foreground">Out:</span> {asText(ex.output)}
                    {ex.explanation ? `\n→ ${asText(ex.explanation)}` : ''}
                  </pre>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="flex flex-col h-[560px] border rounded-md overflow-hidden shadow-sm">
          <CodeEditor
            code={code}
            language={language}
            onCodeChange={setCode}
            onLanguageChange={setLanguage}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          {runResult && (
            <span className={runResult.passed === runResult.total ? 'text-emerald-600 font-medium' : 'text-amber-600 font-medium'}>
              {runResult.passed}/{runResult.total} public tests passed
            </span>
          )}
          {runError && <span className="text-destructive">{runError}</span>}
        </div>
        <Button variant="outline" onClick={handleRun} disabled={running} className="gap-2">
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Run tests
        </Button>
      </div>

      {runResult && (
        <div className="space-y-2 text-xs">
          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Public test results</Label>
          {runResult.results.map((r, i) => (
            <div key={i} className="flex items-start gap-2 rounded-md border p-2 bg-card">
              {r.passed
                ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                : <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />}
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
});
