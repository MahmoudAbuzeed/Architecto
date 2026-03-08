import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  GitBranch,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowLeft,
  Activity,
  Clock,
  BarChart3,
  Copy,
  Check,
  Terminal,
  Shield,
  Zap,
  Wrench,
  Server,
  Eye,
  ChevronRight,
} from 'lucide-react';
import {
  repositoryService,
  type Repository,
  type RepositoryDetail,
  type AnalysisSummary,
} from '@/services/repository.service';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateShort(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null || score === undefined) {
    return <Badge variant="outline" className="text-xs">N/A</Badge>;
  }
  const color =
    score >= 7.5
      ? 'bg-green-500/10 text-green-600 border-green-500/20'
      : score >= 5
        ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20'
        : 'bg-red-500/10 text-red-600 border-red-500/20';
  return (
    <Badge className={`text-xs font-bold ${color}`}>
      {score.toFixed(1)}/10
    </Badge>
  );
}

function TrendIndicator({
  current,
  previous,
}: {
  current: number | null;
  previous: number | null;
}) {
  if (current === null || previous === null) return null;
  const diff = current - previous;
  if (Math.abs(diff) < 0.1) return <Minus className="h-4 w-4 text-muted-foreground" />;
  if (diff > 0)
    return (
      <span className="flex items-center gap-0.5 text-green-600 text-xs font-medium">
        <TrendingUp className="h-3.5 w-3.5" /> +{diff.toFixed(1)}
      </span>
    );
  return (
    <span className="flex items-center gap-0.5 text-red-600 text-xs font-medium">
      <TrendingDown className="h-3.5 w-3.5" /> {diff.toFixed(1)}
    </span>
  );
}

const GITHUB_ACTION_YAML = `name: Architecture Health Check
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1' # Weekly on Mondays

jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: architecto-ai/analyze-action@v1
        with:
          token: \${{ secrets.ARCHITECTO_TOKEN }}
          threshold: 6.0`;

