import { useCallback, useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, Flame, Target, BookOpen, Code2,
  Medal, RefreshCw, ChevronRight, ChevronDown,
  Loader2, Zap, Award, TrendingUp, TrendingDown, Activity,
  Globe, Smartphone, Component, BarChart3,
  Cloud, FlaskConical, LayoutDashboard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { learnService } from '@/services/learn.service';
import type { AchievementWithStatus, LearnLeaderboardEntry, LearnAnalytics } from '@/types';
import { AchievementBadge } from '@/components/learn/AchievementBadge';
import { LeaguesPanel } from '@/components/learn/LeaguesPanel';
import { StudyBuddyCard } from '@/components/learn/StudyBuddyCard';
import { ReviewCalendar, ReviewModal } from '@/components/learn/ReviewCalendar';
import { CATEGORY_ICON_COLORS } from '@/lib/learn-categories';
import { useCategoriesStore } from '@/store/categories.store';

const BRANCH_ICONS: Record<string, React.ElementType> = {
  BookOpen, Globe, Smartphone, Component, BarChart3, Cloud, FlaskConical, RefreshCw, LayoutDashboard,
};

export function LearnGamificationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') ?? 'overview');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'SYSTEM_DESIGN');
  const { branches, labels: categoryLabels, fetchCategories } = useCategoriesStore();

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  // Find initial branch from category
  const initialBranch = useMemo(() => {
    const cat = searchParams.get('category') ?? 'SYSTEM_DESIGN';
    return branches.find((b) => b.categories.some((c) => c.slug === cat))?.slug ?? 'architecture';
  }, [branches, searchParams]);
  const [activeBranch, setActiveBranch] = useState(initialBranch);

  const currentBranch = useMemo(
    () => branches.find((b) => b.slug === activeBranch) ?? branches[0],
    [activeBranch, branches],
  );

  const [analytics, setAnalytics] = useState<LearnAnalytics | null>(null);
  const [leaderboard, setLeaderboard] = useState<LearnLeaderboardEntry[]>([]);
  const [teamLeaderboard, setTeamLeaderboard] = useState<LearnLeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<(LearnLeaderboardEntry & { rank: number }) | null>(null);
  const [achievements, setAchievements] = useState<AchievementWithStatus[]>([]);
  const [dueReviews, setDueReviews] = useState<Array<{ topicSlug: string; masteryLevel: string; nextReviewAt: string | null; daysDue: number }>>([]);
  const [loading, setLoading] = useState(true);

  const [expandedBranches, setExpandedBranches] = useState<Set<string>>(new Set([activeBranch]));
  const [reviewSlug, setReviewSlug] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState<{ masteryLevel: string; xpAwarded: number } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsData, lbData, teamLbData, myRankData, achData, reviewData] = await Promise.all([
        learnService.getAnalytics(),
        learnService.getLeaderboard(category),
        learnService.getTeamLeaderboard(category).catch(() => [] as LearnLeaderboardEntry[]),
        learnService.getMyRank(category),
        learnService.getAchievements(),
        learnService.getDueReviews(category),
      ]);
      setAnalytics(analyticsData);
      setLeaderboard(lbData);
      setTeamLeaderboard(teamLbData);
      setMyRank(myRankData);
      setAchievements(achData);
      setDueReviews(reviewData);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleReview(topicSlug: string, quality: number) {
    setReviewLoading(true);
    try {
      const res = await learnService.submitReview(topicSlug, quality);
      setReviewResult({ masteryLevel: res.masteryLevel, xpAwarded: res.xpAwarded });
      setDueReviews((prev) => prev.filter((r) => r.topicSlug !== topicSlug));
    } finally {
      setReviewLoading(false);
    }
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Learn Progress
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track your mastery, compete, and grow every day</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/learn')}>
          <BookOpen className="h-4 w-4 mr-2" /> Back to Learn
        </Button>
      </div>

      {/* Category selector — grouped by branch */}
      <div className="space-y-3">
        {/* Branch tabs */}
        <div className="flex gap-1.5 flex-wrap">
          {branches.map((branch) => {
            const Icon = BRANCH_ICONS[branch.icon] ?? BookOpen;
            const isActive = activeBranch === branch.slug;
            return (
              <Button
                key={branch.slug}
                size="sm"
                variant={isActive ? 'default' : 'ghost'}
                onClick={() => {
                  setActiveBranch(branch.slug);
                  // Auto-select first category in branch if current isn't in it
                  if (!branch.categories.some((c) => c.slug === category)) {
                    setCategory(branch.categories[0]?.slug ?? category);
                  }
                }}
                className={`text-xs h-8 gap-1.5 ${isActive ? '' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {branch.label}
              </Button>
            );
          })}
        </div>

        {/* Category pills within selected branch */}
        <div className="flex gap-1.5 flex-wrap">
          {currentBranch?.categories.map((cat) => (
            <Button
              key={cat.slug}
              size="sm"
              variant={category === cat.slug ? 'default' : 'outline'}
              onClick={() => setCategory(cat.slug)}
              className={`text-xs h-7 ${category === cat.slug ? '' : CATEGORY_ICON_COLORS[cat.slug] ?? ''}`}
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Zap, label: 'Total XP', value: analytics.totalXp.toLocaleString(), color: 'text-yellow-500' },
            { icon: BookOpen, label: 'Topics Done', value: analytics.totalTopicsCompleted, color: 'text-blue-500' },
            { icon: Code2, label: 'Challenges', value: analytics.totalChallengesSolved, color: 'text-green-500' },
            { icon: Target, label: 'Quiz Accuracy', value: `${analytics.quizAccuracy}%`, color: 'text-purple-500' },
          ].map((stat) => (
            <Card key={stat.label} className="text-center">
              <CardContent className="pt-4 pb-3">
                <stat.icon className={`h-5 w-5 mx-auto mb-1.5 ${stat.color}`} />
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Reviews due banner */}
      {dueReviews.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <RefreshCw className="h-5 w-5 text-orange-500" />
            <div>
              <p className="font-semibold text-sm">{dueReviews.length} topic{dueReviews.length > 1 ? 's' : ''} due for review</p>
              <p className="text-xs text-muted-foreground">Complete reviews to maintain your mastery level</p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="border-orange-500/30 text-orange-600" onClick={() => setTab('reviews')}>
            Review Now <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </motion.div>
      )}

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full">
          <TabsTrigger value="overview" className="flex-1 text-xs">Overview</TabsTrigger>
          <TabsTrigger value="leagues" className="flex-1 text-xs">⚔️ League</TabsTrigger>
          <TabsTrigger value="buddies" className="flex-1 text-xs">🤝 Buddies</TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex-1 text-xs">Global</TabsTrigger>
          {teamLeaderboard.length > 0 && (
            <TabsTrigger value="team" className="flex-1 text-xs">
              🏆 Team
            </TabsTrigger>
          )}
          <TabsTrigger value="reviews" className="flex-1 text-xs">
            Reviews {dueReviews.length > 0 && <Badge className="ml-1.5 h-4 px-1 text-xs bg-orange-500">{dueReviews.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex-1 text-xs">
            Badges {unlockedCount > 0 && <span className="ml-1.5 text-xs text-yellow-500">({unlockedCount})</span>}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {analytics && (
            <>
              {/* Activity, velocity & focus areas */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="h-4 w-4" /> Your Momentum
                  </CardTitle>
                  <CardDescription className="text-xs">Topics completed over the last 7 days</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 7-day bar chart */}
                  {(() => {
                    const maxDay = Math.max(1, ...analytics.weeklyActivity.map((d) => d.topicsCompleted));
                    return (
                      <div className="flex items-end justify-between gap-1.5 h-24">
                        {analytics.weeklyActivity.map((d) => {
                          const heightPct = Math.round((d.topicsCompleted / maxDay) * 100);
                          const label = new Date(d.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' });
                          return (
                            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                              <div className="flex w-full flex-1 items-end">
                                <div
                                  className="w-full rounded-t bg-gradient-to-t from-primary to-violet-500"
                                  style={{ height: `${Math.max(d.topicsCompleted > 0 ? 8 : 2, heightPct)}%` }}
                                  title={`${d.topicsCompleted} topic${d.topicsCompleted === 1 ? '' : 's'}`}
                                />
                              </div>
                              <span className="text-[10px] text-muted-foreground">{label}</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* Velocity */}
                  {(() => {
                    const { topicsThisWeek, topicsLastWeek } = analytics.velocity;
                    const up = topicsThisWeek >= topicsLastWeek;
                    const delta = topicsThisWeek - topicsLastWeek;
                    return (
                      <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
                        <span className="text-sm">
                          <span className="font-semibold">{topicsThisWeek}</span>{' '}
                          <span className="text-muted-foreground">topic{topicsThisWeek === 1 ? '' : 's'} this week</span>
                        </span>
                        <span className={`flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-500' : 'text-orange-500'}`}>
                          {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                          {delta === 0 ? 'same as last week' : `${delta > 0 ? '+' : ''}${delta} vs last week`}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Focus areas (learning gaps) */}
                  {analytics.learningGaps.length > 0 && (
                    <div>
                      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Target className="h-3.5 w-3.5" /> Focus areas — closest to finishing
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {analytics.learningGaps.map((g) => (
                          <button
                            key={g.category}
                            onClick={() => navigate(`/learn?category=${g.category}`)}
                            className="rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary/10"
                          >
                            {categoryLabels[g.category] ?? g.category} · {g.percentComplete}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Category Progress — grouped by branch */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" /> Category Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  {branches.map((branch) => {
                    const Icon = BRANCH_ICONS[branch.icon] ?? BookOpen;
                    const isExpanded = expandedBranches.has(branch.slug);
                    const branchCats = analytics.categoryBreakdown.filter((c) =>
                      branch.categories.some((bc) => bc.slug === c.category),
                    );
                    const totalCompleted = branchCats.reduce((sum, c) => sum + c.topicsCompleted, 0);
                    const totalTopics = branchCats.reduce((sum, c) => sum + c.totalTopics, 0);
                    const totalXp = branchCats.reduce((sum, c) => sum + c.xp, 0);
                    const branchPercent = totalTopics > 0 ? Math.round((totalCompleted / totalTopics) * 100) : 0;

                    return (
                      <div key={branch.slug} className="rounded-lg border">
                        <button
                          onClick={() => setExpandedBranches((prev) => {
                            const next = new Set(prev);
                            if (next.has(branch.slug)) next.delete(branch.slug);
                            else next.add(branch.slug);
                            return next;
                          })}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-muted/50 transition-colors rounded-lg"
                        >
                          <Icon className="h-4 w-4 shrink-0" style={{ color: branch.hex }} />
                          <span className="text-sm font-medium flex-1 text-left">{branch.label}</span>
                          <span className="text-xs text-muted-foreground mr-2">
                            {totalCompleted}/{totalTopics} topics • {totalXp} XP
                          </span>
                          <Progress value={branchPercent} className="h-1.5 w-16" />
                          <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                        {isExpanded && (
                          <div className="px-3 pb-3 pt-1 space-y-2.5 border-t ml-2">
                            {branchCats.map((cat) => (
                              <div key={cat.category}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`text-xs font-medium ${CATEGORY_ICON_COLORS[cat.category]}`}>{categoryLabels[cat.category]}</span>
                                  <span className="text-xs text-muted-foreground">{cat.topicsCompleted}/{cat.totalTopics} topics • {cat.xp} XP</span>
                                </div>
                                <Progress value={cat.percentComplete} className="h-1.5" />
                              </div>
                            ))}
                            {branchCats.length === 0 && (
                              <p className="text-xs text-muted-foreground py-1">No progress data yet</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Mastery Overview */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Medal className="h-4 w-4" /> Mastery Overview
                    </CardTitle>
                    <CardDescription className="text-xs">Complete topics to earn mastery. Use spaced repetition to advance levels.</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/learn/calendar')}
                    className="shrink-0 gap-1.5 text-[11px] h-7"
                  >
                    <ChevronRight className="h-3 w-3" />
                    Full calendar
                  </Button>
                </CardHeader>
                <CardContent>
                  <ReviewCalendar
                    dueReviews={dueReviews}
                    masteryBreakdown={analytics.masteryBreakdown}
                    onStartReview={(slug) => setReviewSlug(slug)}
                  />
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leagues" className="mt-4">
          <LeaguesPanel />
        </TabsContent>

        <TabsContent value="buddies" className="mt-4">
          <StudyBuddyCard />
        </TabsContent>

        <TabsContent value="leaderboard" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-500" /> {categoryLabels[category]} Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              {myRank && (
                <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-primary">#{myRank.rank}</span>
                    <div>
                      <p className="font-semibold text-sm">Your Ranking</p>
                      <p className="text-xs text-muted-foreground">{myRank.totalXp} XP • {myRank.challengesSolved} challenges</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-orange-500">
                    <Flame className="h-4 w-4" />
                    <span className="font-bold text-sm">{myRank.currentStreak}d</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {leaderboard.slice(0, 20).map((entry) => (
                  <div key={entry.userId} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <span className={`w-7 text-center font-bold text-sm ${entry.rank <= 3 ? 'text-yellow-500' : 'text-muted-foreground'}`}>
                      {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{entry.name}</p>
                      <p className="text-xs text-muted-foreground">{entry.topicsCompleted} topics • {entry.challengesSolved} challenges</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-yellow-600">{entry.totalXp.toLocaleString()} XP</p>
                      {entry.currentStreak > 0 && (
                        <p className="text-xs text-orange-500 flex items-center justify-end gap-0.5">
                          <Flame className="h-3 w-3" />{entry.currentStreak}d
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {leaderboard.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-6">No rankings yet. Complete topics to appear on the leaderboard!</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Leaderboard Tab */}
        {teamLeaderboard.length > 0 && (
          <TabsContent value="team" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-yellow-500" /> Team {categoryLabels[category]} Rankings
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myRank && teamLeaderboard.some((e) => e.userId === myRank.userId) && (
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-primary">
                        #{teamLeaderboard.findIndex((e) => e.userId === myRank.userId) + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-sm">Your Team Ranking</p>
                        <p className="text-xs text-muted-foreground">{myRank.totalXp} XP • {myRank.challengesSolved} challenges</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-orange-500">
                      <Flame className="h-4 w-4" />
                      <span className="font-bold text-sm">{myRank.currentStreak}d</span>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  {teamLeaderboard.map((entry, idx) => (
                    <div key={entry.userId} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <span className={`w-7 text-center font-bold text-sm ${idx < 3 ? 'text-yellow-500' : 'text-muted-foreground'}`}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{entry.name}</p>
                        <p className="text-xs text-muted-foreground">{entry.topicsCompleted} topics • {entry.challengesSolved} challenges</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-yellow-600">{entry.totalXp.toLocaleString()} XP</p>
                        {entry.currentStreak > 0 && (
                          <p className="text-xs text-orange-500 flex items-center justify-end gap-0.5">
                            <Flame className="h-3 w-3" />{entry.currentStreak}d
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-purple-500" /> Spaced Repetition Reviews
              </CardTitle>
              <CardDescription className="text-xs">
                Regular reviews with SM-2 algorithm strengthen long-term memory retention.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics && (
                <ReviewCalendar
                  dueReviews={dueReviews}
                  masteryBreakdown={analytics.masteryBreakdown}
                  onStartReview={(slug) => setReviewSlug(slug)}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Award className="h-4 w-4 text-yellow-500" /> Achievements
                <Badge variant="secondary" className="ml-auto">{unlockedCount} / {achievements.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {['LEARNING', 'CODING', 'STREAK', 'MASTERY', 'SPECIAL'].map((cat) => {
                const catAchs = achievements.filter((a) => a.category === cat);
                if (!catAchs.length) return null;
                return (
                  <div key={cat} className="mb-6">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">{cat}</h3>
                    <div className="grid grid-cols-5 sm:grid-cols-8 gap-3">
                      {catAchs.map((ach) => (
                        <AchievementBadge key={ach.id} achievement={ach} size="md" />
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={!!reviewSlug} onOpenChange={(open) => { if (!open) { setReviewSlug(null); setReviewResult(null); } }}>
        <DialogContent className="max-w-sm" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Spaced Repetition Review</DialogTitle>
          </DialogHeader>
          {reviewResult ? (
            <div className="text-center py-4 space-y-3">
              <div className="text-4xl">{reviewResult.masteryLevel === 'MASTERED' ? '🥇' : reviewResult.masteryLevel === 'REVIEWED' ? '🥈' : '🥉'}</div>
              <p className="font-bold">Review Complete!</p>
              <p className="text-sm text-muted-foreground">Mastery: <span className="font-semibold text-foreground">{reviewResult.masteryLevel}</span></p>
              {reviewResult.xpAwarded > 0 && <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">+{reviewResult.xpAwarded} XP</Badge>}
              <Button className="w-full" onClick={() => { setReviewSlug(null); setReviewResult(null); }}>Done</Button>
            </div>
          ) : reviewSlug ? (
            <ReviewModal
              topicSlug={reviewSlug}
              onRate={(quality) => handleReview(reviewSlug, quality)}
              onClose={() => setReviewSlug(null)}
              loading={reviewLoading}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
