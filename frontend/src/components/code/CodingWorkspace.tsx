import { useState, useEffect, useCallback, useRef } from 'react';
import { CodeEditor } from './CodeEditor';
import { TestCasePanel } from './TestCasePanel';
import { SubmissionResults } from './SubmissionResults';
import { CodeToolbar } from './CodeToolbar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { codeService } from '@/services/code.service';
import { cn } from '@/lib/utils';
import { Code2, TestTube2, History, FileCode2, GripHorizontal } from 'lucide-react';
import type {
  RunResult,
  SubmissionSummary,
  VisibleTestCase,
} from '@/services/code.service';

interface CodingWorkspaceProps {
  /** Slug of the coding question. When null the editor is shown in free-coding mode (no test cases). */
  questionId: string | null;
  sessionId?: string;
  starterCode?: Record<string, string>;
  functionSignature?: string | null;
  constraints?: string | null;
  examples?: { input: string; output: string; explanation?: string }[];
}

type BottomTab = 'testcases' | 'result' | 'history';

/**
 * True when a run/submit failed because the code-execution backend itself was
 * unreachable (HTTP 503 / code CODE_EXECUTION_UNAVAILABLE) rather than because
 * the candidate's code failed. Drives the inline "temporarily unavailable"
 * banner instead of rendering fake per-test-case failures.
 */
function isExecUnavailable(err: unknown): boolean {
  const e = err as {
    response?: { status?: number; data?: { code?: string } };
  };
  return (
    e?.response?.data?.code === 'CODE_EXECUTION_UNAVAILABLE' ||
    e?.response?.status === 503
  );
}

const MIN_BOTTOM = 140;
const MAX_BOTTOM = 560;
const DEFAULT_BOTTOM = 260;

