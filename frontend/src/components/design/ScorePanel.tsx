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
  CheckCircle2,
  MinusCircle,
  XCircle,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { scoreService } from '@/services/score.service';
import { chatService } from '@/services/chat.service';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { ScoreShareDialog } from './ScoreShareDialog';
import { fireTopicComplete } from '@/lib/confetti';
import { CountUp } from '@/components/animations/CountUp';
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

// Design → Learn bridge: a low-scoring dimension points back to the Learn
// categories that strengthen it. Mirrors DIMENSION_TO_CATEGORIES on the backend.
const REMEDIATION_THRESHOLD = 6;

const DIMENSION_TO_CATEGORIES: Record<DimensionKey, string[]> = {
  reliability: ['DISTRIBUTED_SYSTEMS', 'SRE'],
  scalability: ['SYSTEM_DESIGN', 'CACHING_STRATEGIES'],
  security: ['SECURITY', 'SECURITY_TESTING'],
  costEfficiency: ['CLOUD_ARCHITECTURE', 'SERVERLESS'],
  maintainability: ['CLEAN_CODE', 'DESIGN_PATTERNS'],
  performance: ['WEB_PERFORMANCE', 'CACHING_STRATEGIES'],
};

const CATEGORY_LABELS: Record<string, string> = {
  DISTRIBUTED_SYSTEMS: 'Distributed Systems',
  SRE: 'SRE',
  SYSTEM_DESIGN: 'System Design',
  CACHING_STRATEGIES: 'Caching Strategies',
  SECURITY: 'Security',
  SECURITY_TESTING: 'Security Testing',
  CLOUD_ARCHITECTURE: 'Cloud Architecture',
  SERVERLESS: 'Serverless',
  CLEAN_CODE: 'Clean Code',
  DESIGN_PATTERNS: 'Design Patterns',
  WEB_PERFORMANCE: 'Web Performance',
};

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
  const learnEnabled = useFeatureFlagStore((s) => s.isEnabled('learn'));
  const [scores, setScores] = useState<DesignScore[]>([]);
  const [activeScore, setActiveScore] = useState<DesignScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedDimensions, setExpandedDimensions] = useState<Set<string>>(
    new Set()
  );
  // Challenge provenance: when the session was launched from a practice
  // challenge, surface which rubric the score is graded against.
  const [challengeTitle, setChallengeTitle] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    chatService
      .getReferenceArchitecture(sessionId)
      .then((data) => setChallengeTitle(data?.challengeTitle ?? null))
      .catch(() => setChallengeTitle(null));
  }, [sessionId]);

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
      // Loop-completion moment: a fresh rubric-graded challenge score is
      // the end of the learn → build → graded cycle. Celebrate + offer share.
      if (newScore.rubricResults && newScore.rubricResults.length > 0) {
        fireTopicComplete();
        setShareOpen(true);
      }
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

  // Delta vs the chronologically-previous score (scores are sorted desc):
  // the visible payoff of the revise → re-score loop.
  const activeIdx = scores.findIndex((s) => s.id === activeScore.id);
  const previousScore = activeIdx >= 0 ? scores[activeIdx + 1] : undefined;
  const delta = previousScore
    ? activeScore.overallScore - previousScore.overallScore
    : null;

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
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold">
                <CountUp value={activeScore.overallScore} decimals={1} />
              </span>
              <span className="text-sm text-muted-foreground">/10</span>
              {delta !== null && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring', stiffness: 400, damping: 18 }}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    delta > 0
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : delta < 0
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {delta > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : delta < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : null}
                  {delta > 0 ? '+' : ''}
                  {delta.toFixed(1)} vs last score
                </motion.span>
              )}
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

                {/* Actionable improvements for this dimension */}
                {isExpanded && activeScore.improvements?.[key]?.length ? (
                  <div className="mt-1.5 rounded-md border border-primary/20 bg-primary/5 px-3 py-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
                      <Lightbulb className="h-3 w-3" />
                      How to improve (aim for {Math.min(10, Math.ceil(value + 2))}/10)
                    </p>
                    <ul className="mt-1 space-y-1">
                      {activeScore.improvements[key].map((step, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                          <span className="mt-0.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Design → Learn bridge: strengthen a weak dimension with lessons */}
                {learnEnabled && value < REMEDIATION_THRESHOLD && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Lightbulb className="h-3 w-3 text-yellow-500" />
                      Strengthen this:
                    </span>
                    {DIMENSION_TO_CATEGORIES[key].map((cat) => (
                      <Link
                        key={cat}
                        to={`/learn?category=${cat}`}
                        className="rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/10"
                      >
                        {CATEGORY_LABELS[cat] ?? cat}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Challenge session whose score has no rubric grading — make the
            gap visible instead of silently showing dimension-only scores */}
        {challengeTitle &&
          (!activeScore.rubricResults ||
            activeScore.rubricResults.length === 0) && (
          <div className="flex items-start gap-2 text-xs text-yellow-700 dark:text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 rounded-md px-3 py-2 leading-relaxed">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              This score wasn't graded against the{' '}
              <span className="font-medium">{challengeTitle}</span> rubric.
              Re-score to get per-requirement grading.
            </span>
          </div>
        )}

        {/* Challenge rubric — per-requirement grade when the design came from a practice challenge */}
        {activeScore.rubricResults && activeScore.rubricResults.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ClipboardCheck className="h-3.5 w-3.5 text-primary" />
              Challenge Rubric
              {challengeTitle && (
                <span className="normal-case font-normal text-muted-foreground/80 truncate">
                  — {challengeTitle}
                </span>
              )}
              <span className="ml-auto normal-case font-semibold text-foreground shrink-0">
                {activeScore.rubricResults.filter((r) => r.status === 'met').length}
                /{activeScore.rubricResults.length} met
              </span>
              <button
                onClick={() => setShareOpen(true)}
                className="normal-case shrink-0 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors"
                title="Share this result"
              >
                Share
              </button>
            </p>
            <ul className="space-y-1.5">
              {activeScore.rubricResults.map((r, idx) => {
                const Icon =
                  r.status === 'met'
                    ? CheckCircle2
                    : r.status === 'partial'
                      ? MinusCircle
                      : XCircle;
                const color =
                  r.status === 'met'
                    ? 'text-emerald-500'
                    : r.status === 'partial'
                      ? 'text-yellow-500'
                      : 'text-red-500';
                return (
                  <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed">
                    <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${color}`} />
                    <span>
                      <span className="font-medium">{r.requirement}</span>
                      {r.note && (
                        <span className="text-muted-foreground"> — {r.note}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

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

      {/* Loop-completion share moment */}
      {challengeTitle && (
        <ScoreShareDialog
          open={shareOpen}
          onOpenChange={setShareOpen}
          challengeTitle={challengeTitle}
          score={activeScore}
        />
      )}
    </Card>
  );
}
