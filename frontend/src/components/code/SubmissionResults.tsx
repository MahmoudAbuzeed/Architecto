import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Timer,
  Zap,
  Trophy,
  EyeOff,
  PlayCircle,
} from 'lucide-react';
import type { RunResult, SubmissionSummary } from '@/services/code.service';

interface SubmissionResultsProps {
  result: RunResult | null;
  submissions: SubmissionSummary[];
  onShowTab?: (tab: 'result' | 'history') => void;
  activeTab?: 'result' | 'history';
  /** The execution backend was unreachable (503) — show a calm outage banner
   * instead of an empty state or fake test-case failures. */
  unavailable?: boolean;
}

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    icon: React.ElementType;
    bg: string;
    ring: string;
    accent: string;
  }
> = {
  ACCEPTED: {
    label: 'Accepted',
    color: 'text-emerald-500',
    icon: Trophy,
    bg: 'bg-emerald-500/[0.08]',
    ring: 'ring-emerald-500/20',
    accent: '#10b981',
  },
  WRONG_ANSWER: {
    label: 'Wrong Answer',
    color: 'text-red-500',
    icon: XCircle,
    bg: 'bg-red-500/[0.08]',
    ring: 'ring-red-500/20',
    accent: '#ef4444',
  },
  RUNTIME_ERROR: {
    label: 'Runtime Error',
    color: 'text-red-500',
    icon: AlertTriangle,
    bg: 'bg-red-500/[0.08]',
    ring: 'ring-red-500/20',
    accent: '#ef4444',
  },
  TIME_LIMIT_EXCEEDED: {
    label: 'Time Limit Exceeded',
    color: 'text-amber-500',
    icon: Clock,
    bg: 'bg-amber-500/[0.08]',
    ring: 'ring-amber-500/20',
    accent: '#f59e0b',
  },
  COMPILATION_ERROR: {
    label: 'Compilation Error',
    color: 'text-orange-500',
    icon: AlertTriangle,
    bg: 'bg-orange-500/[0.08]',
    ring: 'ring-orange-500/20',
    accent: '#f97316',
  },
  PENDING: {
    label: 'Pending',
    color: 'text-muted-foreground',
    icon: Timer,
    bg: 'bg-muted/40',
    ring: 'ring-border/40',
    accent: 'var(--muted-foreground)',
  },
  RUNNING: {
    label: 'Running',
    color: 'text-blue-500',
    icon: Zap,
    bg: 'bg-blue-500/[0.08]',
    ring: 'ring-blue-500/20',
    accent: '#3b82f6',
  },
};

