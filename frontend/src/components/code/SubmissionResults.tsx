import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Timer,
  Zap,
} from 'lucide-react';
import type { RunResult, SubmissionSummary } from '@/services/code.service';

interface SubmissionResultsProps {
  result: RunResult | null;
  submissions: SubmissionSummary[];
  onShowTab?: (tab: 'result' | 'history') => void;
  activeTab?: 'result' | 'history';
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ElementType; bg: string }
> = {
  ACCEPTED: { label: 'Accepted', color: 'text-emerald-600', icon: CheckCircle, bg: 'bg-emerald-500/10' },
  WRONG_ANSWER: { label: 'Wrong Answer', color: 'text-red-600', icon: XCircle, bg: 'bg-red-500/10' },
  RUNTIME_ERROR: { label: 'Runtime Error', color: 'text-red-600', icon: AlertTriangle, bg: 'bg-red-500/10' },
  TIME_LIMIT_EXCEEDED: { label: 'Time Limit Exceeded', color: 'text-yellow-600', icon: Clock, bg: 'bg-yellow-500/10' },
  COMPILATION_ERROR: { label: 'Compilation Error', color: 'text-orange-600', icon: AlertTriangle, bg: 'bg-orange-500/10' },
  PENDING: { label: 'Pending', color: 'text-muted-foreground', icon: Timer, bg: 'bg-muted/50' },
  RUNNING: { label: 'Running', color: 'text-blue-600', icon: Zap, bg: 'bg-blue-500/10' },
};

export function SubmissionResults({
  result,
  submissions,
  onShowTab,
  activeTab = 'result',
}: SubmissionResultsProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center gap-1 px-2 py-1 border-b bg-muted/20 shrink-0">
        <button
          onClick={() => onShowTab?.('result')}
          className={cn(
            'px-2.5 py-1 rounded text-xs font-medium transition-colors',
            activeTab === 'result'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Result
        </button>
        <button
          onClick={() => onShowTab?.('history')}
          className={cn(
            'px-2.5 py-1 rounded text-xs font-medium transition-colors',
            activeTab === 'history'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          History ({submissions.length})
        </button>
      </div>

      {activeTab === 'result' ? (
        <div className="flex-1 overflow-y-auto p-3">
          {!result ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              Run or Submit your code to see results
            </div>
          ) : (
            <div className="space-y-3">
              {/* Status Header */}
              <StatusBanner status={result.status} passed={result.testCasesPassed} total={result.totalTestCases} runtime={result.runtime} />

              {/* Per-test-case results */}
              <div className="space-y-2">
                {result.results.map((r, i) => {
                  if (r.isHidden) {
                    return (
                      <div
                        key={r.testCaseId || i}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-muted/30 text-xs"
                      >
                        {r.passed ? (
                          <CheckCircle className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <XCircle className="h-3 w-3 text-red-500" />
                        )}
                        <span className="text-muted-foreground">
                          Hidden Test Case {r.order + 1}
                        </span>
                        <span className="ml-auto text-muted-foreground/60">{r.runtime}ms</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={r.testCaseId || i}
                      className={cn(
                        'rounded-md border p-2 text-xs space-y-1',
                        r.passed ? 'border-emerald-500/20' : 'border-red-500/20',
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {r.passed ? (
                          <CheckCircle className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <XCircle className="h-3 w-3 text-red-500" />
                        )}
                        <span className="font-medium">Test Case {r.order + 1}</span>
                        <span className="ml-auto text-muted-foreground">{r.runtime}ms</span>
                      </div>
                      {!r.passed && (
                        <div className="grid grid-cols-2 gap-2 mt-1.5">
                          <div>
                            <span className="text-muted-foreground block mb-0.5">Expected</span>
                            <pre className="bg-muted/50 rounded p-1 font-mono text-[11px] overflow-x-auto">
                              {r.expectedOutput}
                            </pre>
                          </div>
                          <div>
                            <span className="text-muted-foreground block mb-0.5">Got</span>
                            <pre className="bg-red-500/5 rounded p-1 font-mono text-[11px] overflow-x-auto">
                              {r.error || r.actualOutput || '(no output)'}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3">
          {submissions.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              No submissions yet
            </div>
          ) : (
            <div className="space-y-1.5">
              {submissions.map((s) => {
                const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.PENDING;
                const Icon = cfg.icon;
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-muted/30 text-xs"
                  >
                    <Icon className={cn('h-3 w-3', cfg.color)} />
                    <span className={cn('font-medium', cfg.color)}>{cfg.label}</span>
                    <span className="text-muted-foreground">
                      {s.testCasesPassed}/{s.totalTestCases}
                    </span>
                    <Badge variant="outline" className="text-[10px] ml-auto">
                      {s.language}
                    </Badge>
                    {s.runtime !== null && (
                      <span className="text-muted-foreground/60">{s.runtime}ms</span>
                    )}
                    <span className="text-muted-foreground/40">
                      {new Date(s.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBanner({
  status,
  passed,
  total,
  runtime,
}: {
  status: string;
  passed: number;
  total: number;
  runtime: number | null;
}) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const Icon = cfg.icon;

  return (
    <div className={cn('rounded-lg p-3 flex items-center gap-3', cfg.bg)}>
      <Icon className={cn('h-6 w-6', cfg.color)} />
      <div>
        <div className={cn('font-semibold text-sm', cfg.color)}>{cfg.label}</div>
        <div className="text-xs text-muted-foreground">
          {passed}/{total} test cases passed
          {runtime !== null && ` • ${runtime}ms total`}
        </div>
      </div>
      <div className="ml-auto text-right">
        <div className="text-lg font-bold">
          {total > 0 ? Math.round((passed / total) * 100) : 0}%
        </div>
      </div>
    </div>
  );
}
