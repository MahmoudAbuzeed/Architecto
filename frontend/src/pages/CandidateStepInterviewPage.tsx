import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Loader2, AlertTriangle, CheckCircle, ShieldAlert, Clock,
  ChevronRight, ChevronLeft, Send, Check,
} from 'lucide-react';
import { screeningService } from '@/services/screening.service';
import { useInterviewIntegrity } from '@/hooks/useInterviewIntegrity';
import { QuizStep } from '@/components/screening/candidate/QuizStep';
import { CodingStep } from '@/components/screening/candidate/CodingStep';
import { RefactoringStep } from '@/components/screening/candidate/RefactoringStep';
import { SystemDesignStep } from '@/components/screening/candidate/SystemDesignStep';
import { DocumentReviewStep } from '@/components/screening/candidate/DocumentReviewStep';
import { CustomStep } from '@/components/screening/candidate/CustomStep';
import { ChatStep } from '@/components/screening/candidate/ChatStep';
import type { StepHandle } from '@/components/screening/candidate/step-handle';
import type {
  QuizContent, CodingContent, RefactoringContent, SystemDesignContent,
  DocumentReviewContent, CustomContent, ChatContent,
} from '@/components/screening/editors/types';
import { cn } from '@/lib/utils';

interface InterviewStep {
  id: string;
  order: number;
  name: string;
  type: 'QUIZ' | 'CHAT' | 'CODING' | 'REFACTORING' | 'SYSTEM_DESIGN' | 'DOCUMENT_REVIEW' | 'CUSTOM';
  durationMinutes: number;
  aiRefinedRequirements?: string | null;
  generatedContent?: unknown;
}

interface InterviewPayload {
  candidateName: string;
  role: string;
  industry: string;
  title: string;
  jobDescription?: string | null;
  steps?: InterviewStep[];
  status: string;
  startedAt?: string | null;
  totalDurationMinutes?: number;
  companyName?: string | null;
  companyLogoUrl?: string | null;
}

type State = 'loading' | 'welcome' | 'in-progress' | 'submitting' | 'completed' | 'already-done' | 'error';

// ─── Countdown ────────────────────────────────────────────────────

