import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, Clock, ChevronDown, ChevronRight } from 'lucide-react';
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
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm p-4">
        No test cases available
      </div>
    );
  }

  const activeTestCase = testCases[activeTab];
  const activeResult = results?.find((r) => !r.isHidden && r.order === activeTestCase?.order);

  return (
    <div className="flex flex-col h-full">
      {/* Tab Bar */}
      <div className="flex items-center gap-1 px-2 py-1 border-b bg-muted/20 overflow-x-auto shrink-0">
        {testCases.map((tc, i) => {
          const result = results?.find((r) => !r.isHidden && r.order === tc.order);
          return (
            <button
              key={tc.id}
              onClick={() => setActiveTab(i)}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap',
                activeTab === i
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
              )}
            >
              {result ? (
                result.passed ? (
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                ) : (
                  <XCircle className="h-3 w-3 text-red-500" />
                )
              ) : isRunning ? (
                <Clock className="h-3 w-3 text-yellow-500 animate-pulse" />
              ) : null}
              Case {i + 1}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {activeTestCase && (
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Input */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Input</label>
            <pre className="bg-muted/50 rounded-md p-2 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
              {activeTestCase.input}
            </pre>
          </div>

          {/* Expected Output */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              Expected Output
            </label>
            <pre className="bg-muted/50 rounded-md p-2 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
              {activeTestCase.expectedOutput}
            </pre>
          </div>

          {/* Actual Output (after run) */}
          {activeResult && (
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                Your Output
                {activeResult.passed ? (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] px-1.5">
                    Passed
                  </Badge>
                ) : (
                  <Badge className="bg-red-500/10 text-red-600 border-red-500/20 text-[10px] px-1.5">
                    Failed
                  </Badge>
                )}
              </label>
              <pre
                className={cn(
                  'rounded-md p-2 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all',
                  activeResult.passed
                    ? 'bg-emerald-500/5 border border-emerald-500/20'
                    : 'bg-red-500/5 border border-red-500/20',
                )}
              >
                {activeResult.error || activeResult.actualOutput || '(no output)'}
              </pre>
              <span className="text-[10px] text-muted-foreground mt-1 block">
                Runtime: {activeResult.runtime}ms
              </span>
            </div>
          )}

          {/* Explanation */}
          {activeTestCase.explanation && (
            <div>
              <button
                onClick={() =>
                  setExpandedExplanation(expandedExplanation === activeTab ? null : activeTab)
                }
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                {expandedExplanation === activeTab ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
                Explanation
              </button>
              {expandedExplanation === activeTab && (
                <p className="text-xs text-muted-foreground mt-1 pl-4">
                  {activeTestCase.explanation}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
