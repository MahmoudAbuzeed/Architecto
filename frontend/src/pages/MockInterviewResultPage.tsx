import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Loader2,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Clock,
  MessageSquare,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import type { MockInterview, MockInterviewPhase } from '@/types';

function ScoreBar({
  label,
  score,
}: {
  label: string;
  score: number | null | undefined;
}) {
  const s = score ?? 0;
  const color =
    s >= 8 ? 'bg-green-500' : s >= 6 ? 'bg-yellow-500' : s >= 4 ? 'bg-orange-500' : 'bg-red-500';
  const textColor =
    s >= 8
      ? 'text-green-600'
      : s >= 6
        ? 'text-yellow-600'
        : s >= 4
          ? 'text-orange-600'
          : 'text-red-600';

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className={`font-medium ${textColor}`}>{s.toFixed(1)}/10</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all duration-700`}
          style={{ width: `${Math.min(100, s * 10)}%` }}
        />
      </div>
    </div>
  );
}

function PhaseResultCard({
  phase,
  onViewChat,
}: {
  phase: MockInterviewPhase;
  onViewChat: (sessionId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const feedback =
    phase.feedback && typeof phase.feedback === 'object'
      ? (phase.feedback as Record<string, string>)
      : null;

  return (
    <Card>
      <CardContent className="py-4">
        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <span className="text-sm font-mono text-muted-foreground">
                {phase.phaseOrder}
              </span>
            </div>
            <div>
              <span className="font-medium">
                {phase.phaseLabel}
              </span>
              {phase.topicFocus && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {phase.topicFocus}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {phase.score != null && (
              <span
                className={`text-lg font-bold ${
                  phase.score >= 8
                    ? 'text-green-600'
                    : phase.score >= 6
                      ? 'text-yellow-600'
                      : 'text-orange-600'
                }`}
              >
                {phase.score.toFixed(1)}
              </span>
            )}
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t space-y-4">
            {/* Feedback */}
            {feedback?.summary && (
              <div>
                <h4 className="text-sm font-medium mb-1">
                  Summary
                </h4>
                <p className="text-sm text-muted-foreground">{feedback.summary}</p>
              </div>
            )}
            {feedback?.detailed && (
              <div>
                <h4 className="text-sm font-medium mb-1">
                  Detailed Feedback
                </h4>
                <p className="text-sm text-muted-foreground">{feedback.detailed}</p>
              </div>
            )}

            {/* Strengths */}
            {phase.strengths && phase.strengths.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-green-600 mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Strengths
                </h4>
                <ul className="space-y-1">
                  {phase.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvements */}
            {phase.improvements && phase.improvements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-orange-600 mb-1 flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Areas for Improvement
                </h4>
                <ul className="space-y-1">
                  {phase.improvements.map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-orange-500 mt-0.5 flex-shrink-0">-</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Duration & Chat link */}
            <div className="flex items-center justify-between pt-2">
              {phase.durationSeconds != null && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {Math.round(phase.durationSeconds / 60)} min
                </span>
              )}
              {phase.sessionId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewChat(phase.sessionId!);
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1" />
                  View Chat
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function MockInterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<MockInterview | null>(null);
  const [loading, setLoading] = useState(true);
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
    } catch {
      setError('Failed to load results');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4">{error || 'Not found'}</p>
            <Button variant="outline" onClick={() => navigate('/interview/mock')}>
              Back to Tracks
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const scoreColor =
    (interview.overallScore ?? 0) >= 8
      ? 'text-green-600'
      : (interview.overallScore ?? 0) >= 6
        ? 'text-yellow-600'
        : (interview.overallScore ?? 0) >= 4
          ? 'text-orange-600'
          : 'text-red-600';

  const completedPhases = interview.phases.filter(
    (p) => p.status === 'COMPLETED',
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
            Back to Tracks
          </Button>
        </div>

        {/* Overall Score Card */}
        <Card className="mb-8">
          <CardContent className="pt-6 text-center">
            <h1 className="text-xl font-bold mb-1">
              {interview.roleLabel}
            </h1>
            <p className="text-muted-foreground mb-6">
              {interview.levelLabel} · Attempt #{interview.attemptNumber}
            </p>

            <div className="mb-6">
              <div className={`text-6xl font-bold ${scoreColor} mb-2`}>
                {interview.overallScore?.toFixed(1) ?? '—'}
              </div>
              <p className="text-muted-foreground text-sm">Overall Score / 10</p>
            </div>

            {/* Phase Scores Bar */}
            <div className="max-w-md mx-auto space-y-3">
              {completedPhases.map((phase) => (
                <ScoreBar
                  key={phase.id}
                  label={phase.phaseLabel}
                  score={phase.score}
                />
              ))}
            </div>

            {interview.completedAt && (
              <p className="text-xs text-muted-foreground mt-4">
                Completed on{' '}
                {new Date(interview.completedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Overall Feedback Summary */}
        {interview.overallFeedback?.summary && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                {interview.overallFeedback.summary}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Phase-by-Phase Results */}
        <h2 className="text-lg font-semibold mb-4">
          Phase Results
        </h2>
        <div className="space-y-3">
          {interview.phases.map((phase) => (
            <PhaseResultCard
              key={phase.id}
              phase={phase}
              onViewChat={(sessionId) => navigate(`/session/${sessionId}`)}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/interview/mock')}
          >
            Browse Tracks
          </Button>
          <Button
            onClick={() => navigate('/interview/mock')}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Retake Interview
          </Button>
        </div>
      </div>
    </div>
  );
}
