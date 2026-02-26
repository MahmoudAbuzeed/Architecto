import { useState, useEffect, useCallback, useRef } from 'react';
import { CodeEditor } from './CodeEditor';
import { TestCasePanel } from './TestCasePanel';
import { SubmissionResults } from './SubmissionResults';
import { CodeToolbar } from './CodeToolbar';
import { codeService } from '@/services/code.service';
import { cn } from '@/lib/utils';
import { Code2, TestTube2, History, FileText } from 'lucide-react';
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
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomTab>('testcases');
  const [bottomHeight, setBottomHeight] = useState(35);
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

  const handleLanguageChange = useCallback(
    (newLang: string) => {
      setLanguage(newLang);
      const starter = initialCode.current[newLang] || '';
      setCode(starter);
    },
    [],
  );

  const handleRun = useCallback(async () => {
    if (!questionId) return;
    setIsRunning(true);
    setBottomTab('result');
    try {
      const result = await codeService.runCode(questionId, code, language, sessionId);
      setRunResult(result);
    } catch {
      setRunResult(null);
    } finally {
      setIsRunning(false);
    }
  }, [questionId, code, language, sessionId]);

  const handleSubmit = useCallback(async () => {
    if (!questionId) return;
    setIsSubmitting(true);
    setBottomTab('result');
    try {
      const result = await codeService.submitCode(questionId, code, language, sessionId);
      setRunResult(result);
      const subs = await codeService.getSubmissions(questionId);
      setSubmissions(subs);
    } catch {
      setRunResult(null);
    } finally {
      setIsSubmitting(false);
    }
  }, [questionId, code, language, sessionId]);

  const handleReset = useCallback(() => {
    const starter = initialCode.current[language] || '';
    setCode(starter);
    setRunResult(null);
  }, [language]);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((rect.bottom - ev.clientY) / rect.height) * 100;
      setBottomHeight(Math.min(70, Math.max(15, pct)));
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

  return (
    <div className="flex flex-col h-full" ref={containerRef}>
      {/* Problem info header */}
      {(functionSignature || constraints) && (
        <div className="px-3 py-1.5 border-b bg-muted/20 space-y-1 shrink-0">
          {functionSignature && (
            <div className="flex items-center gap-1.5">
              <FileText className="h-3 w-3 text-muted-foreground shrink-0" />
              <code className="text-xs font-mono text-foreground">{functionSignature}</code>
            </div>
          )}
          {constraints && (
            <p className="text-[10px] text-muted-foreground">{constraints}</p>
          )}
        </div>
      )}

      {/* Editor */}
      <div style={{ height: `${100 - bottomHeight}%` }} className="min-h-0">
        <CodeEditor
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
        />
      </div>

      {/* Drag Handle */}
      <div
        onMouseDown={onDragStart}
        className="h-1 shrink-0 bg-border hover:bg-primary/40 active:bg-primary/60 cursor-row-resize transition-colors relative group"
      >
        <div className="absolute inset-x-0 -top-1 -bottom-1" />
      </div>

      {/* Bottom Panel */}
      <div
        style={{ height: `${bottomHeight}%` }}
        className="flex flex-col min-h-0 border-t"
      >
        {questionId ? (
          <>
            {/* Bottom Tab Bar */}
            <div className="flex items-center gap-1 px-2 py-1 border-b bg-muted/20 shrink-0">
              <button
                onClick={() => setBottomTab('testcases')}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors',
                  bottomTab === 'testcases'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <TestTube2 className="h-3 w-3" />
                Test Cases
              </button>
              <button
                onClick={() => setBottomTab('result')}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors',
                  bottomTab === 'result'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Code2 className="h-3 w-3" />
                Result
                {runResult && (
                  <span
                    className={cn(
                      'text-[10px] px-1 rounded',
                      runResult.status === 'ACCEPTED'
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-red-500/10 text-red-600',
                    )}
                  >
                    {runResult.testCasesPassed}/{runResult.totalTestCases}
                  </span>
                )}
              </button>
              <button
                onClick={() => setBottomTab('history')}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors',
                  bottomTab === 'history'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <History className="h-3 w-3" />
                History ({submissions.length})
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-0">
              {bottomTab === 'testcases' ? (
                <TestCasePanel
                  testCases={testCases}
                  results={runResult?.results}
                  isRunning={isRunning}
                />
              ) : (
                <SubmissionResults
                  result={runResult}
                  submissions={submissions}
                  activeTab={bottomTab === 'result' ? 'result' : 'history'}
                  onShowTab={(tab) => setBottomTab(tab === 'result' ? 'result' : 'history')}
                />
              )}
            </div>

            {/* Run/Submit Toolbar */}
            <CodeToolbar
              onRun={handleRun}
              onSubmit={handleSubmit}
              onReset={handleReset}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
            />
          </>
        ) : (
          /* Free-coding mode: no test cases available for this question */
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-1 px-2 py-1 border-b bg-muted/20 shrink-0">
              <span className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <Code2 className="h-3 w-3" />
                Free Coding
              </span>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <p className="text-xs text-muted-foreground text-center px-4">
                Write your code above and share it in the chat.<br />
                This question uses AI-based evaluation — no automated test cases.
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
