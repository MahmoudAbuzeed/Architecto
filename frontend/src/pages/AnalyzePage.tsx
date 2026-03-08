import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeService } from '@/services/analyze.service';
import type { AnalysisReportSummary } from '@/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ScanSearch,
  Terminal,
  ArrowRight,
  ArrowLeft,
  Loader2,
  BarChart3,
  Clock,
  FolderTree,
  Copy,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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

export function AnalyzePage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<AnalysisReportSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const data = await analyzeService.getReports();
      setReports(data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyCommand = () => {
    navigator.clipboard.writeText('npx architecto-cli analyze');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="mb-2 gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
            <ScanSearch className="h-5 sm:h-7 w-5 sm:w-7 text-primary" />
          </div>
          Analyze Mode
        </h1>
        <p className="text-muted-foreground mt-2 text-sm sm:text-lg">
          Get AI-powered architecture analysis of your codebase
        </p>
      </div>

      {/* CLI Instructions */}
      <Card className="mb-8 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Terminal className="h-5 w-5 text-primary" />
            Quick Start
          </CardTitle>
          <CardDescription>
            Use the Architecto CLI to scan your codebase and get instant architecture analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Step 1 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
              1
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium mb-1">Login via browser</p>
              <div className="bg-black/80 rounded-lg p-3 font-mono text-sm text-emerald-400 flex items-center justify-between">
                <span>
                  <span className="text-muted-foreground">$</span> npx architecto-cli login
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Opens your browser automatically — just click "Authorize" and you're done
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
              2
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium mb-1">Run the analyzer in your project</p>
              <div className="bg-black/80 rounded-lg p-3 font-mono text-sm text-emerald-400 flex items-center justify-between">
                <span>
                  <span className="text-muted-foreground">$</span> npx architecto-cli analyze
                </span>
                <button
                  onClick={copyCommand}
                  className="text-muted-foreground hover:text-white transition-colors"
                  title="Copy command"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
              3
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">View your results here</p>
              <p className="text-xs text-muted-foreground">
                The CLI will deep-scan your codebase (source files, configs, infrastructure) and send it for AI analysis
              </p>
            </div>
          </div>

          {/* What it scans */}
          <div className="mt-4 pt-4 border-t border-border/50">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              What gets analyzed
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {[
                'Architecture patterns',
                'Database design',
                'API design',
                'Caching strategy',
                'Security posture',
                'Error handling',
                'DevOps maturity',
                'Performance patterns',
              ].map((item) => (
                <div
                  key={item}
                  className="text-xs bg-muted/50 rounded-md px-2 py-1.5 text-muted-foreground"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports List */}
      {reports.length > 0 ? (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FolderTree className="h-5 w-5 text-muted-foreground" />
            Your Analysis Reports
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <Card
                key={report.id}
                className="hover:border-primary/30 transition-colors cursor-pointer group"
                onClick={() => navigate(`/analyze/${report.id}`)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                        {report.projectName}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                        <Clock className="h-3 w-3" />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div
                      className={`flex items-center justify-center h-12 w-12 rounded-xl border-2 ${getGradeBg(report.overallScore)} shrink-0`}
                    >
                      <span
                        className={`text-lg font-bold ${getGradeColor(report.overallScore)}`}
                      >
                        {getLetterGrade(report.overallScore)}
                      </span>
                    </div>
                  </div>

                  {/* Mini score bars */}
                  {report.overallScore && (
                    <div className="space-y-1.5 mb-3">
                      {[
                        { label: 'Architecture', val: report.architecture },
                        { label: 'Scalability', val: report.scalability },
                        { label: 'Security', val: report.security },
                        { label: 'Performance', val: report.performance },
                      ].map(({ label, val }) => (
                        <div key={label} className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground w-20 truncate">
                            {label}
                          </span>
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                (val ?? 0) >= 7
                                  ? 'bg-emerald-500'
                                  : (val ?? 0) >= 5
                                    ? 'bg-yellow-500'
                                    : 'bg-red-500'
                              }`}
                              style={{ width: `${((val ?? 0) / 10) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground w-5 text-right">
                            {val?.toFixed(0) ?? '-'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-[10px]">
                      <BarChart3 className="h-3 w-3 mr-1" />
                      {report.overallScore
                        ? `${report.overallScore.toFixed(1)}/10`
                        : 'Pending'}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <ScanSearch className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <p className="text-lg font-medium mb-1">No analyses yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Run the CLI in your project to get your first architecture analysis
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
