import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { screeningService } from '@/services/screening.service';
import {
  Loader2,
  ClipboardList,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  AlertTriangle,
  Send,
} from 'lucide-react';

interface Phase {
  name: string;
  durationMinutes: number;
  description: string;
  questions: string[];
}

interface InterviewData {
  candidateName: string;
  role: string;
  industry: string;
  title: string;
  phases: Phase[];
  status: string;
}

type PageState = 'loading' | 'welcome' | 'interview' | 'completed' | 'already-done' | 'error';

export function CandidateInterviewPage() {
  const { token } = useParams<{ token: string }>();
  const [pageState, setPageState] = useState<PageState>('loading');
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [error, setError] = useState('');

  // Interview progress
  const [currentPhase, setCurrentPhase] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid interview link.');
      setPageState('error');
      return;
    }

    screeningService
      .getInterview(token)
      .then((data) => {
        setInterview(data);
        const doneStatuses = ['COMPLETED', 'SCORED', 'PASSED', 'REJECTED', 'HUMAN_REVIEW', 'REVIEWED', 'HIRED'];
        if (doneStatuses.includes(data.status)) {
          setPageState('already-done');
        } else {
          setPageState('welcome');
        }
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Interview not found or link has expired.';
        setError(msg);
        setPageState('error');
      });
  }, [token]);

  const phases = interview?.phases || [];
  const totalQuestions = phases.reduce((sum, p) => sum + p.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  const answerKey = (phaseIdx: number, questionIdx: number) => `${phaseIdx}-${questionIdx}`;

  const handleStart = async () => {
    if (!token) return;
    try {
      await screeningService.startInterview(token);
      setPageState('interview');
    } catch {
      setPageState('interview'); // proceed even if start call fails (e.g. already started)
    }
  };

  const handleNext = () => {
    const phase = phases[currentPhase];
    if (currentQuestion < phase.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else if (currentPhase < phases.length - 1) {
      setCurrentPhase(currentPhase + 1);
      setCurrentQuestion(0);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else if (currentPhase > 0) {
      const prevPhase = phases[currentPhase - 1];
      setCurrentPhase(currentPhase - 1);
      setCurrentQuestion(prevPhase.questions.length - 1);
    }
  };

  const isFirst = currentPhase === 0 && currentQuestion === 0;
  const isLast =
    currentPhase === phases.length - 1 &&
    currentQuestion === phases[phases.length - 1]?.questions.length - 1;

  const handleSubmit = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      // Structure answers by phase
      const interviewData = phases.map((phase, pi) => ({
        phase: phase.name,
        responses: phase.questions.map((q, qi) => ({
          question: q,
          answer: answers[answerKey(pi, qi)] || '',
        })),
      }));
      await screeningService.completeInterview(token, interviewData);
      setPageState('completed');
    } catch {
      setError('Failed to submit interview. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Loading ─────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card>
          <CardContent className="py-16 text-center">
            <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading interview...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Error ───────────────────────────────────────────────
  if (pageState === 'error') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">Unable to Load Interview</h2>
            <p className="text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Already completed ───────────────────────────────────
  if (pageState === 'already-done') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">Interview Already Submitted</h2>
            <p className="text-muted-foreground">
              Thank you, {interview?.candidateName}. Your responses have been recorded. The hiring
              team will review them shortly.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Completed (just submitted) ─────────────────────────
  if (pageState === 'completed') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">Interview Submitted!</h2>
            <p className="text-muted-foreground">
              Thank you, {interview?.candidateName}! Your responses have been submitted
              successfully. The hiring team will review your answers and get back to you.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Welcome Screen ─────────────────────────────────────
  if (pageState === 'welcome') {
    const estimatedMinutes = phases.reduce((sum, p) => sum + p.durationMinutes, 0);
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <Card>
          <CardContent className="py-10">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <ClipboardList className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h1 className="text-2xl font-bold mb-1">
                Welcome, {interview?.candidateName}!
              </h1>
              <p className="text-muted-foreground">
                You've been invited to interview for the following position:
              </p>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Position</span>
                <span className="font-medium">{interview?.role}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Industry</span>
                <span className="font-medium">{interview?.industry}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Interview</span>
                <span className="font-medium">{interview?.title}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Phases</span>
                <span className="font-medium">{phases.length}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Total Questions</span>
                <span className="font-medium">{totalQuestions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Estimated Time</span>
                <span className="font-medium flex items-center gap-1">
                  <Clock className="h-4 w-4" /> ~{estimatedMinutes} minutes
                </span>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 mb-8 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Before you begin:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>You can navigate between questions freely</li>
                <li>Your answers are saved locally until you submit</li>
                <li>Take your time — answer thoroughly and thoughtfully</li>
                <li>Once submitted, answers cannot be changed</li>
              </ul>
            </div>

            <Button onClick={handleStart} className="w-full" size="lg">
              Start Interview
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Interview Questions ─────────────────────────────────
  const phase = phases[currentPhase];
  const question = phase?.questions[currentQuestion];
  const key = answerKey(currentPhase, currentQuestion);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            {answeredCount} of {totalQuestions} answered
          </span>
          <span>{Math.round((answeredCount / totalQuestions) * 100)}%</span>
        </div>
        <Progress value={(answeredCount / totalQuestions) * 100} />
      </div>

      {/* Phase indicator */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {phases.map((p, i) => (
          <Badge
            key={i}
            variant={i === currentPhase ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => {
              setCurrentPhase(i);
              setCurrentQuestion(0);
            }}
          >
            {p.name}
          </Badge>
        ))}
      </div>

      {/* Question card */}
      <Card>
        <CardContent className="py-8">
          <div className="mb-1 text-sm text-muted-foreground">
            Phase: {phase.name} &mdash; Question {currentQuestion + 1} of {phase.questions.length}
          </div>
          <p className="text-sm text-muted-foreground mb-6">{phase.description}</p>

          <h2 className="text-lg font-semibold mb-4">{question}</h2>

          <Textarea
            placeholder="Type your answer here..."
            className="min-h-[200px]"
            value={answers[key] || ''}
            onChange={(e) =>
              setAnswers((prev) => ({ ...prev, [key]: e.target.value }))
            }
          />
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={handlePrev} disabled={isFirst}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>

        {isLast ? (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-1" /> Submit Interview
              </>
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="text-sm text-destructive text-center mt-4">{error}</p>
      )}
    </div>
  );
}
