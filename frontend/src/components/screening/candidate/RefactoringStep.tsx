import { forwardRef, useImperativeHandle, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { CodeEditor } from '@/components/code/CodeEditor';
import { Loader2, Play, CheckCircle2, XCircle } from 'lucide-react';
import type { RefactoringContent } from '../editors/types';
import type { StepHandle } from './step-handle';

interface RunResult {
  results: Array<{
    order: number;
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    runtime: number;
    error?: string;
  }>;
  passed: number;
  total: number;
}

interface Props {
  content: RefactoringContent;
  onRun: (code: string, language: string) => Promise<RunResult>;
}

export const RefactoringStep = forwardRef<StepHandle, Props>(function RefactoringStep({ content, onRun }, ref) {
  const [code, setCode] = useState(content.startingCode ?? '');
  const [language, setLanguage] = useState(content.language ?? 'javascript');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    getSubmission: () => ({ code, language }),
    hasContent: () => code.trim() !== (content.startingCode ?? '').trim() && code.trim().length > 0,
  }), [code, language, content.startingCode]);

  const handleRun = async () => {
    setRunning(true);
    setRunError(null);
    try {
      setRunResult(await onRun(code, language));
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
        {language && <Badge variant="outline">{language}</Badge>}
        {content.timeLimitSeconds != null && <Badge variant="outline">⏱ {content.timeLimitSeconds}s</Badge>}
      </div>

      {content.scenario && (
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content.scenario}</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)] gap-4">
        {content.refactorGoals && content.refactorGoals.length > 0 && (
          <div className="text-sm">
            <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Refactor goals</Label>
            <ul className="list-disc list-inside mt-1.5">{content.refactorGoals.map((g, i) => <li key={i}>{g}</li>)}</ul>
            {content.behaviorMustPreserve && content.behaviorMustPreserve.length > 0 && (
              <>
                <Label className="text-[10px] uppercase tracking-wider text-muted-foreground mt-3 block">Must preserve</Label>
                <ul className="list-disc list-inside mt-1.5">{content.behaviorMustPreserve.map((b, i) => <li key={i}>{b}</li>)}</ul>
              </>
            )}
            {content.constraints && content.constraints.length > 0 && (
              <>
                <Label className="text-[10px] uppercase tracking-wider text-muted-foreground mt-3 block">Constraints</Label>
                <ul className="list-disc list-inside mt-1.5">{content.constraints.map((c, i) => <li key={i}>{c}</li>)}</ul>
              </>
            )}
          </div>
        )}
        <div className="flex flex-col h-[520px] border rounded-md overflow-hidden">
          <div className="px-3 py-1.5 border-b bg-muted/30 text-xs font-medium text-muted-foreground">
            Original (read-only)
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              code={content.startingCode ?? ''}
              language={language}
              onCodeChange={() => {}}
              onLanguageChange={() => {}}
              readOnly
            />
          </div>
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