function useCountdown(startedAt: string | null | undefined, totalMinutes: number | undefined) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!startedAt || !totalMinutes) return;
    const deadline = new Date(startedAt).getTime() + totalMinutes * 60_000;
    const tick = () => setSecondsLeft(Math.max(0, Math.floor((deadline - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt, totalMinutes]);
  if (!startedAt || !totalMinutes) return null;
  return secondsLeft;
}

function formatHMS(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// ─── Component ────────────────────────────────────────────────────

export function CandidateStepInterviewPage() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<State>('loading');
  const [data, setData] = useState<InterviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitProgress, setSubmitProgress] = useState<{ current: number; total: number } | null>(null);

  // Track which steps have been visited so we mount them once and keep state.
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));

  const stepHandles = useRef<Record<string, StepHandle | null>>({});

  const { flags, warnings } = useInterviewIntegrity();
  const secondsLeft = useCountdown(data?.startedAt, data?.totalDurationMinutes);

  useEffect(() => {
    if (!token) return;
    screeningService.getInterview(token)
      .then((d: InterviewPayload) => {
        setData(d);
        if (!d.steps || d.steps.length === 0) {
          setError('This interview has no steps configured. Please contact the recruiter.');
          setState('error');
          return;
        }
        if (d.status === 'COMPLETED' || d.status === 'SCORED' || d.status === 'PASSED' || d.status === 'REJECTED') {
          setState('already-done');
        } else if (d.status === 'IN_PROGRESS' || d.status === 'CHAT_IN_PROGRESS') {
          setState('in-progress');
        } else {
          setState('welcome');
        }
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load interview');
        setState('error');
      });
  }, [token]);

  const start = useCallback(async () => {
    if (!token) return;
    try {
      const result = await screeningService.startInterview(token);
      if (result?.startedAt) {
        setData((prev) => prev ? { ...prev, startedAt: result.startedAt } : prev);
      } else {
        setData((prev) => prev ? { ...prev, startedAt: new Date().toISOString() } : prev);
      }
      setState('in-progress');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start');
      setState('error');
    }
  }, [token]);

  const goToStep = useCallback((idx: number) => {
    if (!data?.steps) return;
    if (idx < 0 || idx >= data.steps.length) return;
    setStepIndex(idx);
    setVisited((prev) => {
      if (prev.has(idx)) return prev;
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
  }, [data?.steps]);

  const runStepCode = useCallback(async (stepId: string, code: string, language: string) => {
    if (!token) throw new Error('No token');
    return screeningService.runStepCode(token, stepId, code, language);
  }, [token]);

  const submitAll = useCallback(async () => {
    if (!token || !data?.steps) return;
    const steps = data.steps;
    setState('submitting');
    setSubmitProgress({ current: 0, total: steps.length });
    setError(null);

    try {
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        setSubmitProgress({ current: i, total: steps.length });
        const handle = stepHandles.current[step.id];
        // If the candidate never visited this step, send an empty submission so the
        // backend still records its existence in stepResults.
        const submission = handle ? await handle.getSubmission() : {};
        const payload = { ...(submission as object), integrity: flags.current };
        await screeningService.submitStep(token, step.id, payload);
      }
      setSubmitProgress({ current: steps.length, total: steps.length });
      setState('completed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit interview');
      setState('in-progress');
      setSubmitProgress(null);
    }
  }, [token, data?.steps, flags]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Loading interview</span>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <ScreenWrap>
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-4" strokeWidth={1.4} />
        <h1 className="text-xl font-bold mb-1.5 tracking-tight">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">{error ?? 'Unknown error'}</p>
      </ScreenWrap>
    );
  }

  if (state === 'already-done') {
    return (
      <ScreenWrap>
        <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto mb-4" strokeWidth={1.4} />
        <h1 className="text-xl font-bold mb-1.5 tracking-tight">Already submitted</h1>
        <p className="text-sm text-muted-foreground">
          You've already completed this interview. The hiring team will be in touch.
        </p>
      </ScreenWrap>
    );
  }

  if (state === 'completed') {
    return (
      <ScreenWrap>
        <div className="mx-auto mb-5 size-14 rounded-full bg-emerald-500/10 grid place-items-center">
          <CheckCircle className="h-7 w-7 text-emerald-600" strokeWidth={1.6} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight mb-2">Thank you.</h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
          Your interview has been recorded. The hiring team will review your responses and reach out
          with next steps.
        </p>
      </ScreenWrap>
    );
  }

  if (state === 'welcome' && data) {
    return <WelcomeScreen data={data} onStart={start} />;
  }

  if ((state === 'in-progress' || state === 'submitting') && data?.steps) {
    const steps = data.steps;
    const step = steps[stepIndex];
    if (!step) return null;
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === steps.length - 1;
    const submitting = state === 'submitting';

    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <ShellHeader
          data={data}
          stepIndex={stepIndex}
          steps={steps}
          warnings={warnings}
          secondsLeft={secondsLeft}
          onJump={(idx) => !submitting && goToStep(idx)}
          stepHandles={stepHandles}
        />

        {/* Step container — all visited steps are mounted, only active is visible */}
        <main className="flex-1">
          {steps.map((s, idx) => {
            const isVisible = idx === stepIndex;
            if (!visited.has(idx)) return null;
            return (
              <div
                key={s.id}
                style={{ display: isVisible ? 'block' : 'none' }}
                aria-hidden={!isVisible}
              >
                <StepFrame step={s}>
                  <StepRouter
                    step={s}
                    token={token!}
                    onRun={(code, lang) => runStepCode(s.id, code, lang)}
                    setHandle={(h) => { stepHandles.current[s.id] = h; }}
                  />
                </StepFrame>
              </div>
            );
          })}
        </main>

        {/* Sticky bottom nav */}
        <FooterNav
          stepIndex={stepIndex}
          total={steps.length}
          isFirst={isFirst}
          isLast={isLast}
          submitting={submitting}
          progress={submitProgress}
          error={error}
          onPrev={() => goToStep(stepIndex - 1)}
          onNext={() => goToStep(stepIndex + 1)}
          onSubmitAll={submitAll}
        />
      </div>
    );
  }

  return null;
}

