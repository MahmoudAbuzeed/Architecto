import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, AlertTriangle, CheckCircle, ShieldAlert, Clock } from 'lucide-react';
import { screeningService } from '@/services/screening.service';
import { useInterviewIntegrity } from '@/hooks/useInterviewIntegrity';
import { QuizStep } from '@/components/screening/candidate/QuizStep';
import { CodingStep } from '@/components/screening/candidate/CodingStep';
import { RefactoringStep } from '@/components/screening/candidate/RefactoringStep';
import { SystemDesignStep } from '@/components/screening/candidate/SystemDesignStep';
import { DocumentReviewStep } from '@/components/screening/candidate/DocumentReviewStep';
import { CustomStep } from '@/components/screening/candidate/CustomStep';
import { ChatStep } from '@/components/screening/candidate/ChatStep';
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

export function CandidateStepInterviewPage() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<State>('loading');
  const [data, setData] = useState<InterviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const { flags, warnings } = useInterviewIntegrity();

  useEffect(() => {
    if (!token) return;
    screeningService.getInterview(token)
      .then((d: InterviewPayload) => {
        setData(d);
        if (!d.steps || d.steps.length === 0) {
          setError('This screening has no steps configured. Please contact the recruiter.');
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
      await screeningService.startInterview(token);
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (state === 'error') {
    return (
      <CenteredCard>
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-3" />
        <h1 className="text-lg font-semibold mb-1">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">{error ?? 'Unknown error'}</p>
      </CenteredCard>
    );
  }

  if (state === 'already-done') {
    return (
      <CenteredCard>
        <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
        <h1 className="text-lg font-semibold mb-1">Already submitted</h1>
        <p className="text-sm text-muted-foreground">You've already completed this screening. The hiring team will be in touch.</p>
      </CenteredCard>
    );
  }

  if (state === 'completed') {
    return (
      <CenteredCard>
        <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
        <h1 className="text-lg font-semibold mb-1">Thank you!</h1>
        <p className="text-sm text-muted-foreground">Your screening has been submitted. The hiring team will review your responses and get back to you.</p>
      </CenteredCard>
    );
  }

  if (state === 'welcome' && data) {
    return (
      <CenteredCard wide>
        {data.companyLogoUrl && (
          <img src={data.companyLogoUrl} alt={data.companyName ?? ''} className="h-12 mx-auto mb-4" />
        )}
        <h1 className="text-2xl font-semibold mb-1">{data.title}</h1>
        <p className="text-sm text-muted-foreground mb-4">
          {data.role} · {data.industry}{data.companyName ? ` · ${data.companyName}` : ''}
        </p>
        <p className="text-sm mb-4">Hi {data.candidateName} — you have <strong>{data.steps?.length ?? 0} step(s)</strong> ahead of you{data.totalDurationMinutes ? `, ~${data.totalDurationMinutes} minutes total` : ''}.</p>
        <ul className="text-left text-sm space-y-1 mb-6 max-w-md mx-auto">
          {data.steps?.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="w-5 text-xs text-muted-foreground">{i + 1}.</span>
              <span>{s.name}</span>
              <Badge variant="outline" className="text-[10px] ml-auto">{s.type.toLowerCase().replace(/_/g, ' ')}</Badge>
              <span className="text-[11px] text-muted-foreground"><Clock className="h-3 w-3 inline mr-1" />{s.durationMinutes}m</span>
            </li>
          ))}
        </ul>
        <Button onClick={start} size="lg">Start screening</Button>
      </CenteredCard>
    );
  }

  if (state === 'in-progress' && data?.steps) {
    const step = data.steps[stepIndex];
    if (!step) return null;
    const progress = ((stepIndex + 1) / data.steps.length) * 100;

    return (
      <div className="min-h-screen bg-muted/20">
        <div className="border-b bg-background sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium">{step.name}</span>
                <span className="text-muted-foreground">Step {stepIndex + 1} of {data.steps.length}</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
            {warnings > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-amber-600">
                <ShieldAlert className="h-3.5 w-3.5" />
                {warnings} integrity flag{warnings === 1 ? '' : 's'}
              </div>
            )}
          </div>
        </div>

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
      </div>
    );
  }

  return null;
}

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
    case 'SYSTEM_DESIGN':
      return <SystemDesignStep content={content as SystemDesignContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'DOCUMENT_REVIEW':
      return <DocumentReviewStep content={content as DocumentReviewContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'CHAT':
      return <ChatStep content={content as ChatContent} token={token} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
    case 'CUSTOM':
    default:
      return <CustomStep content={content as CustomContent} onSubmit={(s) => onSubmit(s)} submitting={submitting} />;
  }
}

function CenteredCard({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
      <Card className={wide ? 'max-w-2xl w-full' : 'max-w-md w-full'}>
        <CardContent className="p-8 text-center">{children}</CardContent>
      </Card>
    </div>
  );
}
