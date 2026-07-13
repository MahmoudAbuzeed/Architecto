import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Loader2, ArrowLeft, TrendingUp, TrendingDown, Clock, MessageSquare,
  CheckCircle2, ChevronDown, ChevronUp, RotateCcw,
} from 'lucide-react';
import { CountUp } from '@/components/animations/CountUp';
import { GradientText } from '@/components/animations/GradientText';
import { celebrate } from '@/lib/celebrate';
import type { MockInterview, MockInterviewPhase } from '@/types';

function scoreColor(s: number) {
  if (s >= 8) return 'text-emerald-500';
  if (s >= 6) return 'text-amber-500';
  if (s >= 4) return 'text-orange-500';
  return 'text-red-500';
}

function barColor(s: number) {
  if (s >= 8) return 'bg-emerald-500';
  if (s >= 6) return 'bg-amber-500';
  if (s >= 4) return 'bg-orange-500';
  return 'bg-red-500';
}

function ScoreBar({ label, score }: { label: string; score: number | null | undefined }) {
  const s = score ?? 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className={`font-semibold tabular-nums ${scoreColor(s)}`}>{s.toFixed(1)}/10</span>
      </div>
      <div className="w-full bg-muted/30 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className={`${barColor(s)} h-1.5 rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, s * 10)}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </div>
    </div>
  );
}

function PhaseResultCard({ phase, onViewChat }: { phase: MockInterviewPhase; onViewChat: (sessionId: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const feedback = phase.feedback && typeof phase.feedback === 'object' ? (phase.feedback as Record<string, string>) : null;

  return (
    <motion.div whileHover={{ y: -1 }}>
      <Card
        className="border-border/40 overflow-hidden transition-shadow hover:shadow-sm"
        style={phase.score != null ? { borderLeftWidth: 3, borderLeftColor: phase.score >= 8 ? '#10b981' : phase.score >= 6 ? '#f59e0b' : '#ef4444' } : { borderLeftWidth: 3, borderLeftColor: 'transparent' }}
      >
        <CardContent className="py-4">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted/30 flex items-center justify-center">
                <span className="text-xs font-mono text-muted-foreground tabular-nums">{phase.phaseOrder}</span>
              </div>
              <div>
                <span className="font-medium text-sm">{phase.phaseLabel}</span>
                {phase.topicFocus && <p className="text-[11px] text-muted-foreground mt-0.5">{phase.topicFocus}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {phase.score != null && (
                <span className={`text-lg font-bold tabular-nums ${scoreColor(phase.score)}`}>{phase.score.toFixed(1)}</span>
              )}
              {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground/40" /> : <ChevronDown className="w-4 h-4 text-muted-foreground/40" />}
            </div>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-border/30 space-y-4">
                  {feedback?.summary && (
                    <div>
                      <h4 className="text-xs font-medium mb-1">Summary</h4>
                      <p className="text-xs text-muted-foreground">{feedback.summary}</p>
                    </div>
                  )}
                  {feedback?.detailed && (
                    <div>
                      <h4 className="text-xs font-medium mb-1">Detailed Feedback</h4>
                      <p className="text-xs text-muted-foreground">{feedback.detailed}</p>
                    </div>
                  )}
                  {phase.strengths && phase.strengths.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-emerald-500 mb-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Strengths
                      </h4>
                      <ul className="space-y-1">
                        {phase.strengths.map((s, i) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 flex-shrink-0" />{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {phase.improvements && phase.improvements.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-amber-500 mb-1 flex items-center gap-1">
                        <TrendingDown className="w-3 h-3" /> Areas to Improve
                      </h4>
                      <ul className="space-y-1">
                        {phase.improvements.map((s, i) => (
                          <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-amber-500 mt-0.5 flex-shrink-0">-</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2">
                    {phase.durationSeconds != null && (
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />{Math.round(phase.durationSeconds / 60)} min
                      </span>
                    )}
                    {phase.sessionId && (
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onViewChat(phase.sessionId!); }} className="text-blue-500 hover:text-blue-400 text-xs h-7">
                        <MessageSquare className="w-3 h-3 mr-1" />View Chat
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function MockInterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<MockInterview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadInterview(); }, [id]);

  // Celebrate a strong overall once the result loads.
  const loadedScore = interview?.overallScore ?? null;
  useEffect(() => {
    if (loadedScore == null) return;
    if (loadedScore >= 8) celebrate('major');
    else if (loadedScore >= 6) celebrate('medium');
  }, [loadedScore]);

  async function loadInterview() {
    if (!id) return;
    try {
      setLoading(true);
      const data = await mockInterviewService.getMockInterviewDetail(id);
      setInterview(data);
    } catch {
      setError('Failed to load results');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md border-border/40">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4 text-sm">{error || 'Not found'}</p>
            <Button variant="outline" size="sm" onClick={() => navigate('/interview/mock')}>Back to Tracks</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const overallScore = interview.overallScore ?? 0;
  const completedPhases = interview.phases.filter((p) => p.status === 'COMPLETED');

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
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Tracks
          </Button>
        </motion.div>

        {/* Overall Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-8 border-border/40 overflow-hidden bg-card/60 backdrop-blur-sm">
            {/* Score accent bar */}
            <div className="h-1 w-full" style={{ background: overallScore >= 8 ? '#10b981' : overallScore >= 6 ? '#f59e0b' : overallScore >= 4 ? '#f97316' : '#ef4444' }} />
            <CardContent className="pt-6 text-center">
              <h1 className="text-xl font-bold tracking-tight mb-1">
                <GradientText>{interview.roleLabel}</GradientText>
              </h1>
              <p className="text-muted-foreground text-sm mb-6">{interview.levelLabel} · Attempt #{interview.attemptNumber}</p>

              <motion.div
                className="mb-6"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
              >
                <div className={`text-6xl font-bold tabular-nums ${scoreColor(overallScore)} mb-1`}>
                  {interview.overallScore != null ? (
                    <CountUp value={interview.overallScore} decimals={1} />
                  ) : (
                    '—'
                  )}
                </div>
                <p className="text-muted-foreground text-xs">Overall Score / 10</p>
              </motion.div>

              {/* Phase Scores */}
              <div className="max-w-sm mx-auto space-y-3">
                {completedPhases.map((phase) => (
                  <ScoreBar key={phase.id} label={phase.phaseLabel} score={phase.score} />
                ))}
              </div>

              {interview.completedAt && (
                <p className="text-[11px] text-muted-foreground mt-6">
                  Completed {new Date(interview.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Summary Feedback */}
        {interview.overallFeedback?.summary && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="mb-6 border-border/40 bg-card/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-xs leading-relaxed">{interview.overallFeedback.summary}</p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Phase Results */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-lg font-semibold mb-4">Phase Results</h2>
          <div className="space-y-2.5">
            {interview.phases.map((phase) => (
              <PhaseResultCard
                key={phase.id}
                phase={phase}
                onViewChat={(sessionId) => navigate(`/session/${sessionId}`)}
              />
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          className="mt-8 flex justify-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button variant="outline" size="sm" onClick={() => navigate('/interview/mock')} className="text-xs">
            Browse Tracks
          </Button>
          <Button size="sm" onClick={() => navigate('/interview/mock')} className="text-xs relative overflow-hidden group">
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />Retake Interview
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