export function CICDPage() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRepo, setSelectedRepo] = useState<RepositoryDetail | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [newRepoProvider, setNewRepoProvider] = useState('github');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [copiedYaml, setCopiedYaml] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  const loadRepos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await repositoryService.getRepositories();
      setRepos(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  const openRepoDetail = async (repoId: string) => {
    setDetailLoading(true);
    try {
      const [detail, history] = await Promise.all([
        repositoryService.getRepository(repoId),
        repositoryService.getRepositoryAnalyses(repoId),
      ]);
      setSelectedRepo(detail);
      setAnalyses(history);
    } catch {
      // silent
    } finally {
      setDetailLoading(false);
    }
  };

  const handleAddRepo = async () => {
    if (!newRepoName.trim()) return;
    setAddLoading(true);
    setAddError('');
    try {
      await repositoryService.createRepository(newRepoName.trim(), newRepoProvider);
      setShowAddDialog(false);
      setNewRepoName('');
      loadRepos();
    } catch (err: any) {
      setAddError(err.response?.data?.message || 'Failed to add repository');
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteRepo = async (repoId: string) => {
    try {
      await repositoryService.deleteRepository(repoId);
      if (selectedRepo?.id === repoId) setSelectedRepo(null);
      loadRepos();
    } catch {
      // silent
    }
  };

  const copyToClipboard = (text: string, type: 'yaml' | 'token') => {
    navigator.clipboard.writeText(text);
    if (type === 'yaml') {
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 2000);
    } else {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  if (selectedRepo) {
    return (
      <RepoDetailView
        repo={selectedRepo}
        analyses={analyses}
        loading={detailLoading}
        onBack={() => setSelectedRepo(null)}
        onDelete={handleDeleteRepo}
        copiedYaml={copiedYaml}
        copiedToken={copiedToken}
        onCopy={copyToClipboard}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-6 sm:py-10">
      <div className="container mx-auto max-w-5xl px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
              <Activity className="h-7 w-7 text-primary" />
              CI/CD Integration
            </h1>
            <p className="text-muted-foreground mt-1">
              Monitor architecture health across your repositories
            </p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            Add Repository
          </Button>
        </div>

        {/* Repository List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-lg border bg-card p-6 animate-pulse">
                <div className="h-5 w-48 bg-muted rounded" />
                <div className="h-4 w-32 bg-muted rounded mt-3" />
              </div>
            ))}
          </div>
        ) : repos.length === 0 ? (
          <EmptyState onAdd={() => setShowAddDialog(true)} />
        ) : (
          <div className="space-y-3">
            {repos.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                onClick={() => openRepoDetail(repo.id)}
              />
            ))}
          </div>
        )}

        {/* Setup Instructions */}
        <SetupInstructions
          copiedYaml={copiedYaml}
          copiedToken={copiedToken}
          onCopy={copyToClipboard}
        />

        {/* Add Repo Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-md" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Add Repository</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <label className="text-sm font-medium block mb-1.5">Repository Name</label>
                <Input
                  placeholder="e.g., my-project"
                  value={newRepoName}
                  onChange={(e) => setNewRepoName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddRepo()}
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Provider</label>
                <div className="flex gap-2">
                  {['github', 'gitlab', 'bitbucket'].map((p) => (
                    <Button
                      key={p}
                      variant={newRepoProvider === p ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setNewRepoProvider(p)}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
              {addError && (
                <p className="text-sm text-destructive">{addError}</p>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddRepo} disabled={addLoading || !newRepoName.trim()}>
                {addLoading ? 'Adding...' : 'Add Repository'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-lg border bg-card p-8 sm:p-12 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <GitBranch className="h-8 w-8 text-primary" />
      </div>
      <h2 className="text-xl font-semibold mb-2">No repositories connected</h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-6">
        Connect a repository to start monitoring your architecture health. Run analyses from CI/CD or
        the CLI to track scores over time.
      </p>
      <Button onClick={onAdd}>
        <Plus className="h-4 w-4 mr-2" />
        Add Your First Repository
      </Button>
    </div>
  );
}

function RepoCard({
  repo,
  onClick,
}: {
  repo: Repository;
  onClick: () => void;
}) {
  const providerIcon =
    repo.provider === 'github' ? (
      <GitBranch className="h-5 w-5 text-muted-foreground" />
    ) : (
      <Server className="h-5 w-5 text-muted-foreground" />
    );

  return (
    <div
      className="rounded-lg border bg-card hover:border-primary/30 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="p-4 sm:p-5 flex items-center gap-4">
        <div className="shrink-0">{providerIcon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-sm sm:text-base truncate">{repo.name}</h3>
            <Badge variant="outline" className="text-[10px] capitalize">
              {repo.provider}
            </Badge>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <BarChart3 className="h-3 w-3" />
              {repo.analysisCount} {repo.analysisCount === 1 ? 'analysis' : 'analyses'}
            </span>
            {repo.lastAnalyzedAt && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(repo.lastAnalyzedAt)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <ScoreBadge score={repo.latestScore} />
            <TrendIndicator current={repo.latestScore} previous={repo.previousScore} />
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

function RepoDetailView({
  repo,
  analyses,
  loading,
  onBack,
  onDelete,
  copiedYaml,
  copiedToken,
  onCopy,
}: {
  repo: RepositoryDetail;
  analyses: AnalysisSummary[];
  loading: boolean;
  onBack: () => void;
  onDelete: (id: string) => void;
  copiedYaml: boolean;
  copiedToken: boolean;
  onCopy: (text: string, type: 'yaml' | 'token') => void;
}) {
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const dimensions = useMemo(() => {
    if (!repo.latestAnalysis) return [];
    const la = repo.latestAnalysis;
    return [
      { label: 'Architecture', value: la.architecture, icon: <Server className="h-4 w-4" /> },
      { label: 'Scalability', value: la.scalability, icon: <TrendingUp className="h-4 w-4" /> },
      { label: 'Security', value: la.security, icon: <Shield className="h-4 w-4" /> },
      { label: 'Reliability', value: la.reliability, icon: <Zap className="h-4 w-4" /> },
      { label: 'Maintainability', value: la.maintainability, icon: <Wrench className="h-4 w-4" /> },
      { label: 'DevOps', value: la.devops, icon: <Activity className="h-4 w-4" /> },
      { label: 'Performance', value: la.performance, icon: <BarChart3 className="h-4 w-4" /> },
    ];
  }, [repo.latestAnalysis]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-6 sm:py-10">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-64 bg-muted rounded" />
            <div className="h-48 bg-muted rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-6 sm:py-10">
      <div className="container mx-auto max-w-5xl px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                <GitBranch className="h-6 w-6 text-primary" />
                {repo.name}
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mt-0.5">
                <Badge variant="outline" className="text-[10px] capitalize">
                  {repo.provider}
                </Badge>
                <span>{repo.analysisCount} analyses</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowRemoveDialog(true)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Remove
            </Button>
            <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove Repository</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to remove this repository? This will delete all associated analyses.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => {
                      onDelete(repo.id);
                      onBack();
                    }}
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Latest Score + Dimensions */}
        {repo.latestAnalysis ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Overall Score */}
            <div className="rounded-lg border bg-card p-6 flex flex-col items-center justify-center">
              <p className="text-sm text-muted-foreground mb-2">Overall Score</p>
              <div className="text-4xl font-bold">
                {repo.latestAnalysis.overallScore?.toFixed(1) ?? 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">/10</p>
            </div>

            {/* Dimension Breakdown */}
            <div className="md:col-span-2 rounded-lg border bg-card p-5">
              <h3 className="text-sm font-semibold mb-4">Dimension Breakdown</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {dimensions.map((d) => (
                  <div key={d.label} className="flex items-center gap-2">
                    <span className="text-muted-foreground">{d.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground truncate">{d.label}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              (d.value ?? 0) >= 7.5
                                ? 'bg-green-500'
                                : (d.value ?? 0) >= 5
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            }`}
                            style={{ width: `${((d.value ?? 0) / 10) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium w-7 text-right">
                          {d.value?.toFixed(1) ?? '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border bg-card p-8 text-center mb-8">
            <p className="text-muted-foreground">
              No analyses yet. Run your first analysis using the CLI or CI/CD pipeline.
            </p>
          </div>
        )}

        {/* Score Trends */}
        {analyses.length > 1 && <ScoreTrendsChart analyses={analyses} />}

        {/* Analysis History */}
        <div className="rounded-lg border bg-card mb-8">
          <div className="p-4 sm:p-5 border-b">
            <h3 className="font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Analysis History
            </h3>
          </div>
          {analyses.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No analyses recorded yet.
            </div>
          ) : (
            <div className="divide-y">
              {analyses.map((a) => (
                <div key={a.id} className="p-4 sm:px-5 flex items-center gap-4 hover:bg-muted/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {a.projectName || 'Analysis'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(a.createdAt)}
                    </p>
                  </div>
                  <ScoreBadge score={a.overallScore} />
                  {a.sessionId && (
                    <a
                      href={`/analyze/${a.id}`}
                      className="text-primary hover:underline"
                    >
                      <Eye className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Setup Instructions */}
        <SetupInstructions
          copiedYaml={copiedYaml}
          copiedToken={copiedToken}
          onCopy={onCopy}
        />
      </div>
    </div>
  );
}

function ScoreTrendsChart({ analyses }: { analyses: AnalysisSummary[] }) {
  const sorted = useMemo(
    () => [...analyses].reverse(),
    [analyses],
  );

  const maxScore = 10;
  const chartHeight = 180;
  const chartWidth = Math.max(sorted.length * 60, 300);

  const points = useMemo(() => {
    return sorted.map((a, i) => ({
      x: (i / Math.max(sorted.length - 1, 1)) * (chartWidth - 40) + 20,
      y: chartHeight - ((a.overallScore ?? 0) / maxScore) * (chartHeight - 30) - 15,
      score: a.overallScore,
      date: a.createdAt,
    }));
  }, [sorted, chartWidth]);

  const pathD = useMemo(() => {
    if (points.length < 2) return '';
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');
  }, [points]);

  const areaD = useMemo(() => {
    if (points.length < 2) return '';
    return (
      pathD +
      ` L ${points[points.length - 1].x} ${chartHeight - 15} L ${points[0].x} ${chartHeight - 15} Z`
    );
  }, [pathD, points]);

  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5 mb-8">
      <h3 className="font-semibold flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-muted-foreground" />
        Score Trends
      </h3>
      <div className="overflow-x-auto scrollbar-hide">
        <svg
          width={chartWidth}
          height={chartHeight}
          className="min-w-full"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        >
          {/* Grid lines */}
          {[0, 2.5, 5, 7.5, 10].map((v) => {
            const y = chartHeight - (v / maxScore) * (chartHeight - 30) - 15;
            return (
              <g key={v}>
                <line
                  x1={20}
                  y1={y}
                  x2={chartWidth - 20}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={0.1}
                  strokeDasharray="4 4"
                />
                <text
                  x={14}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={10}
                  fill="currentColor"
                  fillOpacity={0.4}
                >
                  {v}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          {points.length > 1 && (
            <path d={areaD} fill="hsl(var(--primary))" fillOpacity={0.08} />
          )}

          {/* Line */}
          {points.length > 1 && (
            <path
              d={pathD}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )}

          {/* Data points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={4}
                fill="hsl(var(--primary))"
                stroke="hsl(var(--background))"
                strokeWidth={2}
              />
              {/* Date labels (show every other for readability) */}
              {(i === 0 || i === points.length - 1 || i % Math.max(1, Math.floor(points.length / 5)) === 0) && (
                <text
                  x={p.x}
                  y={chartHeight - 2}
                  textAnchor="middle"
                  fontSize={9}
                  fill="currentColor"
                  fillOpacity={0.4}
                >
                  {formatDateShort(p.date)}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function SetupInstructions({
  copiedYaml,
  copiedToken,
  onCopy,
}: {
  copiedYaml: boolean;
  copiedToken: boolean;
  onCopy: (text: string, type: 'yaml' | 'token') => void;
}) {
  return (
    <div className="rounded-lg border bg-card p-5 sm:p-6">
      <h3 className="font-semibold flex items-center gap-2 mb-4">
        <Terminal className="h-5 w-5 text-primary" />
        Setup Instructions
      </h3>

      <div className="space-y-6">
        {/* Step 1 */}
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
              1
            </span>
            Install the CLI
          </h4>
          <div className="bg-muted rounded-md p-3 font-mono text-sm overflow-x-auto">
            <code>npx architecto-cli login</code>
          </div>
        </div>

        {/* Step 2 */}
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
              2
            </span>
            Run locally
          </h4>
          <div className="bg-muted rounded-md p-3 font-mono text-sm overflow-x-auto">
            <code>npx architecto-cli analyze</code>
          </div>
        </div>

        {/* Step 3 */}
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
              3
            </span>
            Add to your CI/CD (GitHub Actions)
          </h4>
          <p className="text-xs text-muted-foreground mb-2">
            Add this workflow file to <code className="bg-muted px-1 rounded">.github/workflows/architecto.yml</code>
          </p>
          <div className="relative">
            <pre className="bg-muted rounded-md p-3 text-xs overflow-x-auto whitespace-pre">
              {GITHUB_ACTION_YAML}
            </pre>
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-2 right-2"
              onClick={() => onCopy(GITHUB_ACTION_YAML, 'yaml')}
            >
              {copiedYaml ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Step 4 */}
        <div>
          <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
              4
            </span>
            Set your secret
          </h4>
          <p className="text-xs text-muted-foreground mb-2">
            Go to your repo's <strong>Settings &rarr; Secrets &rarr; Actions</strong> and add:
          </p>
          <div className="relative">
            <div className="bg-muted rounded-md p-3 font-mono text-sm">
              ARCHITECTO_TOKEN=<span className="text-muted-foreground">your-api-token</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-2 right-2"
              onClick={() => onCopy('ARCHITECTO_TOKEN=', 'token')}
            >
              {copiedToken ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Get your API token by running{' '}
            <code className="bg-muted px-1 rounded">npx architecto-cli login</code> or from your{' '}
            <a href="/dashboard" className="text-primary hover:underline">
              dashboard
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
