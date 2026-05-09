import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertTriangle, CheckCircle, ShieldAlert, Clock, ChevronRight } from 'lucide-react';
import { screeningService } from '@/services/screening.service';
import { useInterviewIntegrity } from '@/hooks/useInterviewIntegrity';
import { QuizStep } from '@/components/screening/candidate/QuizStep';
import { CodingStep } from '@/components/screening/candidate/CodingStep';
import { RefactoringStep } from '@/components/screening/candidate/RefactoringStep';
import { SystemDesignStep } from '@/components/screening/candidate/SystemDesignStep';
import { DocumentReviewStep } from '@/components/screening/candidate/DocumentReviewStep';
import { CustomStep } from '@/components/screening/candidate/CustomStep';
import { ChatStep } from '@/components/screening/candidate/ChatStep';
import '@/styles/screening-atelier.css';
import type {
  QuizContent, CodingContent, RefactoringContent, SystemDesignContent,
  DocumentReviewContent, CustomContent, ChatContent,
} from '@/components/screening/editors/types';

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

type State = 'loading' | 'welcome' | 'in-progress' | 'completed' | 'already-done' | 'error';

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
  const [submitting, setSubmitting] = useState(false);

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

  const submitStep = useCallback(async (stepId: string, payload: unknown) => {
    if (!token || !data?.steps) return;
    setSubmitting(true);
    try {
      const enriched = { ...(payload as object), integrity: flags.current };
      await screeningService.submitStep(token, stepId, enriched);
      const next = stepIndex + 1;
      if (next >= data.steps.length) {
        setState('completed');
      } else {
        setStepIndex(next);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit step');
    } finally {
      setSubmitting(false);
    }
  }, [token, data?.steps, stepIndex, flags]);

  const runStepCode = useCallback(async (stepId: string, code: string, language: string) => {
    if (!token) throw new Error('No token');
    return screeningService.runStepCode(token, stepId, code, language);
  }, [token]);

  if (state === 'loading') {
    return (
      <div className="screening-revamp min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
          <span className="atelier-smallcaps text-[10px] text-muted-foreground">
            Loading interview
          </span>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <ScreenWrap>
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-4" strokeWidth={1.4} />
        <h1 className="atelier-display text-xl font-bold mb-1.5 tracking-tight">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">{error ?? 'Unknown error'}</p>
      </ScreenWrap>
    );
  }

  if (state === 'already-done') {
    return (
      <ScreenWrap>
        <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto mb-4" strokeWidth={1.4} />
        <h1 className="atelier-display text-xl font-bold mb-1.5 tracking-tight">Already submitted</h1>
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
        <span className="block atelier-smallcaps text-[10px] text-muted-foreground mb-3">
          Submission · received
        </span>
        <h1 className="atelier-display text-2xl font-bold tracking-tight mb-2">Thank you.</h1>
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

  if (state === 'in-progress' && data?.steps) {
    const step = data.steps[stepIndex];
    if (!step) return null;
    const isSystemDesign = step.type === 'SYSTEM_DESIGN';

    return (
      <div className="screening-revamp min-h-screen bg-background text-foreground">
        <ShellHeader
          data={data}
          stepIndex={stepIndex}
          step={step}
          warnings={warnings}
          secondsLeft={secondsLeft}
        />

        {isSystemDesign ? (
          <SystemDesignStep
            content={(step.generatedContent ?? {}) as SystemDesignContent}
            onSubmit={(payload) => submitStep(step.id, payload)}
            submitting={submitting}
          />
        ) : (
          <div className="max-w-6xl mx-auto p-4">
            {step.aiRefinedRequirements && (
              <p className="text-sm text-muted-foreground italic mb-4">{step.aiRefinedRequirements}</p>
            )}
            <Card>
              <CardContent className="p-6">
                <StepRouter
                  step={step}
                  token={token!}
                  onSubmit={(payload) => submitStep(step.id, payload)}
                  onRun={(code, lang) => runStepCode(step.id, code, lang)}
                  submitting={submitting}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  return null;
}

// ─── Shell Header ─────────────────────────────────────────────────

function ShellHeader({
  data, stepIndex, step, warnings, secondsLeft,
}: {
  data: InterviewPayload;
  stepIndex: number;
  step: InterviewStep;
  warnings: number;
  secondsLeft: number | null;
}) {
  const totalSteps = data.steps?.length ?? 0;
  const isLow = secondsLeft != null && secondsLeft <= 300;
  const isCritical = secondsLeft != null && secondsLeft <= 60;
  const prevTickRef = useRef<number | null>(null);
  const timerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (secondsLeft == null) return;
    if (prevTickRef.current === secondsLeft) return;
    prevTickRef.current = secondsLeft;
    const el = timerRef.current;
    if (!isCritical || !el) return;
    el.style.transform = 'scale(1.02)';
    const t = setTimeout(() => {
      if (timerRef.current === el) el.style.transform = '';
    }, 220);
    return () => clearTimeout(t);
  }, [secondsLeft, isCritical]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="px-6 lg:px-10 h-14 flex items-center gap-5">
        {/* Left: brand */}
        <div className="flex items-center gap-3 min-w-0">
          {data.companyLogoUrl ? (
            <img src={data.companyLogoUrl} alt={data.companyName ?? ''} className="h-7 max-w-[120px] object-contain" />
          ) : (
            <div className="atelier-dropcap size-7 grid place-items-center text-sm">A</div>
          )}
          <div className="hidden md:flex flex-col leading-tight min-w-0">
            <span className="atelier-smallcaps text-[9px] text-muted-foreground">
              {data.companyName ?? 'Architecto Atelier'}
            </span>
            <span className="atelier-display text-[13px] font-semibold tracking-tight truncate max-w-[260px]">
              {data.title}
            </span>
          </div>
        </div>

        {/* Center: step pills */}
        <div className="hidden lg:flex items-center gap-1.5 ml-2">
          {data.steps?.map((s, i) => {
            const done = i < stepIndex;
            const active = i === stepIndex;
            return (
              <div
                key={s.id}
                className={`atelier-smallcaps flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] transition-colors ${
                  active
                    ? 'bg-foreground text-background'
                    : done
                      ? 'text-emerald-600 dark:text-emerald-500'
                      : 'text-muted-foreground'
                }`}
              >
                <span className={`size-1.5 rounded-full ${
                  active
                    ? 'bg-background'
                    : done
                      ? 'bg-emerald-600 dark:bg-emerald-500'
                      : 'bg-muted-foreground/40'
                }`} />
                <span className="atelier-numeric tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="hidden xl:inline">{shortenStepName(s.name)}</span>
              </div>
            );
          })}
        </div>

        {/* Right: timer + integrity */}
        <div className="ml-auto flex items-center gap-3">
          {warnings > 0 && (
            <div className="atelier-tint-rust flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="atelier-numeric tabular-nums">{warnings}</span>
              <span className="hidden sm:inline">flag{warnings === 1 ? '' : 's'}</span>
            </div>
          )}

          <div className="hidden md:flex flex-col items-end leading-none mr-1">
            <span className="atelier-smallcaps text-[9px] text-muted-foreground">
              step {stepIndex + 1} of {totalSteps}
            </span>
            <span className="atelier-display text-xs font-semibold tracking-tight text-foreground mt-0.5 max-w-[180px] truncate">
              {step.name}
            </span>
          </div>

          {secondsLeft != null && (
            <div
              ref={timerRef}
              className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 border ${
                isCritical
                  ? 'atelier-tint-rust'
                  : isLow
                    ? 'atelier-tint-ochre'
                    : 'atelier-tint-ink'
              }`}
              style={{ transition: 'transform 0.18s ease, background 0.2s ease' }}
            >
              <Clock className={`h-3.5 w-3.5 ${isCritical ? 'animate-pulse' : ''}`} strokeWidth={1.6} />
              <span className="atelier-numeric text-sm font-medium tabular-nums tracking-tight">
                {formatHMS(secondsLeft)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile step indicator */}
      <div className="lg:hidden border-t px-6 py-2 flex items-center gap-3 overflow-x-auto">
        <span className="atelier-smallcaps text-[10px] text-muted-foreground shrink-0">
          {String(stepIndex + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
        </span>
        <span className="atelier-display text-[13px] font-medium truncate">
          {step.name}
        </span>
      </div>
    </header>
  );
}

function shortenStepName(name: string): string {
  if (name.length <= 14) return name;
  return name.slice(0, 12) + '…';
}

// ─── Welcome Screen ──────────────────────────────────────────────

function WelcomeScreen({ data, onStart }: { data: InterviewPayload; onStart: () => void }) {
  const totalDuration =
    data.totalDurationMinutes ?? data.steps?.reduce((sum, s) => sum + s.durationMinutes, 0) ?? 0;
  const stepCount = data.steps?.length ?? 0;
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="screening-revamp min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-6 py-12 lg:py-20">
        {/* Top brand strip */}
        <div className="flex items-center gap-3 mb-12">
          {data.companyLogoUrl ? (
            <img src={data.companyLogoUrl} alt={data.companyName ?? ''} className="h-9 max-w-[140px] object-contain" />
          ) : (
            <div className="atelier-dropcap size-9 grid place-items-center text-lg">A</div>
          )}
          <div className="flex-1 h-px bg-border" />
          <span className="atelier-smallcaps text-[10px] text-muted-foreground">Interview · v2</span>
        </div>

        {/* Heading */}
        <div className="mb-10">
          <span className="block atelier-smallcaps text-[10px] text-primary mb-3">
            ✶ {data.companyName ? `${data.companyName} invites you` : 'Welcome'}
          </span>
          <h1 className="atelier-display text-4xl sm:text-5xl leading-[1.05] tracking-tight font-bold mb-6">
            Hello, {data.candidateName.split(' ')[0]}.<br />
            Let's design something.
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-xl">
            You've been invited to interview for{' '}
            <strong className="text-foreground font-semibold">{data.role}</strong> · {data.industry}.
            What follows is a <strong className="text-foreground font-semibold">{stepCount}-step</strong> interview,
            roughly <strong className="text-foreground font-semibold">{totalDuration} minutes</strong>.
            Take your time, think out loud — your reasoning matters as much as your answers.
          </p>
        </div>

        {/* Steps preview */}
        <div className="border-t pt-6 mb-10">
          <div className="flex items-baseline justify-between mb-4">
            <span className="atelier-smallcaps text-[10px] text-muted-foreground">Itinerary</span>
            <span className="atelier-smallcaps text-[10px] text-muted-foreground atelier-numeric tabular-nums">
              {stepCount} step{stepCount === 1 ? '' : 's'} · {totalDuration}m
            </span>
          </div>
          <ol className="space-y-0">
            {data.steps?.map((s, i) => (
              <li
                key={s.id}
                className="flex items-center gap-4 py-3 border-b last:border-b-0"
              >
                <span className="atelier-numeric text-[11px] tabular-nums text-primary tracking-[0.15em] w-6">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="atelier-display text-base font-semibold tracking-tight flex-1">
                  {s.name}
                </span>
                <span className="atelier-smallcaps text-[10px] text-muted-foreground hidden sm:inline">
                  {s.type.toLowerCase().replace(/_/g, ' ')}
                </span>
                <span className="atelier-numeric text-[11px] tabular-nums text-muted-foreground w-12 text-right">
                  {s.durationMinutes}m
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Honor box */}
        <div className="atelier-tint-rust border rounded-md p-5 mb-8">
          <div className="flex items-start gap-3">
            <span className="atelier-smallcaps mt-1">!</span>
            <div className="flex-1">
              <h3 className="atelier-display text-base font-semibold tracking-tight mb-2">
                A note on integrity.
              </h3>
              <p className="text-sm leading-relaxed mb-3 opacity-90">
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
                  <span className="block size-4 border border-current rounded-sm bg-background peer-checked:bg-current transition-colors" />
                  {agreed && (
                    <CheckCircle className="absolute inset-0 m-auto h-3 w-3 text-background pointer-events-none" strokeWidth={2.4} />
                  )}
                </span>
                <span className="font-medium">
                  I confirm all answers will be my own original work.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-4 flex-wrap">
          <Button
            onClick={onStart}
            disabled={!agreed}
            size="lg"
            className="gap-3 rounded-full"
          >
            <span>Begin interview</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="atelier-smallcaps text-[10px] text-muted-foreground">
            timer starts on click
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Step Router (for non-SystemDesign types) ────────────────────

function StepRouter({
  step, token, onSubmit, onRun, submitting,
}: {
  step: InterviewStep;
  token: string;
  onSubmit: (payload: unknown) => Promise<void>;
  onRun: (code: string, language: string) => Promise<{
    results: Array<{ order: number; input: string; expectedOutput: string; actualOutput: string; passed: boolean; isHidden: boolean; runtime: number; error?: string }>;
    passed: number; total: number; runtime: number;
  }>;
  submitting: boolean;
}) {
  const content = (step.generatedContent ?? {}) as Record<string, unknown>;

  switch (step.type) {
    case 'QUIZ':
      return <QuizStep content={content as QuizContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'CODING':
      return <CodingStep content={content as CodingContent} onSubmit={(s) => onSubmit(s)} onRun={onRun} submitting={submitting} />;
    case 'REFACTORING':
      return <RefactoringStep content={content as RefactoringContent} onSubmit={(s) => onSubmit(s)} onRun={onRun} submitting={submitting} />;
    case 'DOCUMENT_REVIEW':
      return <DocumentReviewStep content={content as DocumentReviewContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'CHAT':
      return <ChatStep content={content as ChatContent} token={token} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'CUSTOM':
    default:
      return <CustomStep content={content as CustomContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
  }
}

// ─── Centered card (error / completed / already done) ───────────

function ScreenWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="screening-revamp min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
      <Card className="max-w-md w-full">
        <CardContent className="p-10 text-center">{children}</CardContent>
      </Card>
    </div>
  );
}
