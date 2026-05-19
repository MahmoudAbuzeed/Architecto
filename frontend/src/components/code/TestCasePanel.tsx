import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  TestTube2,
} from 'lucide-react';
import type { TestCaseResult, VisibleTestCase } from '@/services/code.service';

interface TestCasePanelProps {
  testCases: VisibleTestCase[];
  results?: TestCaseResult[];
  isRunning?: boolean;
}

export function TestCasePanel({ testCases, results, isRunning }: TestCasePanelProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [expandedExplanation, setExpandedExplanation] = useState<number | null>(null);

  if (testCases.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-8 text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
          <TestTube2 className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-xs font-medium text-foreground">No test cases available</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          This question doesn't provide visible test cases.
        </p>
      </div>
    );
  }

  const activeTestCase = testCases[activeTab];
  const activeResult = results?.find(
    (r) => !r.isHidden && r.order === activeTestCase?.order,
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Case selector — pill row */}
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border/40 bg-background/40 px-2 py-1.5">
        {testCases.map((tc, i) => {
          const result = results?.find((r) => !r.isHidden && r.order === tc.order);
          const isActive = activeTab === i;
          return (
            <button
              key={tc.id}
              onClick={() => setActiveTab(i)}
              className={cn(
                'group flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-all',
                isActive
                  ? 'border-border bg-card text-foreground shadow-sm'
                  : 'border-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground',
              )}
            >
              {result ? (
                result.passed ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <XCircle className="h-3 w-3 text-red-500" />
                )
              ) : isRunning ? (
                <Clock className="h-3 w-3 animate-pulse text-amber-500" />
              ) : (
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-colors',
                    isActive ? 'bg-foreground/60' : 'bg-muted-foreground/40',
                  )}
                />
              )}
              Case {i + 1}
            </button>
          );
        })}
      </div>

      {/* Detail */}
      {activeTestCase && (
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-3">
            <CaseField label="Input" value={activeTestCase.input} />
            <CaseField label="Expected Output" value={activeTestCase.expectedOutput} />

            {activeResult && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Your Output
                  </span>
                  {activeResult.passed ? (
                    <Badge className="h-4 border-emerald-500/30 bg-emerald-500/10 px-1.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-500">
                      Passed
                    </Badge>
                  ) : (
                    <Badge className="h-4 border-red-500/30 bg-red-500/10 px-1.5 text-[9px] font-semibold uppercase tracking-wide text-red-500">
                      Failed
                    </Badge>
                  )}
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground/70 tabular-nums">
                    {activeResult.runtime}ms
                  </span>
                </div>
                <pre
                  className={cn(
                    'overflow-x-auto whitespace-pre-wrap break-all rounded-md border p-2.5 font-mono text-[11.5px] leading-relaxed',
                    activeResult.passed
                      ? 'border-emerald-500/20 bg-emerald-500/[0.04] text-foreground'
                      : 'border-red-500/20 bg-red-500/[0.04] text-foreground',
                  )}
                >
                  {activeResult.error || activeResult.actualOutput || '(no output)'}
                </pre>
              </div>
            )}

            {activeTestCase.explanation && (
              <div className="border-t border-border/40 pt-2.5">
                <button
                  onClick={() =>
                    setExpandedExplanation(expandedExplanation === activeTab ? null : activeTab)
                  }
                  className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {expandedExplanation === activeTab ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                  Explanation
                </button>
                {expandedExplanation === activeTab && (
                  <p className="mt-1.5 pl-4 text-[11.5px] leading-relaxed text-muted-foreground">
                    {activeTestCase.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CaseField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-md border border-border/50 bg-muted/40 p-2.5 font-mono text-[11.5px] leading-relaxed text-foreground">
        {value}
      </pre>
    </div>
  );
}