export function SubmissionResults({
  result,
  submissions,
  activeTab = 'result',
  unavailable = false,
}: SubmissionResultsProps) {
  if (activeTab === 'result') {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-y-auto px-3 py-3">
        {unavailable ? (
          <UnavailableResult />
        ) : !result ? (
          <EmptyResult />
        ) : (
          <div className="space-y-3">
            <StatusBanner
              status={result.status}
              passed={result.testCasesPassed}
              total={result.totalTestCases}
              runtime={result.runtime}
            />

            <div className="space-y-1.5">
              {result.results.map((r, i) => {
                if (r.isHidden) {
                  return (
                    <div
                      key={r.testCaseId || i}
                      className="flex items-center gap-2 rounded-md border border-border/40 bg-muted/30 px-2.5 py-1.5 text-xs"
                    >
                      {r.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                      )}
                      <EyeOff className="h-3 w-3 text-muted-foreground/70" />
                      <span className="text-muted-foreground">
                        Hidden Case {r.order + 1}
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-muted-foreground/60 tabular-nums">
                        {r.runtime}ms
                      </span>
                    </div>
                  );
                }
                return (
                  <div
                    key={r.testCaseId || i}
                    className={cn(
                      'rounded-md border p-2.5 text-xs transition-colors',
                      r.passed
                        ? 'border-emerald-500/20 bg-emerald-500/[0.03]'
                        : 'border-red-500/20 bg-red-500/[0.03]',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {r.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                      )}
                      <span className="font-semibold text-foreground">
                        Test Case {r.order + 1}
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-muted-foreground tabular-nums">
                        {r.runtime}ms
                      </span>
                    </div>
                    {!r.passed && (
                      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                        <div className="space-y-1">
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            Expected
                          </span>
                          <pre className="overflow-x-auto rounded border border-border/50 bg-muted/40 p-1.5 font-mono text-[11px] leading-relaxed">
                            {r.expectedOutput}
                          </pre>
                        </div>
                        <div className="space-y-1">
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-red-500/80">
                            Got
                          </span>
                          <pre className="overflow-x-auto rounded border border-red-500/20 bg-red-500/[0.05] p-1.5 font-mono text-[11px] leading-relaxed">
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
    );
  }

  // History
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto px-3 py-3">
      {submissions.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <Timer className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-xs font-medium text-foreground">No submissions yet</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Hit Submit to record an attempt.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {submissions.map((s) => {
            const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.PENDING;
            const Icon = cfg.icon;
            const pct = s.totalTestCases > 0
              ? Math.round((s.testCasesPassed / s.totalTestCases) * 100)
              : 0;
            return (
              <div
                key={s.id}
                className="group flex items-center gap-2.5 rounded-md border border-border/40 bg-card/40 px-2.5 py-2 text-xs transition-all hover:border-border hover:bg-card/80"
              >
                <div
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
                    cfg.bg,
                  )}
                >
                  <Icon className={cn('h-3.5 w-3.5', cfg.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('font-semibold', cfg.color)}>{cfg.label}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                      {s.testCasesPassed}/{s.totalTestCases}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground/60 tabular-nums">
                      ({pct}%)
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground/70">
                    <span>{new Date(s.createdAt).toLocaleTimeString()}</span>
                    {s.runtime !== null && (
                      <>
                        <span>·</span>
                        <span className="font-mono tabular-nums">{s.runtime}ms</span>
                      </>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className="h-5 border-border/50 text-[9.5px] font-medium uppercase tracking-wide">
                  {s.language}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function UnavailableResult() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
        <AlertTriangle className="h-4 w-4" />
      </div>
      <p className="text-xs font-medium text-foreground">
        Code execution is temporarily unavailable
      </p>
      <p className="mt-1 max-w-[280px] text-[11px] leading-relaxed text-muted-foreground">
        We couldn't reach the execution service, so your code wasn't run. Your
        attempt wasn't counted and{' '}
        <span className="font-medium text-foreground">no credits were charged</span>
        . Please try again in a moment.
      </p>
    </div>
  );
}

function EmptyResult() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="relative mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <PlayCircle className="h-4 w-4" />
        </div>
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/10 opacity-50" />
      </div>
      <p className="text-xs font-medium text-foreground">No results yet</p>
      <p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-muted-foreground">
        Press <span className="font-semibold text-foreground">Run</span> to test against
        sample cases, or <span className="font-semibold text-foreground">Submit</span> to
        evaluate against the full suite.
      </p>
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
  const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
  const isAccepted = status === 'ACCEPTED';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border p-3',
        cfg.bg,
        isAccepted ? 'border-emerald-500/30' : 'border-border/50',
      )}
    >
      {/* Accent edge */}
      <div
        className="absolute inset-y-0 left-0 w-0.5"
        style={{ background: cfg.accent }}
      />
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
            isAccepted ? 'bg-emerald-500/15' : 'bg-background/60',
          )}
        >
          <Icon className={cn('h-4.5 w-4.5', cfg.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className={cn('text-sm font-semibold', cfg.color)}>{cfg.label}</div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="font-mono tabular-nums">
              {passed}/{total} cases
            </span>
            {runtime !== null && (
              <>
                <span>·</span>
                <span className="font-mono tabular-nums">{runtime}ms</span>
              </>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-xl font-bold tabular-nums leading-none">
            {pct}
            <span className="text-xs font-normal text-muted-foreground">%</span>
          </div>
          <div className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
            Passed
          </div>
        </div>
      </div>

      {/* Pass-rate bar */}
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-background/50">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: cfg.accent,
          }}
        />
      </div>
    </div>
  );
}
