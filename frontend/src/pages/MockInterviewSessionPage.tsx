import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Loader2,
  Play,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Circle,
  XCircle,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import type { MockInterview } from '@/types';

function PhaseStatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'COMPLETED':
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    case 'IN_PROGRESS':
      return <Clock className="w-5 h-5 text-yellow-500" />;
    case 'ABANDONED':
      return <XCircle className="w-5 h-5 text-red-500" />;
    default:
      return <Circle className="w-5 h-5 text-muted-foreground" />;
  }
}

export default function MockInterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<MockInterview | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingPhase, setStartingPhase] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadInterview();
  }, [id]);

  async function loadInterview() {
    if (!id) return;
    try {
      setLoading(true);
      const data = await mockInterviewService.getMockInterviewDetail(id);
      setInterview(data);

      // If completed, redirect to results
      if (data.status === 'COMPLETED') {
        navigate(`/interview/mock/${id}/results`, { replace: true });
        return;
      }
    } catch {
      setError('Failed to load mock interview');
    } finally {
      setLoading(false);
    }
  }

  async function handleStartPhase(phaseOrder: number) {
    if (!id) return;
    try {
      setStartingPhase(phaseOrder);
      setError('');
      const { sessionId } = await mockInterviewService.startPhase(
        id,
        phaseOrder,
      );
      navigate(`/session/${sessionId}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to start phase',
      );
      setStartingPhase(null);
    }
  }

  async function handleAbandon() {
    if (!id) return;
    try {
      await mockInterviewService.abandonMockInterview(id);
      navigate('/interview/mock');
    } catch {
      setError('Failed to abandon interview');
    }
  }

  function handleContinuePhase(sessionId: string) {
    navigate(`/session/${sessionId}`);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button variant="outline" onClick={() => navigate('/interview/mock')}>
              Back to Tracks
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!interview) return null;

  const completedPhases = interview.phases.filter(
    (p) => p.status === 'COMPLETED',
  ).length;
  const totalPhases = interview.phases.length;
  const progress = Math.round((completedPhases / totalPhases) * 100);

  // Find the next phase to start
  const nextPhase = interview.phases.find(
    (p) => p.status !== 'COMPLETED' && p.status !== 'ABANDONED',
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/interview/mock')}
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-1">
            {interview.roleLabel}
          </h1>
          <p className="text-muted-foreground">
            {interview.levelLabel} · Attempt #{interview.attemptNumber}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedPhases}/{totalPhases} phases
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Phases */}
        <div className="space-y-3">
          {interview.phases.map((phase) => {
            const isNext = nextPhase?.id === phase.id;
            const isCompleted = phase.status === 'COMPLETED';
            const isInProgress =
              phase.status === 'IN_PROGRESS' && phase.sessionId;
            const canStart = isNext && !isInProgress;
            const isLocked =
              !isCompleted && !isNext && !isInProgress;

            return (
              <Card
                key={phase.id}
                className={`transition-all ${
                  isNext
                    ? 'border-blue-500 ring-1 ring-blue-500/20 bg-blue-50/50'
                    : isCompleted
                      ? 'border-green-200 bg-green-50/30'
                      : ''
                }`}
              >
                <CardContent className="py-4 flex items-center gap-4">
                  {/* Phase Number */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isCompleted
                        ? 'bg-green-500/15 dark:bg-green-500/20'
                        : isNext || isInProgress
                          ? 'bg-blue-500/15 dark:bg-blue-500/20'
                          : 'bg-muted'
                    }`}
                  >
                    <PhaseStatusIcon status={phase.status} />
                  </div>

                  {/* Phase Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {phase.phaseLabel}
                      </span>
                      {phase.topicFocus && (
                        <Badge
                          variant="outline"
                          className="text-xs"
                        >
                          {phase.topicFocus}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {phase.durationMinutes} min
                      </span>
                      {phase.score != null && (
                        <span className="text-xs text-green-600 flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          {phase.score.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <div className="flex-shrink-0">
                    {canStart && (
                      <Button
                        size="sm"
                        onClick={() => handleStartPhase(phase.phaseOrder)}
                        disabled={startingPhase === phase.phaseOrder}
                      >
                        {startingPhase === phase.phaseOrder ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            Start
                          </>
                        )}
                      </Button>
                    )}
                    {isInProgress && phase.sessionId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleContinuePhase(phase.sessionId!)}
                        className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                      >
                        <ArrowRight className="w-3 h-3 mr-1" />
                        Continue
                      </Button>
                    )}
                    {isCompleted && (
                      <Badge className="bg-green-500/10 text-green-700 dark:text-green-300 border-0">
                        Done
                      </Badge>
                    )}
                    {isLocked && (
                      <Badge
                        variant="outline"
                        className="text-muted-foreground"
                      >
                        Locked
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {error && (
          <p className="text-sm text-destructive text-center mt-4">{error}</p>
        )}

        {/* Actions */}
        <div className="mt-8 flex justify-between">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="text-muted-foreground hover:text-destructive hover:border-destructive"
              >
                Abandon Interview
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Abandon this interview?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will end the mock interview and mark it as abandoned.
                  Your completed phases will still be saved, but you won't
                  receive an overall score. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleAbandon}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Abandon
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {completedPhases === totalPhases && (
            <Button
              onClick={() => navigate(`/interview/mock/${id}/results`)}
            >
              <Trophy className="w-4 h-4 mr-2" />
              View Results
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
