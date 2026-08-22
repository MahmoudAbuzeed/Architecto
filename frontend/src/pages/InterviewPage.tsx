import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { interviewService } from '@/services/interview.service';
import { trackInteraction } from '@/lib/activity-tracker';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Loader2, Play, Trophy, Clock, Target, BarChart3, Star, Swords,
  History, ExternalLink, MessageSquare, Lock,
  LayoutGrid, Code2, ChevronLeft, ChevronRight, ArrowLeft,
} from 'lucide-react';
import type { InterviewQuestion, InterviewStats, InterviewResult, LearnCategory } from '@/types';
import type { QuestionSortBy } from '@/services/interview.service';
import { BranchGallery } from '@/components/learn/BranchGallery';
import { LanguagePicker } from '@/components/learn/LanguagePicker';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { useCategoriesStore } from '@/store/categories.store';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { isArabic as isArabicLang } from '@/lib/languages';
import { SEO } from '@/components/SEO';

const PAGE_SIZE = 12;

const sortOptions: { value: QuestionSortBy; label: string }[] = [
  { value: 'difficulty', label: 'Difficulty' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
  { value: 'estimatedMinutes', label: 'Duration' },
  { value: 'usageCount', label: 'Most Used' },
];

const difficultyColors: Record<string, string> = {
  easy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  hard: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const difficultyAccent: Record<string, string> = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444',
};

function ScoreDisplay({ score }: { score: number | null }) {
  if (score === null) return null;
  const color = score >= 8 ? 'text-emerald-500' : score >= 6 ? 'text-amber-500' : 'text-red-500';
  return <span className={`font-bold ${color}`}>{score.toFixed(1)}</span>;
}

export function InterviewPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings: teamSettings } = useTeamSettings();
  const { branches, labels: categoryLabels, fetchCategories, isLoaded: categoriesLoaded } = useCategoriesStore();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const isFreeUser = useIsFreeUser();
  const prepLocked = useAuthStore((s) => !!s.user?.freeInterviewPrepLocked);
  const lockFreeInterviewPrep = useAuthStore((s) => s.lockFreeInterviewPrep);
  const leaderboardEnabled = isFeatureEnabled('leaderboard');

  const categoryParam = searchParams.get('category') as LearnCategory | null;
  const selectedCategory: 'ALL' | LearnCategory = categoryParam ?? 'ALL';
  const showHub = !categoryParam;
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

  const [interviewLang, setInterviewLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [interviewDialect, setInterviewDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

   
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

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
        setLoadError(err?.response?.data?.message || err?.message || 'Could not load interview data.');
        setQuestions([]);
        setTotalQuestions(0);
        setTotalPages(1);
        setStats(null);
        setResults([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { setPage(1); }, [categoryParam, sortBy, filter]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!showHub) loadData(); }, [categoryParam, page, sortBy, filter]);

  const handleStart = async (slug: string) => {
    // Proactive "one free try, then locked": a free user who has spent their one
    // interview-prep session gets the upgrade prompt without a doomed request.
    if (prepLocked) {
      useChatStore.getState().setShowUpgradeToPro(true, 'interview');
      return;
    }
    setStartError(null);
    setStarting(slug);
    const effectiveLang = isArabicLang(interviewLang) ? interviewDialect : interviewLang;
    try {
      const res = await interviewService.startInterview(slug, effectiveLang !== 'en' ? effectiveLang : undefined, { suppressErrorToast: true });
      const sessionId = res?.sessionId;
      if (sessionId) {
        trackInteraction('interview_started', { slug });
        // Free user just spent their one free interview practice — lock optimistically
        // so it's gated immediately (the server confirms on next profile load).
        if (isFreeUser) lockFreeInterviewPrep();
        if (res.question) sessionStorage.setItem(`interview-question-${sessionId}`, JSON.stringify(res.question));
        navigate(`/session/${sessionId}`);
      } else {
        setStartError((res as { message?: string })?.message || 'Could not start interview.');
      }
    } catch (error: unknown) {
      // Free-taste spent / Pro gate → show the upgrade prompt instead of a generic error.
      const data = (error as { response?: { data?: { message?: string; code?: string } } })?.response?.data;
      if (data?.code === 'UPGRADE_REQUIRED') {
        lockFreeInterviewPrep();
        useChatStore.getState().setShowUpgradeToPro(true, 'interview');
      } else {
        setStartError(data?.message || 'Failed to start interview.');
      }
    } finally {
      setStarting(null);
    }
  };

  // Shown to a free user who has spent their one free interview practice.
  const lockedBanner = prepLocked ? (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <Lock className="h-4 w-4 text-amber-500 shrink-0" />
        <p className="text-xs sm:text-sm text-muted-foreground">
          You've used your free interview practice.{' '}
          <span className="text-foreground font-medium">Go Pro for unlimited reps.</span>
        </p>
      </div>
      <Button size="sm" className="h-7 text-xs shrink-0" onClick={() => useChatStore.getState().setShowUpgradeToPro(true, 'interview')}>
        Upgrade
      </Button>
    </div>
  ) : null;

  if (teamSettings?.hideInterview === true) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
          <Swords className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Interview Mode Unavailable</h2>
        <p className="text-muted-foreground text-sm">Interview mode has been disabled for your team.</p>
        <Button className="mt-6" variant="outline" onClick={() => navigate('/learn')}>Go to Learn Mode</Button>
      </div>
    );
  }

  // ── Hub view — reuse BranchGallery with interview branding ─────────────────
  if (showHub) {
    if (categoriesLoading) {
      return (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }
    return (
      <div className="interview-page">
        <SEO title="Interview Prep" description="Browse interview questions or start a timed mock interview — 24 roles, 111 topics." path="/interview" />
        {/* Top action strip */}
        <div className="border-b border-border/20 bg-background/60 backdrop-blur-xl">
          <div className="container mx-auto max-w-6xl px-4 py-2.5 flex items-center justify-between">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground -ml-2" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Button>
            <div className="flex items-center gap-1.5">
              <Button size="sm" className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 px-3 shadow-sm shadow-blue-600/20" onClick={() => navigate('/interview/mock')}>
                <Target className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Mock Interview</span>
              </Button>
              {leaderboardEnabled && (
                <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8 px-3 border-border/50" onClick={() => navigate('/leaderboard')}>
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Leaderboard</span>
                </Button>
              )}
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground text-xs h-8 px-3" onClick={() => setSearchParams({ category: 'ALL' })}>
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Browse All</span>
              </Button>
            </div>
          </div>
        </div>
        {lockedBanner && (
          <div className="container mx-auto max-w-6xl px-4 pt-4">{lockedBanner}</div>
        )}
        <BranchGallery
          branches={branches}
          onSelect={(slug) => setSearchParams({ category: slug })}
          title="Interview Prep"
          subtitle="Pick a discipline to browse interview questions — or jump straight into a timed mock interview."
          showCalendarLink={false}
        />
      </div>
    );
  }

  // ── Questions list view ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="interview-page">
      <SEO title="Interview Prep" description="Browse interview questions — 24 roles, 111 topics." path="/interview" />
      <div className="container mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button variant="ghost" size="sm" className="gap-1.5 shrink-0 -ml-2 text-xs" onClick={() => setSearchParams({})}>
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Tracks</span>
              <span className="sm:hidden">Back</span>
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 tracking-tight">
                <Swords className="h-6 sm:h-7 w-6 sm:w-7 text-primary shrink-0" />
                <span className="truncate">
                  {selectedCategory === 'ALL' ? 'All Interview Questions' : `${categoryLabels[selectedCategory] ?? selectedCategory} Interviews`}
                </span>
              </h1>
              <p className="text-muted-foreground mt-0.5 text-xs">Practice with an AI interviewer · scored on 5 dimensions</p>
            </div>
          </div>
          {leaderboardEnabled && (
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0 w-full sm:w-auto text-xs h-7" onClick={() => navigate('/leaderboard')}>
              <Trophy className="h-3.5 w-3.5 text-amber-500" /> Leaderboard
            </Button>
          )}
        </motion.div>

        {lockedBanner}

        {/* Stats Ribbon */}
        {stats && stats.totalInterviews > 0 && (
          <motion.div
            className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-card/60 backdrop-blur-xl mb-8"
            style={{ borderTopWidth: 2, borderTopColor: '#6366f1' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center divide-x divide-border/50">
              {[
                { icon: Trophy, label: 'Interviews', value: stats.totalInterviews },
                { icon: BarChart3, label: 'Avg Score', value: stats.averageScore !== null ? stats.averageScore.toFixed(1) : '--', suffix: '/10' },
                { icon: Star, label: 'Best Score', value: stats.bestScore !== null ? stats.bestScore.toFixed(1) : '--', suffix: '/10' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="flex-1 flex items-center gap-3 px-5 py-5 sm:px-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08 }}
                >
                  <stat.icon className="h-4 w-4 text-muted-foreground/60 shrink-0 hidden sm:block" />
                  <div>
                    <p className="text-2xl font-bold tabular-nums tracking-tight">
                      {stat.value}<span className="text-sm font-normal text-muted-foreground">{stat.suffix || ''}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground tracking-wide uppercase">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
              <motion.div
                className="flex-1 px-5 py-4 sm:px-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <p className="text-[11px] text-muted-foreground tracking-wide uppercase mb-2">Difficulty</p>
                <div className="flex gap-1.5 flex-wrap">
                  {(['easy', 'medium', 'hard'] as const).map((d) => (
                    <Badge key={d} variant="outline" className={`text-[10px] px-1.5 ${difficultyColors[d]}`}>
                      {d.charAt(0).toUpperCase()}: {stats.byDifficulty[d].count}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Errors */}
        {loadError && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive flex flex-wrap items-center justify-between gap-2">
            <span>{loadError}</span>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => loadData()}>Retry</Button>
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setLoadError(null)}>Dismiss</Button>
            </div>
          </div>
        )}
        {startError && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive flex items-center justify-between gap-2">
            <span>{startError}</span>
            <Button variant="ghost" size="sm" className="shrink-0 h-7 text-xs" onClick={() => setStartError(null)}>Dismiss</Button>
          </div>
        )}

        {/* Filters bar */}
        <motion.div
          className="flex flex-wrap items-center gap-3 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as QuestionSortBy)}
              className="h-7 rounded-lg border border-border/60 bg-background/80 px-2 text-xs"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs text-muted-foreground shrink-0">Difficulty:</span>
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <Button
                key={d}
                variant={filter === d ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(d)}
                className="capitalize text-xs h-7 px-2.5"
              >
                {d === 'all' ? 'All' : d}
                <span className="ml-1 text-[10px] opacity-60">({d === 'all' ? totalQuestions : countsByDifficulty[d]})</span>
              </Button>
            ))}
          </div>
          <div className="ml-auto shrink-0">
            <LanguagePicker
              selectedLang={interviewLang}
              selectedDialect={interviewDialect}
              onLangChange={(code) => {
                setInterviewLang(code);
                localStorage.setItem('preferred-learn-language', code);
                if (!isArabicLang(code)) {
                  setInterviewDialect('ar');
                  localStorage.setItem('preferred-learn-dialect', 'ar');
                }
              }}
              onDialectChange={(code) => {
                setInterviewDialect(code);
                localStorage.setItem('preferred-learn-dialect', code);
              }}
            />
          </div>
        </motion.div>

        {/* Question Cards */}
        {questions.length === 0 && !loadError ? (
          <Card className="p-8 sm:p-12 text-center border-border/40">
            <CardContent className="pt-0">
              <Swords className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No questions available</h3>
              <p className="text-muted-foreground text-sm max-w-md mx-auto mb-4">
                {selectedCategory === 'ALL' ? 'Try another category or refresh.' : 'No questions in this category yet.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => loadData()}>Refresh</Button>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-3"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
          >
            {questions.map((q) => (
              <motion.div
                key={q.slug}
                variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              >
                <QuestionCard
                  question={q}
                  onStart={() => handleStart(q.slug)}
                  isStarting={starting === q.slug}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && questions.length > 0 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="text-xs h-7">
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">
              {page} / {totalPages}
              {totalQuestions > 0 && <span className="ml-1">({totalQuestions} total)</span>}
            </span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="text-xs h-7">
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Past Results */}
        {results.length > 0 && (
          <motion.div
            className="mt-10"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                Past Results
              </h2>
              {results.length > 5 && (
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setShowHistory(!showHistory)}>
                  {showHistory ? 'Show Less' : `Show All (${results.length})`}
                </Button>
              )}
            </div>
            <div className="space-y-1.5">
              {(showHistory ? results : results.slice(0, 5)).map((r) => {
                const scoreVal = r.overallScore ?? 0;
                const scoreClr = scoreVal >= 8 ? 'text-emerald-500' : scoreVal >= 6 ? 'text-amber-500' : scoreVal >= 4 ? 'text-orange-500' : 'text-red-500';
                return (
                  <Card
                    key={r.id}
                    className="hover:shadow-sm transition-shadow cursor-pointer border-border/40 bg-card/60"
                    onClick={() => navigate(`/interview/results/${r.id}`)}
                  >
                    <CardContent className="py-3 px-4">
                      <div className="flex items-center gap-4">
                        <div className="text-center shrink-0 w-12">
                          <p className={`text-lg font-bold tabular-nums ${scoreClr}`}>{scoreVal.toFixed(1)}</p>
                          <p className="text-[9px] text-muted-foreground">/10</p>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{r.session?.title || r.questionSlug}</p>
                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                            <span>{r.completedAt ? new Date(r.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'In progress'}</span>
                            {r.durationSeconds && (
                              <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{Math.floor(r.durationSeconds / 60)}m</span>
                            )}
                          </div>
                        </div>
                        <div className="hidden sm:flex items-center gap-1">
                          {r.requirements !== null && <Badge variant="outline" className="text-[9px] py-0 px-1">Req: {r.requirements.toFixed(0)}</Badge>}
                          {r.highLevelDesign !== null && <Badge variant="outline" className="text-[9px] py-0 px-1">HLD: {r.highLevelDesign.toFixed(0)}</Badge>}
                          {r.deepDive !== null && <Badge variant="outline" className="text-[9px] py-0 px-1">DD: {r.deepDive.toFixed(0)}</Badge>}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); navigate(r.sessionId ? `/session/${r.sessionId}` : `/interview/results/${r.id}`); }} title="View chat">
                            <MessageSquare className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); navigate(`/interview/results/${r.id}`); }} title="Full results">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ─── Question Card ──────────────────────────────────────────────────────────

function QuestionCard({
  question: q,
  onStart,
  isStarting,
}: {
  question: InterviewQuestion;
  onStart: () => void;
  isStarting: boolean;
}) {
  const accent = difficultyAccent[q.difficulty] || '#6366f1';

  return (
    <TiltCard className="h-full" max={5}>
    <motion.div className="h-full" whileHover={{ y: -3 }} whileTap={{ scale: 0.995 }}>
      <Card
        className="relative h-full flex flex-col overflow-hidden transition-all duration-200 group border-border/50 hover:shadow-lg"
        style={{ borderLeftWidth: 3, borderLeftColor: accent }}
      >
        <SpotlightOverlay color={`${accent}22`} />
        <CardHeader className="pb-2 relative">
          <CardTitle className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors">{q.title}</CardTitle>
          <CardDescription className="text-xs line-clamp-2 mt-1">{q.description}</CardDescription>
        </CardHeader>
        <CardContent className="relative flex-1 flex flex-col justify-between gap-2 pt-0">
          <div>
            <div className="flex flex-wrap gap-1 mb-2">
              <Badge className={`text-[10px] ${difficultyColors[q.difficulty]}`}>{q.difficulty}</Badge>
              <Badge variant="outline" className="text-[10px] py-0">{q.category}</Badge>
              <Badge variant="outline" className="text-[10px] py-0 gap-0.5">
                <Clock className="h-2.5 w-2.5" />{q.estimatedMinutes}m
              </Badge>
              {q.isCodingQuestion && (
                <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px] gap-0.5">
                  <Code2 className="h-2.5 w-2.5" />Coding
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {q.keyTopics.slice(0, 4).map((t) => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted/60 text-muted-foreground">{t}</span>
              ))}
              {q.keyTopics.length > 4 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted/60 text-muted-foreground">+{q.keyTopics.length - 4}</span>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-border/30">
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              {q.attemptsCount > 0 && (
                <span className="flex items-center gap-1"><Target className="h-3 w-3" />{q.attemptsCount} attempt{q.attemptsCount !== 1 ? 's' : ''}</span>
              )}
              {q.bestScore !== null && (
                <span className="flex items-center gap-1">Best: <ScoreDisplay score={q.bestScore} />/10</span>
              )}
            </div>
            <Button
              size="sm"
              onClick={onStart}
              disabled={isStarting}
              className="text-xs h-7 px-2.5 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors"
            >
              {isStarting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 mr-1" />}
              {q.attemptsCount > 0 ? 'Retry' : 'Start'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
    </TiltCard>
  );
}
