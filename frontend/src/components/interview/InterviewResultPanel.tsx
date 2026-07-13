import {
  Trophy,
  Target,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  PenTool,
  MessageSquare,
  Layers,
  Search,
  Scale,
  ClipboardCheck,
  Star,
} from 'lucide-react';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CountUp } from '@/components/animations/CountUp';
import { GradientText } from '@/components/animations/GradientText';
import { celebrate } from '@/lib/celebrate';
import type { InterviewResult } from '@/types';

interface InterviewResultPanelProps {
  result: InterviewResult;
}

// ─── Score helpers ──────────────────────────────────────────────────

function scoreColor(score: number): string {
  if (score >= 8) return 'text-emerald-500';
  if (score >= 6) return 'text-yellow-500';
  if (score >= 4) return 'text-orange-500';
  return 'text-red-500';
}

function scoreBgColor(score: number): string {
  if (score >= 8) return 'bg-emerald-500';
  if (score >= 6) return 'bg-yellow-500';
  if (score >= 4) return 'bg-orange-500';
  return 'bg-red-500';
}

function scoreLabel(score: number): string {
  if (score >= 9) return 'Exceptional';
  if (score >= 8) return 'Strong';
  if (score >= 7) return 'Good';
  if (score >= 6) return 'Adequate';
  if (score >= 5) return 'Below Average';
  if (score >= 4) return 'Weak';
  return 'Needs Work';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

// ─── Score Bar ──────────────────────────────────────────────────────

function ScoreBar({ label, score, icon }: { label: string; score: number | null; icon: React.ReactNode }) {
  if (score === null) return null;
  const pct = Math.min((score / 10) * 100, 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm flex items-center gap-1.5">
          {icon}
          {label}
        </span>
        <span className={`text-sm font-bold tabular-nums ${scoreColor(score)}`}>
          {score.toFixed(1)}/10
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${scoreBgColor(score)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ─── Radar Chart (CSS-based) ────────────────────────────────────────

function ScoreRadar({ scores }: { scores: { label: string; value: number }[] }) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 80;
  const angleStep = (2 * Math.PI) / scores.length;

  // Calculate points for the score polygon
  const points = scores.map((s, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = (s.value / 10) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  });

  // Grid circles
  const gridLevels = [2, 4, 6, 8, 10];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {/* Grid circles */}
      {gridLevels.map((level) => (
        <circle
          key={level}
          cx={cx}
          cy={cy}
          r={(level / 10) * maxRadius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.1}
          strokeWidth={1}
        />
      ))}

      {/* Grid lines from center to labels */}
      {scores.map((_, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const x2 = cx + maxRadius * Math.cos(angle);
        const y2 = cy + maxRadius * Math.sin(angle);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeOpacity={0.1}
            strokeWidth={1}
          />
        );
      })}

      {/* Score polygon */}
      <polygon
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="hsl(var(--primary))"
        fillOpacity={0.2}
        stroke="hsl(var(--primary))"
        strokeWidth={2}
      />

      {/* Score dots */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3} fill="hsl(var(--primary))" />
      ))}

      {/* Labels */}
      {scores.map((s, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const labelR = maxRadius + 20;
        const x = cx + labelR * Math.cos(angle);
        const y = cy + labelR * Math.sin(angle);
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {s.label}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Main Component ─────────────────────────────────────────────────

export function InterviewResultPanel({ result }: InterviewResultPanelProps) {
  const overall = result.overallScore ?? 0;
  const feedback = result.feedback ?? {};
  const summary = feedback.summary ?? '';

  // Celebrate a strong result once, on reveal.
  useEffect(() => {
    if (overall >= 8) celebrate('major');
    else if (overall >= 6) celebrate('medium');
  }, [overall]);

  const dimensions = [
    { key: 'requirements', label: 'Requirements', score: result.requirements, icon: <ClipboardCheck className="h-3.5 w-3.5 text-blue-500" /> },
    { key: 'highLevelDesign', label: 'High-Level Design', score: result.highLevelDesign, icon: <Layers className="h-3.5 w-3.5 text-purple-500" /> },
    { key: 'deepDive', label: 'Deep Dive', score: result.deepDive, icon: <Search className="h-3.5 w-3.5 text-cyan-500" /> },
    { key: 'tradeoffs', label: 'Trade-offs', score: result.tradeoffs, icon: <Scale className="h-3.5 w-3.5 text-amber-500" /> },
    { key: 'communication', label: 'Communication', score: result.communication, icon: <MessageSquare className="h-3.5 w-3.5 text-green-500" /> },
    { key: 'diagramQuality', label: 'Diagram Quality', score: result.diagramQuality, icon: <PenTool className="h-3.5 w-3.5 text-pink-500" /> },
  ].filter((d) => d.score !== null);

  const radarScores = dimensions.map((d) => ({
    label: d.label.split(' ').map(w => w.slice(0, 4)).join(' '),
    value: d.score ?? 0,
  }));

  return (
    <div className="space-y-6 p-4 overflow-y-auto max-h-full">
      {/* Overall Score Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="pt-6 pb-4">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className={`text-5xl font-black tabular-nums ${scoreColor(overall)}`}>
                <CountUp value={overall} decimals={1} />
              </div>
              <div className="text-sm text-muted-foreground text-center">/10</div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <h2 className="text-lg font-bold">
                  <GradientText>Interview Complete</GradientText>
                </h2>
              </div>
              <Badge className={`${scoreBgColor(overall)} text-white border-0`}>
                {scoreLabel(overall)}
              </Badge>
              {result.durationSeconds && (
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Duration: {formatDuration(result.durationSeconds)}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      </motion.div>

      {/* Summary */}
      {summary && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Star className="h-4 w-4 text-primary" />
              Interviewer's Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Radar Chart */}
      {radarScores.length >= 3 && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm">Performance Overview</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <ScoreRadar scores={radarScores} />
          </CardContent>
        </Card>
      )}

      {/* Dimension Scores */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-1.5">
            <Target className="h-4 w-4 text-primary" />
            Score Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {dimensions.map((d) => (
            <div key={d.key}>
              <ScoreBar label={d.label} score={d.score} icon={d.icon} />
              {feedback[d.key] && (
                <p className="text-xs text-muted-foreground mt-1 pl-5 leading-relaxed">
                  {feedback[d.key]}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Strengths */}
      {result.strengths.length > 0 && (
        <Card className="border-emerald-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
              What You Did Well
            </CardTitle>
            <CardDescription className="text-xs">
              These are your standout areas -- keep building on them.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Areas for Improvement */}
      {result.improvements.length > 0 && (
        <Card className="border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5 text-amber-600">
              <TrendingDown className="h-4 w-4" />
              Areas to Improve
            </CardTitle>
            <CardDescription className="text-xs">
              Focus on these to level up your next interview.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.improvements.map((imp, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="pt-4 pb-3">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-600 mb-1">Pro Tip</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Review the chat transcript to understand where the interviewer probed deeper.
                Practice explaining your architecture decisions out loud -- the best candidates
                narrate their thought process as they draw.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