// ─── Step shell (wraps non-SystemDesign content in a card) ───────

function StepFrame({ step, children }: { step: InterviewStep; children: React.ReactNode }) {
  const isFullBleed = step.type === 'SYSTEM_DESIGN';
  return (
    <div className={cn('mx-auto px-4 lg:px-6 py-5', isFullBleed ? 'max-w-[1400px]' : 'max-w-6xl')}>
      <div className="mb-4 flex items-baseline gap-3 flex-wrap">
        <h1 className="text-lg font-semibold tracking-tight">{step.name}</h1>
        <Badge variant="outline" className="capitalize">{step.type.toLowerCase().replace(/_/g, ' ')}</Badge>
        <span className="text-xs text-muted-foreground tabular-nums ml-auto">
          Budget {step.durationMinutes}m
        </span>
      </div>
      {step.aiRefinedRequirements && (
        <p className="text-sm text-muted-foreground italic mb-4 leading-relaxed">{step.aiRefinedRequirements}</p>
      )}
      {isFullBleed ? children : (
        <Card>
          <CardContent className="p-5 lg:p-6">{children}</CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Shell Header ─────────────────────────────────────────────────

function ShellHeader({
  data, stepIndex, steps, warnings, secondsLeft, onJump, stepHandles,
}: {
  data: InterviewPayload;
  stepIndex: number;
  steps: InterviewStep[];
  warnings: number;
  secondsLeft: number | null;
  onJump: (idx: number) => void;
  stepHandles: React.MutableRefObject<Record<string, StepHandle | null>>;
}) {
  const totalSteps = steps.length;
  const isLow = secondsLeft != null && secondsLeft <= 300;
  const isCritical = secondsLeft != null && secondsLeft <= 60;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="px-4 lg:px-6 h-14 flex items-center gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          {data.companyLogoUrl ? (
            <img src={data.companyLogoUrl} alt={data.companyName ?? ''} className="h-7 max-w-[120px] object-contain" />
          ) : (
            <div className="size-7 rounded-md bg-primary text-primary-foreground font-bold grid place-items-center text-sm">A</div>
          )}
          <div className="hidden md:flex flex-col leading-tight min-w-0">
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
              {data.companyName ?? 'Architecto'}
            </span>
            <span className="text-[13px] font-semibold tracking-tight truncate max-w-[260px]">
              {data.title}
            </span>
          </div>
        </div>

        {/* Step pills — clickable for free navigation */}
        <nav className="hidden lg:flex items-center gap-1 ml-3 flex-1 overflow-x-auto">
          {steps.map((s, i) => {
            const active = i === stepIndex;
            const handle = stepHandles.current[s.id];
            const answered = handle?.hasContent() ?? false;
            return (
              <button
                key={s.id}
                onClick={() => onJump(i)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-medium transition-colors shrink-0',
                  active
                    ? 'bg-foreground text-background'
                    : answered
                      ? 'text-emerald-700 dark:text-emerald-500 hover:bg-emerald-500/10'
                      : 'text-muted-foreground hover:bg-muted',
                )}
              >
                <span className={cn(
                  'size-1.5 rounded-full',
                  active ? 'bg-background' : answered ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-muted-foreground/40',
                )} />
                <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="hidden xl:inline normal-case tracking-normal">{shortenStepName(s.name)}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: timer + integrity */}
        <div className="ml-auto flex items-center gap-3 shrink-0">
          {warnings > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[11px] font-medium">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="tabular-nums">{warnings}</span>
              <span className="hidden sm:inline">flag{warnings === 1 ? '' : 's'}</span>
            </div>
          )}

          <div className="hidden md:flex flex-col items-end leading-none mr-1">
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
              step {stepIndex + 1} of {totalSteps}
            </span>
          </div>

          {secondsLeft != null && (
            <div
              className={cn(
                'flex items-center gap-2 rounded-full px-3 py-1.5 border text-sm font-medium tabular-nums',
                isCritical
                  ? 'border-destructive/40 bg-destructive/10 text-destructive'
                  : isLow
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    : 'border-border bg-muted/40 text-foreground',
              )}
            >
              <Clock className={cn('h-3.5 w-3.5', isCritical && 'animate-pulse')} strokeWidth={1.6} />
              <span>{formatHMS(secondsLeft)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile step indicator */}
      <div className="lg:hidden border-t px-4 py-2 flex items-center gap-3 overflow-x-auto">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider shrink-0 tabular-nums">
          {String(stepIndex + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
        </span>
        <span className="text-[13px] font-medium truncate">
          {steps[stepIndex].name}
        </span>
      </div>
    </header>
  );
}

function shortenStepName(name: string): string {
  if (name.length <= 14) return name;
  return name.slice(0, 12) + '…';
}

// ─── Footer Nav ──────────────────────────────────────────────────

function FooterNav({
  stepIndex, total, isFirst, isLast, submitting, progress, error,
  onPrev, onNext, onSubmitAll,
}: {
  stepIndex: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
  submitting: boolean;
  progress: { current: number; total: number } | null;
  error: string | null;
  onPrev: () => void;
  onNext: () => void;
  onSubmitAll: () => void;
}) {
  return (
    <footer className="sticky bottom-0 z-30 border-t bg-background/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 lg:px-6 py-3 flex items-center gap-3 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={onPrev}
          disabled={isFirst || submitting}
          className="gap-1.5"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex-1 flex flex-col items-center justify-center text-xs text-muted-foreground gap-0.5 min-w-0">
          <span className="tabular-nums">
            {submitting && progress
              ? `Submitting step ${progress.current + 1} of ${progress.total}…`
              : `Step ${stepIndex + 1} of ${total}`}
          </span>
          {error && !submitting && (
            <span className="text-destructive truncate max-w-full">{error}</span>
          )}
        </div>

        {isLast ? (
          <Button
            size="sm"
            onClick={onSubmitAll}
            disabled={submitting}
            className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting all answers…</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit interview</span>
              </>
            )}
          </Button>
        ) : (
          <Button size="sm" onClick={onNext} disabled={submitting} className="gap-1.5">
            Next step
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </footer>
  );
}

// ─── Welcome Screen ──────────────────────────────────────────────

function WelcomeScreen({ data, onStart }: { data: InterviewPayload; onStart: () => void }) {
  const totalDuration =
    data.totalDurationMinutes ?? data.steps?.reduce((sum, s) => sum + s.durationMinutes, 0) ?? 0;
  const stepCount = data.steps?.length ?? 0;
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-6 py-12 lg:py-16">
        {/* Top brand strip */}
        <div className="flex items-center gap-3 mb-10">
          {data.companyLogoUrl ? (
            <img src={data.companyLogoUrl} alt={data.companyName ?? ''} className="h-9 max-w-[140px] object-contain" />
          ) : (
            <div className="size-9 rounded-md bg-primary text-primary-foreground font-bold grid place-items-center text-lg">A</div>
          )}
          <div className="flex-1 h-px bg-border" />
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Interview</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          {data.companyName && (
            <span className="block text-[11px] text-primary uppercase tracking-wider font-medium mb-3">
              {data.companyName} invites you
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl leading-[1.1] tracking-tight font-bold mb-5">
            Hello, {data.candidateName.split(' ')[0]}.
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-xl">
            You've been invited to interview for{' '}
            <strong className="text-foreground font-semibold">{data.role}</strong> · {data.industry}.
            This is a <strong className="text-foreground font-semibold">{stepCount}-step</strong> interview,
            roughly <strong className="text-foreground font-semibold">{totalDuration} minutes</strong>.
            You can move freely between steps and submit everything at the end.
          </p>
        </div>

        {/* Steps preview */}
        <div className="border-t pt-5 mb-8">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Itinerary</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider tabular-nums">
              {stepCount} step{stepCount === 1 ? '' : 's'} · {totalDuration}m
            </span>
          </div>
          <ol className="space-y-0">
            {data.steps?.map((s, i) => (
              <li key={s.id} className="flex items-center gap-4 py-3 border-b last:border-b-0">
                <span className="text-[11px] tabular-nums text-primary tracking-[0.15em] w-6 font-medium">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-base font-semibold tracking-tight flex-1">{s.name}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider hidden sm:inline">
                  {s.type.toLowerCase().replace(/_/g, ' ')}
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground w-12 text-right">
                  {s.durationMinutes}m
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Honor box */}
        <div className="border border-amber-500/40 bg-amber-500/5 rounded-md p-5 mb-7">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-base font-semibold tracking-tight mb-2">A note on integrity</h3>
              <p className="text-sm leading-relaxed mb-3 text-muted-foreground">
                Using AI assistants, copy-paste, or external help during this interview is detected and
                results in disqualification. We track tab activity, paste events, typing cadence, and
                burst injections. Your camera and audio are not recorded.
              </p>
              <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer select-none">
                <span className="relative">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="block size-4 border-2 border-current rounded bg-background peer-checked:bg-foreground peer-checked:border-foreground transition-colors" />
                  {agreed && (
                    <Check className="absolute inset-0 m-auto h-3 w-3 text-background pointer-events-none" strokeWidth={3} />
                  )}
                </span>
                <span className="font-medium">I confirm all answers will be my own original work.</span>
              </label>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-4 flex-wrap">
          <Button onClick={onStart} disabled={!agreed} size="lg" className="gap-2">
            <span>Begin interview</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            timer starts on click
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Step Router ─────────────────────────────────────────────────

function StepRouter({
  step, token, onRun, setHandle,
}: {
  step: InterviewStep;
  token: string;
  onRun: (code: string, language: string) => Promise<{
    results: Array<{ order: number; input: string; expectedOutput: string; actualOutput: string; passed: boolean; isHidden: boolean; runtime: number; error?: string }>;
    passed: number; total: number; runtime: number;
  }>;
  setHandle: (h: StepHandle | null) => void;
}) {
  const content = (step.generatedContent ?? {}) as Record<string, unknown>;
  const handleRefCb = useMemo(() => (h: StepHandle | null) => setHandle(h), [setHandle]);

  switch (step.type) {
    case 'QUIZ':
      return <QuizStep ref={handleRefCb} content={content as QuizContent} />;
    case 'CODING':
      return <CodingStep ref={handleRefCb} content={content as CodingContent} onRun={onRun} />;
    case 'REFACTORING':
      return <RefactoringStep ref={handleRefCb} content={content as RefactoringContent} onRun={onRun} />;
    case 'DOCUMENT_REVIEW':
      return <DocumentReviewStep ref={handleRefCb} content={content as DocumentReviewContent} />;
    case 'CHAT':
      return <ChatStep ref={handleRefCb} content={content as ChatContent} token={token} />;
    case 'SYSTEM_DESIGN':
      return <SystemDesignStep ref={handleRefCb} content={content as SystemDesignContent} />;
    case 'CUSTOM':
    default:
      return <CustomStep ref={handleRefCb} content={content as CustomContent} />;
  }
}

// ─── Centered card (error / completed / already done) ───────────

function ScreenWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
      <Card className="max-w-md w-full">
        <CardContent className="p-10 text-center">{children}</CardContent>
      </Card>
    </div>
  );
}
