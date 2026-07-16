import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Loader2, Play, ArrowLeft, CheckCircle2, Clock, Circle, XCircle, Trophy, ArrowRight } from 'lucide-react';
import type { MockInterview } from '@/types';

function PhaseStatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'COMPLETED': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    case 'IN_PROGRESS': return <Clock className="w-5 h-5 text-amber-500" />;
    case 'ABANDONED': return <XCircle className="w-5 h-5 text-red-500" />;
    default: return <Circle className="w-5 h-5 text-muted-foreground/30" />;
  }
}

export default function MockInterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<MockInterview | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingPhase, setStartingPhase] = useState<number | null>(null);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadInterview(); }, [id]);

  async function loadInterview() {
    if (!id) return;
    try {
      setLoading(true);
      const data = await mockInterviewService.getMockInterviewDetail(id);
      setInterview(data);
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
      const { sessionId } = await mockInterviewService.startPhase(id, phaseOrder);
      navigate(`/session/${sessionId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Failed to start phase');
      setStartingPhase(null);
    }
  }

  async function handleAbandon() {
    if (!id) return;
    try {
      setError('');
      await mockInterviewService.abandonMockInterview(id);
      navigate('/interview/mock');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Failed to abandon interview');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md border-border/40">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4 text-sm">{error}</p>
            <Button variant="outline" size="sm" onClick={() => navigate('/interview/mock')}>Back to Tracks</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!interview) return null;

  const completedPhases = interview.phases.filter((p) => p.status === 'COMPLETED').length;
  const totalPhases = interview.phases.length;
  const progress = Math.round((completedPhases / totalPhases) * 100);
  const nextPhase = interview.phases.find((p) => p.status !== 'COMPLETED' && p.status !== 'ABANDONED');

  return (
    <div className="interview-page min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="flex items-center gap-4 mb-6"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button variant="ghost" size="sm" onClick={() => navigate('/interview/mock')} className="text-xs">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
          </Button>
        </motion.div>

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-2xl font-bold tracking-tight mb-1">{interview.roleLabel}</h1>
          <p className="text-muted-foreground text-sm">{interview.levelLabel} · Attempt #{interview.attemptNumber}</p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Progress</span>
            <span className="text-xs text-muted-foreground tabular-nums">{completedPhases}/{totalPhases} phases</span>
          </div>
          <div className="w-full bg-muted/30 rounded-full h-2 overflow-hidden">
            <motion.div
              className="bg-primary h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </motion.div>

        {/* Phases */}
        <motion.div
          className="space-y-2.5"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
        >
          {interview.phases.map((phase) => {
            const isNext = nextPhase?.id === phase.id;
            const isCompleted = phase.status === 'COMPLETED';
            const isInProgress = phase.status === 'IN_PROGRESS' && phase.sessionId;
            const canStart = isNext && !isInProgress;
            const isLocked = !isCompleted && !isNext && !isInProgress;

            return (
              <motion.div
                key={phase.id}
                variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              >
                <Card
                  className={`transition-all duration-200 border-border/40 overflow-hidden ${
                    isNext ? 'shadow-md' : isCompleted ? 'bg-card/60' : ''
                  }`}
                  style={
                    isNext
                      ? { borderLeftWidth: 3, borderLeftColor: '#3b82f6' }
                      : isCompleted
                        ? { borderLeftWidth: 3, borderLeftColor: '#10b981' }
                        : { borderLeftWidth: 3, borderLeftColor: 'transparent' }
                  }
                >
                  <CardContent className="py-4 flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isCompleted ? 'bg-emerald-500/10' : isNext || isInProgress ? 'bg-blue-500/10' : 'bg-muted/30'
                      }`}
                    >
                      <PhaseStatusIcon status={phase.status} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{phase.phaseLabel}</span>
                        {phase.topicFocus && <Badge variant="outline" className="text-[10px] py-0">{phase.topicFocus}</Badge>}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />{phase.durationMinutes} min
                        </span>
                        {phase.score != null && (
                          <span className={`text-[11px] flex items-center gap-1 font-medium ${phase.score >= 8 ? 'text-emerald-500' : phase.score >= 6 ? 'text-amber-500' : 'text-red-500'}`}>
                            <Trophy className="w-3 h-3" />{phase.score.toFixed(1)}/10
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {canStart && (
                        <Button size="sm" onClick={() => handleStartPhase(phase.phaseOrder)} disabled={startingPhase === phase.phaseOrder} className="text-xs h-7">
                          {startingPhase === phase.phaseOrder ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Play className="w-3 h-3 mr-1" />Start</>}
                        </Button>
                      )}
                      {isInProgress && phase.sessionId && (
                        <Button size="sm" variant="outline" onClick={() => navigate(`/session/${phase.sessionId!}`)} className="text-xs h-7 border-amber-500/40 text-amber-500 hover:bg-amber-500/10">
                          <ArrowRight className="w-3 h-3 mr-1" />Continue
                        </Button>
                      )}
                      {isCompleted && <Badge className="bg-emerald-500/10 text-emerald-500 border-0 text-[10px]">Done</Badge>}
                      {isLocked && <Badge variant="outline" className="text-muted-foreground/50 text-[10px]">Locked</Badge>}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {error && <p className="text-xs text-destructive text-center mt-4">{error}</p>}

        {/* Actions */}
        <div className="mt-8 flex justify-between">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-muted-foreground hover:text-destructive hover:border-destructive text-xs">
                Abandon Interview
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Abandon this interview?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will end the mock interview and mark it as abandoned. Your completed phases will still be saved. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleAbandon} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Abandon
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {completedPhases === totalPhases && (
            <Button onClick={() => navigate(`/interview/mock/${id}/results`)} className="relative overflow-hidden group">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <Trophy className="w-4 h-4 mr-2" />View Results
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
