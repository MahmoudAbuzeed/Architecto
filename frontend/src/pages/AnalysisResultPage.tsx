import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { analyzeService } from '@/services/analyze.service';
import { useChatStore } from '@/store/chat.store';
import type {
  AnalysisReport,
  AnalysisFindings,
  AnalysisRecommendation,
  ComponentFinding,
  AnalysisIssue,
} from '@/types';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  ArrowLeft,
  BarChart3,
  Loader2,
  Shield,
  Zap,
  Server,
  Wrench,
  Eye,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  XCircle,
  MinusCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MessageSquare,
  TrendingUp,
  Target,
} from 'lucide-react';

// ─── Helpers ────────────────────────────────────────────────────────

function getGradeColor(score: number | null): string {
  if (!score) return 'text-muted-foreground';
  if (score >= 8) return 'text-emerald-400';
  if (score >= 6) return 'text-yellow-400';
  return 'text-red-400';
}

function getGradeBg(score: number | null): string {
  if (!score) return 'bg-muted border-border';
  if (score >= 8) return 'bg-emerald-500/10 border-emerald-500/30';
  if (score >= 6) return 'bg-yellow-500/10 border-yellow-500/30';
  return 'bg-red-500/10 border-red-500/30';
}

function getLetterGrade(score: number | null): string {
  if (!score) return '?';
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

function getSeverityIcon(severity: string) {
  switch (severity) {
    case 'critical':
      return <AlertCircle className="h-4 w-4 text-red-400" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
    default:
      return <Info className="h-4 w-4 text-blue-400" />;
  }
}

function getSeverityBadge(severity: string) {
  const variants: Record<string, string> = {
    critical: 'bg-red-500/10 text-red-400 border-red-500/30',
    warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  };
  return variants[severity] || variants.info;
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'good':
      return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    case 'needs-improvement':
      return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
    case 'missing':
      return <XCircle className="h-4 w-4 text-red-400" />;
    default:
      return <MinusCircle className="h-4 w-4 text-muted-foreground" />;
  }
}

