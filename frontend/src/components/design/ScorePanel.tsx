import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Award,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Lightbulb,
  BarChart3,
  History,
} from 'lucide-react';
import { scoreService } from '@/services/score.service';
import type { DesignScore } from '@/types';

interface ScorePanelProps {
  sessionId?: string;
}

const DIMENSIONS = [
  { key: 'reliability', label: 'Reliability' },
  { key: 'scalability', label: 'Scalability' },
  { key: 'security', label: 'Security' },
  { key: 'costEfficiency', label: 'Cost Efficiency' },
  { key: 'maintainability', label: 'Maintainability' },
  { key: 'performance', label: 'Performance' },
] as const;

type DimensionKey = (typeof DIMENSIONS)[number]['key'];

function getLetterGrade(score: number): string {
  if (score >= 9.5) return 'A+';
  if (score >= 9) return 'A';
  if (score >= 8.5) return 'A-';
  if (score >= 8) return 'B+';
  if (score >= 7) return 'B';
  if (score >= 6.5) return 'B-';
  if (score >= 6) return 'C+';
  if (score >= 5) return 'C';
  return 'D';
}

function getGradeColor(score: number): string {
  if (score >= 8) return 'text-emerald-400';
  if (score >= 6) return 'text-yellow-400';
  return 'text-red-400';
}

function getGradeBg(score: number): string {
  if (score >= 8) return 'bg-emerald-500/10 border-emerald-500/30';
  if (score >= 6) return 'bg-yellow-500/10 border-yellow-500/30';
  return 'bg-red-500/10 border-red-500/30';
}

function getBarColor(score: number): string {
  if (score >= 7) return 'bg-emerald-500';
  if (score >= 5) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getBarTrackColor(score: number): string {
  if (score >= 7) return 'bg-emerald-500/15';
  if (score >= 5) return 'bg-yellow-500/15';
  return 'bg-red-500/15';
}

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ScorePanel({ sessionId }: ScorePanelProps) {
  const [scores, setScores] = useState<DesignScore[]>([]);
  const [activeScore, setActiveScore] = useState<DesignScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedDimensions, setExpandedDimensions] = useState<Set<string>>(
    new Set()
  );

  const fetchScores = useCallback(async () => {
    if (!sessionId) return;
    setFetching(true);
    try {
      const data = await scoreService.getScores(sessionId);
      setScores(data);
      if (data.length > 0) {
        setActiveScore(data[0]);
      }
    } catch {
      // Scores might not exist yet, that's fine
    } finally {
      setFetching(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  const handleScore = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const newScore = await scoreService.scoreDesign(sessionId);
      setActiveScore(newScore);
      setScores((prev) => [newScore, ...prev]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to score design';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  const toggleDimension = useCallback((key: string) => {
    setExpandedDimensions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  // Loading state while scoring
  if (loading) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
            <div className="relative rounded-full bg-primary/10 p-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </div>
          <div className="text-center space-y-1">
            <p className="font-medium text-sm">Scoring Architecture</p>
            <p className="text-xs text-muted-foreground">
              AI is analyzing your architecture...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // No scores yet — show CTA
  if (!activeScore && !fetching) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4 text-primary" />
            Architecture Score
          </CardTitle>
          <CardDescription>
            Get an AI-powered quality assessment of your system design across 6
            key dimensions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 w-full">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <Button onClick={handleScore} className="w-full">
            <BarChart3 className="h-4 w-4" />
            Score Architecture
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!activeScore) return null;

  const grade = getLetterGrade(activeScore.overallScore);
  const gradeColor = getGradeColor(activeScore.overallScore);
  const gradeBg = getGradeBg(activeScore.overallScore);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4 text-primary" />
            Architecture Score
          </CardTitle>
          <div className="flex items-center gap-1">
            {scores.length > 1 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setShowHistory(!showHistory)}
              >
                <History className="h-3.5 w-3.5" />
                {showHistory ? 'Hide' : 'History'}
              </Button>
            )}
            <Button variant="ghost" size="xs" onClick={handleScore}>
              <RefreshCw className="h-3.5 w-3.5" />
              Re-score
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Score history dropdown */}
        {showHistory && scores.length > 1 && (
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
              Score History
            </div>
            <div className="max-h-40 overflow-y-auto">
              {scores.map((score, idx) => (
                <button
                  key={score.id}
                  onClick={() => setActiveScore(score)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-muted/50 transition-colors ${
                    score.id === activeScore.id ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-xs ${getGradeColor(score.overallScore)}`}
                    >
                      {getLetterGrade(score.overallScore)}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {score.overallScore.toFixed(1)}/10
                    </span>
                    {idx === 0 && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        Latest
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatTimestamp(score.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Overall grade display */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center justify-center h-16 w-16 rounded-xl border-2 ${gradeBg} shrink-0`}
          >
            <span className={`text-2xl font-bold ${gradeColor}`}>{grade}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">
                {activeScore.overallScore.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>
            <p className="text-xs text-muted-foreground">Overall Score</p>
          </div>
        </div>

        {/* Dimension bars */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Dimensions
          </p>
          {DIMENSIONS.map(({ key, label }) => {
            const value = activeScore[key as DimensionKey];
            const pct = (value / 10) * 100;
            const hasFeedback = activeScore.feedback?.[key];
            const isExpanded = expandedDimensions.has(key);

            return (
              <div key={key}>
                <button
                  onClick={() => hasFeedback && toggleDimension(key)}
                  className={`w-full text-left ${hasFeedback ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium">{label}</span>
                      {hasFeedback && (
                        isExpanded ? (
                          <ChevronUp className="h-3 w-3 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-3 w-3 text-muted-foreground" />
                        )
                      )}
                    </div>
                    <span
                      className={`text-xs font-semibold ${getGradeColor(value)}`}
                    >
                      {value.toFixed(1)}
                    </span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden ${getBarTrackColor(value)}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getBarColor(value)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>

                {/* Feedback expand */}
                {isExpanded && hasFeedback && (
                  <p className="mt-1.5 text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2 leading-relaxed">
                    {activeScore.feedback[key]}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Recommendations */}
        {activeScore.recommendations && activeScore.recommendations.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-yellow-500" />
              Recommendations
            </p>
            <ul className="space-y-1.5">
              {activeScore.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed"
                >
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
