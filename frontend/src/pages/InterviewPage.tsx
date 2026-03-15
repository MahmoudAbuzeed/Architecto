import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { interviewService } from '@/services/interview.service';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Loader2,
  Play,
  Trophy,
  Clock,
  Target,
  BarChart3,
  Star,
  Swords,
  TrendingUp,
  ArrowRight,
  History,
  ExternalLink,
  MessageSquare,
  LayoutGrid,
  Code2,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Globe,
} from 'lucide-react';
import type { InterviewQuestion, InterviewStats, InterviewResult, LearnCategory } from '@/types';
import type { QuestionSortBy } from '@/services/interview.service';
import { OrbitalCategorySelector } from '@/components/learn/OrbitalCategorySelector';
import { useCategoriesStore } from '@/store/categories.store';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic as isArabicLang } from '@/lib/languages';

const PAGE_SIZE = 12;

const sortOptions: { value: QuestionSortBy; label: string }[] = [
  { value: 'difficulty', label: 'Difficulty' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
  { value: 'estimatedMinutes', label: 'Duration' },
  { value: 'usageCount', label: 'Most Used' },
];

const difficultyColors: Record<string, string> = {
  easy: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  hard: 'bg-red-500/10 text-red-600 border-red-500/20',
};

function ScoreDisplay({ score }: { score: number | null }) {
  if (score === null) return null;
  const color =
    score >= 8
      ? 'text-emerald-500'
      : score >= 6
        ? 'text-yellow-500'
        : 'text-red-500';
  return <span className={`font-bold ${color}`}>{score.toFixed(1)}</span>;
}

export function InterviewPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings: teamSettings } = useTeamSettings();
  const { branches, labels: categoryLabels, fetchCategories, isLoaded: categoriesLoaded } = useCategoriesStore();

  // Category from URL — undefined means "show orbital hub"
  const categoryParam = searchParams.get('category') as LearnCategory | null;
  const selectedCategory: 'ALL' | LearnCategory = categoryParam ?? 'ALL';
  const showHub = !categoryParam;

  // Orbital selector state
  const categoriesLoading = !categoriesLoaded;

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [stats, setStats] = useState<InterviewStats | null>(null);
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [sortBy, setSortBy] = useState<QuestionSortBy>('difficulty');
  const [countsByDifficulty, setCountsByDifficulty] = useState({ easy: 0, medium: 0, hard: 0 });

  // Load all categories for orbital hub
  useEffect(() => {
    fetchCategories();
  }, []);

  const apiCategory = selectedCategory === 'ALL' ? undefined : selectedCategory;

  const loadData = () => {
    setLoading(true);
    setLoadError(null);
    Promise.all([
      interviewService.getQuestions(apiCategory, filter, page, PAGE_SIZE, sortBy),
      interviewService.getStats(apiCategory),
      interviewService.getResults(apiCategory),
    ])
      .then(([paginated, s, r]) => {
        setQuestions(paginated.questions ?? []);
        setTotalQuestions(paginated.total ?? 0);
        setTotalPages(paginated.totalPages ?? 1);
        setCountsByDifficulty(paginated.countsByDifficulty ?? { easy: 0, medium: 0, hard: 0 });
        setStats(s ?? null);
        setResults(Array.isArray(r) ? r : []);
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Could not load interview data. Sign in and try again.';
        setLoadError(msg);
        setQuestions([]);
        setTotalQuestions(0);
        setTotalPages(1);
        setStats(null);
        setResults([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
  }, [categoryParam, sortBy, filter]);

  useEffect(() => {
    if (!showHub) loadData();
  }, [categoryParam, page, sortBy, filter]);

  // Language state for interview
  const [interviewLang, setInterviewLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [interviewDialect, setInterviewDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

  const handleStart = async (slug: string) => {
    setStartError(null);
    setStarting(slug);
    const effectiveLang = isArabicLang(interviewLang) ? interviewDialect : interviewLang;
    try {
      const res = await interviewService.startInterview(slug, effectiveLang !== 'en' ? effectiveLang : undefined);
      const sessionId = res?.sessionId;
      if (sessionId) {
        // Cache question info so SessionPage can immediately show the right UI
        if (res.question) {
          sessionStorage.setItem(`interview-question-${sessionId}`, JSON.stringify(res.question));
        }
        navigate(`/session/${sessionId}`);
      } else {
        const msg =
          (res as { message?: string })?.message ||
          (res as { error?: string })?.error ||
          'Could not start interview. You may have reached your plan limit.';
        setStartError(msg);
        console.error('Start interview did not return sessionId', res);
      }
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (error as { message?: string })?.message ||
        'Failed to start interview. Try again or check your plan limit.';
      setStartError(msg);
      console.error('Failed to start interview:', error);
    } finally {
      setStarting(null);
    }
  };

  const displayedQuestions = questions;

  if (teamSettings?.hideInterview === true) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
          <Swords className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Interview Mode Unavailable</h2>
        <p className="text-muted-foreground text-sm">
          Interview mode has been disabled for your team. Contact your team owner if you have questions.
        </p>
        <Button className="mt-6" variant="outline" onClick={() => navigate('/learn')}>
          Go to Learn Mode
        </Button>
      </div>
    );
  }

  // ── Orbital Hub ──────────────────────────────────────────────────────────────
  if (showHub) {
    if (categoriesLoading) {
      return (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }
    return (
      <div className="h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] flex flex-col relative">
        {/* Top-left back */}
        <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10">
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Dashboard</span>
          </Button>
        </div>
        {/* Top-right actions */}
        <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 flex items-center gap-1 sm:gap-2">
          <Button
            variant="default"
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700"
            onClick={() => navigate('/interview/mock')}
          >
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">Mock Interview</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigate('/leaderboard')}
          >
            <Trophy className="h-4 w-4 text-yellow-500" />
            <span className="hidden sm:inline">Leaderboard</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground"
            onClick={() => setSearchParams({ category: 'ALL' })}
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Browse All</span>
          </Button>
        </div>
        <div className="flex-1 min-h-0 flex flex-col">
          <OrbitalCategorySelector
            branches={branches}
            categories={branches.flatMap(b => b.categories)}
            hubLabel="Interview Prep"
            HubIcon={Swords}
            onSelect={(slug) => setSearchParams({ category: slug })}
          />
        </div>
      </div>
    );
  }

  // ── Questions List View ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Back + Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 shrink-0 -ml-2"
            onClick={() => setSearchParams({})}
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Tracks</span>
            <span className="sm:hidden">Back</span>
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
              <Swords className="h-6 sm:h-7 w-6 sm:w-7 text-primary shrink-0" />
              <span className="truncate">
                {selectedCategory === 'ALL'
                  ? 'All Interview Questions'
                  : `${categoryLabels[selectedCategory] ?? selectedCategory} Interviews`}
              </span>
            </h1>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Practice with an AI interviewer · scored on 5 dimensions
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 shrink-0 w-full sm:w-auto"
          onClick={() => navigate('/leaderboard')}
        >
          <Trophy className="h-4 w-4 text-yellow-500" />
          Leaderboard
        </Button>
      </div>


      {/* Stats Cards */}
      {stats && stats.totalInterviews > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <Card>
            <CardContent className="pt-3 sm:pt-4 pb-2 sm:pb-3 px-3 sm:px-6">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] sm:text-xs mb-1">
                <Trophy className="h-3 sm:h-3.5 w-3 sm:w-3.5 shrink-0" />
                <span className="truncate">Interviews</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold">{stats.totalInterviews}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 sm:pt-4 pb-2 sm:pb-3 px-3 sm:px-6">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] sm:text-xs mb-1">
                <BarChart3 className="h-3 sm:h-3.5 w-3 sm:w-3.5 shrink-0" />
                <span className="truncate">Avg Score</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold">
                {stats.averageScore !== null
                  ? stats.averageScore.toFixed(1)
                  : '--'}
                <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                  /10
                </span>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 sm:pt-4 pb-2 sm:pb-3 px-3 sm:px-6">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] sm:text-xs mb-1">
                <Star className="h-3 sm:h-3.5 w-3 sm:w-3.5 shrink-0" />
                <span className="truncate">Best Score</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold">
                {stats.bestScore !== null
                  ? stats.bestScore.toFixed(1)
                  : '--'}
                <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                  /10
                </span>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 sm:pt-4 pb-2 sm:pb-3 px-3 sm:px-6">
              <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] sm:text-xs mb-1">
                <TrendingUp className="h-3 sm:h-3.5 w-3 sm:w-3.5 shrink-0" />
                <span className="truncate">Difficulty</span>
              </div>
              <div className="flex gap-1 sm:gap-2 mt-1 flex-wrap">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <Badge key={d} variant="outline" className={`text-[9px] sm:text-[10px] px-1 sm:px-1.5 ${difficultyColors[d]}`}>
                    {d.charAt(0).toUpperCase()}: {stats.byDifficulty[d].count}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Load error (e.g. API down or not signed in) */}
      {loadError && (
        <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive flex flex-wrap items-center justify-between gap-2">
          <span>{loadError}</span>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" className="h-7" onClick={() => loadData()}>
              Retry
            </Button>
            <Button variant="ghost" size="sm" className="h-7" onClick={() => setLoadError(null)}>
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Start interview error (e.g. plan limit or API returned HTML) */}
      {startError && (
        <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-center justify-between gap-2">
          <span>{startError}</span>
          <Button variant="ghost" size="sm" className="shrink-0 h-7" onClick={() => setStartError(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Sort & Difficulty Filter */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm text-muted-foreground">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as QuestionSortBy)}
            className="h-8 rounded-md border border-input bg-background px-2 text-sm"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <span className="text-sm text-muted-foreground shrink-0">Difficulty:</span>
          {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
            <Button
              key={d}
              variant={filter === d ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(d)}
              className="capitalize"
            >
              {d === 'all' ? 'All' : d}
              <span className="ml-1 text-xs opacity-70">
                (
                {d === 'all'
                  ? totalQuestions
                  : countsByDifficulty[d]}
                )
              </span>
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto shrink-0">
          <Globe className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            value={interviewLang}
            onChange={(e) => {
              setInterviewLang(e.target.value);
              localStorage.setItem('preferred-learn-language', e.target.value);
              if (!isArabicLang(e.target.value)) {
                setInterviewDialect('ar');
                localStorage.setItem('preferred-learn-dialect', 'ar');
              }
            }}
            className="h-8 rounded-md border border-input bg-background px-2 text-sm"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
            ))}
          </select>
          {isArabicLang(interviewLang) && (
            <select
              value={interviewDialect}
              onChange={(e) => {
                setInterviewDialect(e.target.value);
                localStorage.setItem('preferred-learn-dialect', e.target.value);
              }}
              className="h-8 rounded-md border border-input bg-background px-2 text-sm"
            >
              {ARABIC_DIALECTS.map((d) => (
                <option key={d.code} value={d.code}>{d.nativeName}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Question Cards */}
      {displayedQuestions.length === 0 && !loadError ? (
        <Card className="p-8 sm:p-12 text-center">
          <CardContent className="pt-0">
            <Swords className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No questions available</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto mb-4">
              {selectedCategory === 'ALL'
                ? 'Interview questions are not loaded yet. Try another category or refresh the page.'
                : `No questions in this category yet. Try "All" or another category.`}
            </p>
            <Button variant="outline" size="sm" onClick={() => loadData()}>
              Refresh
            </Button>
          </CardContent>
        </Card>
      ) : (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedQuestions.map((q) => (
          <Card
            key={q.slug}
            className="hover:shadow-md transition-shadow group flex flex-col"
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base">{q.title}</CardTitle>
                  <CardDescription className="mt-1 line-clamp-2 text-xs">
                    {q.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <Badge className={difficultyColors[q.difficulty]}>
                    {q.difficulty}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {q.category}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] gap-1">
                    <Clock className="h-2.5 w-2.5" />
                    {q.estimatedMinutes}m
                  </Badge>
                  {q.isCodingQuestion && (
                    <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] gap-1">
                      <Code2 className="h-2.5 w-2.5" />
                      Coding
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {q.keyTopics.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                  {q.keyTopics.length > 4 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      +{q.keyTopics.length - 4}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {q.attemptsCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Target className="h-3 w-3" />
                      {q.attemptsCount} attempt{q.attemptsCount !== 1 ? 's' : ''}
                    </span>
                  )}
                  {q.bestScore !== null && (
                    <span className="flex items-center gap-1">
                      Best: <ScoreDisplay score={q.bestScore} />
                      /10
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  onClick={() => handleStart(q.slug)}
                  disabled={starting === q.slug}
                  className="gap-1"
                >
                  {starting === q.slug ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {q.attemptsCount > 0 ? 'Retry' : 'Start'}
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && displayedQuestions.length > 0 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
            {totalQuestions > 0 && (
              <span className="ml-1">
                ({totalQuestions} total)
              </span>
            )}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Past Results History */}
      {results.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="h-5 w-5 text-muted-foreground" />
              Past Interview Results
            </h2>
            {results.length > 5 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHistory(!showHistory)}
              >
                {showHistory ? 'Show Less' : `Show All (${results.length})`}
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {(showHistory ? results : results.slice(0, 5)).map((r) => {
              const scoreVal = r.overallScore ?? 0;
              const scoreClr =
                scoreVal >= 8
                  ? 'text-emerald-500'
                  : scoreVal >= 6
                    ? 'text-yellow-500'
                    : scoreVal >= 4
                      ? 'text-orange-500'
                      : 'text-red-500';

              return (
                <Card
                  key={r.id}
                  className="hover:shadow-sm transition-shadow cursor-pointer"
                  onClick={() => navigate(`/interview/results/${r.id}`)}
                >
                  <CardContent className="py-3 px-4">
                    <div className="flex items-center gap-4">
                      {/* Score */}
                      <div className="text-center shrink-0 w-14">
                        <p className={`text-xl font-bold tabular-nums ${scoreClr}`}>
                          {scoreVal.toFixed(1)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">/10</p>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {r.session?.title || r.questionSlug}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span>
                            {r.completedAt
                              ? new Date(r.completedAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })
                              : 'In progress'}
                          </span>
                          {r.durationSeconds && (
                            <span className="flex items-center gap-0.5">
                              <Clock className="h-3 w-3" />
                              {Math.floor(r.durationSeconds / 60)}m
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Score badges (compact) */}
                      <div className="hidden sm:flex items-center gap-1.5">
                        {r.requirements !== null && (
                          <Badge variant="outline" className="text-[10px] py-0">
                            Req: {r.requirements.toFixed(0)}
                          </Badge>
                        )}
                        {r.highLevelDesign !== null && (
                          <Badge variant="outline" className="text-[10px] py-0">
                            HLD: {r.highLevelDesign.toFixed(0)}
                          </Badge>
                        )}
                        {r.deepDive !== null && (
                          <Badge variant="outline" className="text-[10px] py-0">
                            DD: {r.deepDive.toFixed(0)}
                          </Badge>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (r.sessionId) {
                              navigate(`/session/${r.sessionId}`);
                            } else {
                              navigate(`/interview/results/${r.id}`);
                            }
                          }}
                          title="View chat transcript"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/interview/results/${r.id}`);
                          }}
                          title="View full results"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