function getEffortColor(effort: string): string {
  switch (effort) {
    case 'low': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'medium': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
    case 'high': return 'bg-red-500/10 text-red-400 border-red-500/30';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

function getImpactColor(impact: string): string {
  switch (impact) {
    case 'high': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'medium': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
    case 'low': return 'bg-muted text-muted-foreground border-border';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

// ─── Dimensions ─────────────────────────────────────────────────────

const DIMENSIONS = [
  { key: 'architecture', label: 'Architecture', icon: Server },
  { key: 'scalability', label: 'Scalability', icon: TrendingUp },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'reliability', label: 'Reliability', icon: Target },
  { key: 'maintainability', label: 'Maintainability', icon: Wrench },
  { key: 'devops', label: 'DevOps', icon: Zap },
  { key: 'performance', label: 'Performance', icon: BarChart3 },
] as const;

type DimKey = (typeof DIMENSIONS)[number]['key'];

// ─── Component ──────────────────────────────────────────────────────

export function AnalysisResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { loadSession } = useChatStore();

  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedComponents, setExpandedComponents] = useState<Set<string>>(new Set());
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadReport(id);
  }, [id]);

  const loadReport = async (reportId: string) => {
    try {
      setIsLoading(true);
      const data = await analyzeService.getReport(reportId);
      setReport(data);
    } catch (error) {
      console.error('Failed to load report:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChat = useCallback(() => {
    if (report?.sessionId) {
      loadSession(report.sessionId);
    }
  }, [report, loadSession]);

  const toggleComponent = (name: string) => {
    setExpandedComponents((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Report not found.</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/analyze')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Analyze
        </Button>
      </div>
    );
  }

  const findings = report.findings as AnalysisFindings | null;
  const recommendations = report.recommendations as AnalysisRecommendation[] | null;

  const filteredIssues = findings?.issues?.filter(
    (issue) => !severityFilter || issue.severity === severityFilter,
  ) ?? [];

  const criticalCount = findings?.issues?.filter((i) => i.severity === 'critical').length ?? 0;
  const warningCount = findings?.issues?.filter((i) => i.severity === 'warning').length ?? 0;
  const infoCount = findings?.issues?.filter((i) => i.severity === 'info').length ?? 0;

  return (
    <div className="container max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3 mb-6">
        <Button variant="ghost" size="icon" className="shrink-0" onClick={() => navigate('/analyze')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold truncate">{report.projectName}</h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Analyzed {new Date(report.createdAt).toLocaleDateString()} at{' '}
            {new Date(report.createdAt).toLocaleTimeString()}
          </p>
        </div>
        <div
          className={`flex items-center justify-center h-12 w-12 sm:h-16 sm:w-16 rounded-xl border-2 shrink-0 ${getGradeBg(report.overallScore)}`}
        >
          <span className={`text-xl sm:text-2xl font-bold ${getGradeColor(report.overallScore)}`}>
            {getLetterGrade(report.overallScore)}
          </span>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 mb-6 scrollbar-hide">
          <TabsList className="w-max sm:w-auto">
            <TabsTrigger value="overview">
              <Eye className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="components">
              <Server className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Components</span>
            </TabsTrigger>
            <TabsTrigger value="issues">
              <AlertTriangle className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Issues</span>
              {criticalCount > 0 && (
                <Badge variant="destructive" className="ml-1 sm:ml-1.5 text-[10px] px-1.5 py-0">
                  {criticalCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="recommendations">
              <Lightbulb className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Recommendations</span>
            </TabsTrigger>
            <TabsTrigger value="chat" onClick={handleOpenChat}>
              <MessageSquare className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Chat</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ─── Overview Tab ────────────────────────────────────────── */}
        <TabsContent value="overview">
          <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-[1fr_280px] lg:grid-cols-[1fr_320px]">
            {/* Score dimensions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Score Breakdown</CardTitle>
                <CardDescription>
                  Overall score: {report.overallScore?.toFixed(1) ?? 'N/A'}/10
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {DIMENSIONS.map(({ key, label, icon: Icon }) => {
                  const val = report[key as DimKey] as number | null;
                  const pct = val ? (val / 10) * 100 : 0;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{label}</span>
                        </div>
                        <span className={`text-sm font-bold ${getGradeColor(val)}`}>
                          {val?.toFixed(1) ?? '-'}
                        </span>
                      </div>
                      <div className={`h-2.5 rounded-full overflow-hidden ${getBarTrackColor(val ?? 0)}`}>
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${getBarColor(val ?? 0)}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Quick stats sidebar */}
            <div className="space-y-4">
              {/* Strengths */}
              {findings?.strengths && findings.strengths.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {findings.strengths.slice(0, 5).map((s, i) => (
                      <div key={i} className="space-y-0.5">
                        <p className="text-xs font-medium">{s.component}</p>
                        <p className="text-xs text-muted-foreground">{s.finding}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Issue summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    Issue Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                        Critical
                      </span>
                      <Badge variant="outline" className="text-red-400 border-red-500/30">
                        {criticalCount}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-yellow-400" />
                        Warnings
                      </span>
                      <Badge variant="outline" className="text-yellow-400 border-yellow-500/30">
                        {warningCount}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <Info className="h-3.5 w-3.5 text-blue-400" />
                        Info
                      </span>
                      <Badge variant="outline" className="text-blue-400 border-blue-500/30">
                        {infoCount}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ─── Components Tab ──────────────────────────────────────── */}
        <TabsContent value="components">
          <div className="space-y-3">
            {findings?.componentAnalysis && findings.componentAnalysis.length > 0 ? (
              findings.componentAnalysis.map((comp: ComponentFinding) => {
                const isExpanded = expandedComponents.has(comp.name);
                return (
                  <Card key={comp.name} className="overflow-hidden">
                    <button
                      className="w-full text-left"
                      onClick={() => toggleComponent(comp.name)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {getStatusIcon(comp.status)}
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold truncate">{comp.name}</h3>
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                {comp.summary}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="flex items-center gap-2">
                              <div className={`h-2 w-12 sm:w-16 rounded-full overflow-hidden ${getBarTrackColor(comp.score)}`}>
                                <div
                                  className={`h-full rounded-full ${getBarColor(comp.score)}`}
                                  style={{ width: `${(comp.score / 10) * 100}%` }}
                                />
                              </div>
                              <span className={`text-xs font-bold ${getGradeColor(comp.score)}`}>
                                {comp.score}/10
                              </span>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </button>

                    {isExpanded && (
                      <div className="border-t px-4 py-3 bg-muted/30 space-y-3">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                            Details
                          </p>
                          <p className="text-sm leading-relaxed break-words">{comp.details}</p>
                        </div>
                        {comp.recommendation && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                              Recommendation
                            </p>
                            <p className="text-sm leading-relaxed text-primary/90 break-words">
                              {comp.recommendation}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No component analysis available.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ─── Issues Tab ──────────────────────────────────────────── */}
        <TabsContent value="issues">
          {/* Severity filter */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
            <Button
              variant={severityFilter === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeverityFilter(null)}
            >
              All ({(findings?.issues?.length ?? 0)})
            </Button>
            <Button
              variant={severityFilter === 'critical' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeverityFilter(severityFilter === 'critical' ? null : 'critical')}
              className={severityFilter === 'critical' ? '' : 'text-red-400'}
            >
              <AlertCircle className="h-3.5 w-3.5 mr-1" />
              Critical ({criticalCount})
            </Button>
            <Button
              variant={severityFilter === 'warning' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeverityFilter(severityFilter === 'warning' ? null : 'warning')}
              className={severityFilter === 'warning' ? '' : 'text-yellow-400'}
            >
              <AlertTriangle className="h-3.5 w-3.5 mr-1" />
              Warning ({warningCount})
            </Button>
            <Button
              variant={severityFilter === 'info' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeverityFilter(severityFilter === 'info' ? null : 'info')}
              className={severityFilter === 'info' ? '' : 'text-blue-400'}
            >
              <Info className="h-3.5 w-3.5 mr-1" />
              Info ({infoCount})
            </Button>
          </div>

          <div className="space-y-3">
            {filteredIssues.length > 0 ? (
              filteredIssues.map((issue: AnalysisIssue, idx: number) => (
                <Card key={idx}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(issue.severity)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border ${getSeverityBadge(issue.severity)}`}>
                            {issue.severity}
                          </span>
                          <span className="text-xs text-muted-foreground">{issue.component}</span>
                        </div>
                        <p className="text-sm font-medium break-words">{issue.finding}</p>
                        <p className="text-xs text-muted-foreground mt-1 break-words">{issue.impact}</p>
                      </div>
                    </div>
                    <div className="ml-7 space-y-2">
                      <div className="bg-primary/5 rounded-lg p-3">
                        <p className="text-xs font-medium text-primary mb-0.5">Suggestion</p>
                        <p className="text-xs leading-relaxed">{issue.suggestion}</p>
                      </div>
                      {issue.tradeoffs && (
                        <div className="bg-yellow-500/5 rounded-lg p-3">
                          <p className="text-xs font-medium text-yellow-400 mb-0.5">Tradeoffs</p>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {issue.tradeoffs}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  {severityFilter
                    ? `No ${severityFilter} issues found.`
                    : 'No issues found.'}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ─── Recommendations Tab ─────────────────────────────────── */}
        <TabsContent value="recommendations">
          <div className="space-y-3">
            {recommendations && recommendations.length > 0 ? (
              recommendations
                .sort((a, b) => a.priority - b.priority)
                .map((rec: AnalysisRecommendation, idx: number) => (
                  <Card key={idx}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex items-center justify-center h-7 w-7 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                          {rec.priority}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="text-sm font-semibold">{rec.title}</h3>
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${getEffortColor(rec.effort)}`}
                            >
                              Effort: {rec.effort}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${getImpactColor(rec.impact)}`}
                            >
                              Impact: {rec.impact}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>

                          {rec.tradeoffs && (
                            <div className="bg-yellow-500/5 rounded-lg p-3 mb-2">
                              <p className="text-xs font-medium text-yellow-400 mb-0.5">Tradeoffs</p>
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                {rec.tradeoffs}
                              </p>
                            </div>
                          )}

                          {rec.components && rec.components.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] text-muted-foreground">Affects:</span>
                              {rec.components.map((c) => (
                                <Badge key={c} variant="secondary" className="text-[10px]">
                                  {c}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No recommendations available.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ─── Chat Tab ────────────────────────────────────────────── */}
        <TabsContent value="chat" className="h-[400px] sm:h-[500px] md:h-[600px]">
          <Card className="h-full">
            <CardContent className="h-full p-0">
              <ChatPanel />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