export function CodingWorkspace({
  questionId,
  sessionId,
  starterCode,
  functionSignature,
  constraints,
}: CodingWorkspaceProps) {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [testCases, setTestCases] = useState<VisibleTestCase[]>([]);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [execUnavailable, setExecUnavailable] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomTab>('testcases');
  const [bottomHeight, setBottomHeight] = useState<number>(DEFAULT_BOTTOM);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initialCode = useRef<Record<string, string>>({});

  useEffect(() => {
    if (starterCode) {
      initialCode.current = starterCode;
      const starter = starterCode[language] || '';
      setCode(starter);
    }
  }, [starterCode, language]);

  useEffect(() => {
    if (!questionId) return;
    codeService.getTestCases(questionId).then(setTestCases).catch(() => {});
    codeService.getSubmissions(questionId).then(setSubmissions).catch(() => {});
  }, [questionId]);

  const handleLanguageChange = useCallback((newLang: string) => {
    setLanguage(newLang);
    const starter = initialCode.current[newLang] || '';
    setCode(starter);
  }, []);

  const handleRun = useCallback(async () => {
    if (!questionId) return;
    setIsRunning(true);
    setBottomTab('result');
    setExecUnavailable(false);
    try {
      const result = await codeService.runCode(questionId, code, language, sessionId);
      setRunResult(result);
    } catch (err) {
      setRunResult(null);
      setExecUnavailable(isExecUnavailable(err));
    } finally {
      setIsRunning(false);
    }
  }, [questionId, code, language, sessionId]);

  const handleSubmit = useCallback(async () => {
    if (!questionId) return;
    setIsSubmitting(true);
    setBottomTab('result');
    setExecUnavailable(false);
    try {
      const result = await codeService.submitCode(questionId, code, language, sessionId);
      setRunResult(result);
      const subs = await codeService.getSubmissions(questionId);
      setSubmissions(subs);
    } catch (err) {
      setRunResult(null);
      setExecUnavailable(isExecUnavailable(err));
    } finally {
      setIsSubmitting(false);
    }
  }, [questionId, code, language, sessionId]);

  const handleReset = useCallback(() => {
    const starter = initialCode.current[language] || '';
    setCode(starter);
    setRunResult(null);
    setExecUnavailable(false);
  }, [language]);

  // Pixel-based drag (more reliable than percentage heights inside flex)
  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const next = rect.bottom - ev.clientY;
      setBottomHeight(Math.min(MAX_BOTTOM, Math.max(MIN_BOTTOM, next)));
    };

    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, []);

  const resultBadge = runResult ? (
    <span
      className={cn(
        'ml-1 rounded-sm px-1 py-px text-[9px] font-semibold tabular-nums',
        runResult.status === 'ACCEPTED'
          ? 'bg-emerald-500/15 text-emerald-500'
          : 'bg-red-500/15 text-red-500',
      )}
    >
      {runResult.testCasesPassed}/{runResult.totalTestCases}
    </span>
  ) : null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background" ref={containerRef}>
      {/* Problem context strip — function signature + constraints */}
      {(functionSignature || constraints) && (
        <div className="shrink-0 border-b border-border/40 bg-card/40 px-3 py-2 backdrop-blur">
          {functionSignature && (
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/10 text-primary">
                <FileCode2 className="h-3 w-3" />
              </div>
              <code className="truncate font-mono text-[11.5px] font-medium text-foreground">
                {functionSignature}
              </code>
            </div>
          )}
          {constraints && (
            <p className="mt-1.5 pl-7 text-[10.5px] leading-relaxed text-muted-foreground">
              {constraints}
            </p>
          )}
        </div>
      )}

      {/* Editor — flex-1 grows naturally; no percentage-height surprises */}
      <div className="min-h-0 flex-1">
        <CodeEditor
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
        />
      </div>

      {/* Drag handle */}
      <div
        onMouseDown={onDragStart}
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize bottom panel"
        className="group relative h-1.5 shrink-0 cursor-row-resize bg-border/60 transition-colors hover:bg-primary/40 active:bg-primary/60"
      >
        <div className="absolute inset-x-0 -top-1.5 -bottom-1.5" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
          <GripHorizontal className="h-3 w-3 text-muted-foreground" />
        </div>
      </div>

      {/* Bottom panel — explicit pixel height, no percentage trap */}
      <div
        style={{ height: bottomHeight }}
        className="flex shrink-0 flex-col border-t border-border/40 bg-card/30"
      >
        {questionId ? (
          <Tabs
            value={bottomTab}
            onValueChange={(v) => setBottomTab(v as BottomTab)}
            className="flex h-full min-h-0 flex-col gap-0"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border/40 px-2 py-1.5">
              <TabsList variant="line" className="h-8">
                <TabsTrigger value="testcases" className="px-2.5 text-xs">
                  <TestTube2 className="h-3.5 w-3.5" />
                  Test Cases
                  {testCases.length > 0 && (
                    <Badge
                      variant="outline"
                      className="ml-1 h-4 border-border/50 px-1 text-[9px] font-medium tabular-nums"
                    >
                      {testCases.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="result" className="px-2.5 text-xs">
                  <Code2 className="h-3.5 w-3.5" />
                  Result
                  {resultBadge}
                </TabsTrigger>
                <TabsTrigger value="history" className="px-2.5 text-xs">
                  <History className="h-3.5 w-3.5" />
                  History
                  {submissions.length > 0 && (
                    <span className="ml-1 rounded-sm bg-muted px-1 py-px text-[9px] font-medium text-muted-foreground tabular-nums">
                      {submissions.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              {/* Inline status chip */}
              {(isRunning || isSubmitting) && (
                <span className="hidden items-center gap-1.5 pr-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500" />
                  {isSubmitting ? 'Evaluating submission' : 'Running tests'}
                </span>
              )}
            </div>

            <TabsContent value="testcases" className="min-h-0 flex-1 mt-0 overflow-hidden">
              <TestCasePanel
                testCases={testCases}
                results={runResult?.results}
                isRunning={isRunning}
              />
            </TabsContent>

            <TabsContent value="result" className="min-h-0 flex-1 mt-0 overflow-hidden">
              <SubmissionResults
                result={runResult}
                submissions={submissions}
                activeTab="result"
                unavailable={execUnavailable}
              />
            </TabsContent>

            <TabsContent value="history" className="min-h-0 flex-1 mt-0 overflow-hidden">
              <SubmissionResults
                result={runResult}
                submissions={submissions}
                activeTab="history"
              />
            </TabsContent>

            <CodeToolbar
              onRun={handleRun}
              onSubmit={handleSubmit}
              onReset={handleReset}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
            />
          </Tabs>
        ) : (
          // Free-coding mode — AI eval, no automated cases
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center gap-2 border-b border-border/40 px-3 py-2">
              <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Free Coding
              </span>
              <Badge variant="outline" className="ml-auto h-5 text-[9px]">
                AI-evaluated
              </Badge>
            </div>
            <div className="flex flex-1 items-center justify-center px-6">
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                Write your solution above and share it in the chat.
                <br />
                <span className="text-muted-foreground/70">
                  This question uses AI-based evaluation — no automated test cases.
                </span>
              </p>
            </div>
            <CodeToolbar
              onRun={undefined}
              onSubmit={undefined}
              onReset={handleReset}
              isRunning={false}
              isSubmitting={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
