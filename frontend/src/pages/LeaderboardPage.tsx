import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewService } from '@/services/interview.service';
import { SEO } from '@/components/SEO';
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
  Trophy,
  Medal,
  Crown,
  Flame,
  BarChart3,
  Star,
  Target,
  TrendingUp,
  ArrowLeft,
  Minus,
  Swords,
  LayoutGrid,
  Server,
  Puzzle,
  Boxes,
  Blocks,
  Code2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Container,
  Monitor,
  Smartphone,
  Brain,
  Shield,
  Database,
} from 'lucide-react';
import type { LeaderboardEntry, UserRank, LearnCategory } from '@/types';
import { useAuthStore } from '@/store/auth.store';

type SortKey = 'averageScore' | 'bestScore' | 'totalInterviews';

const sortOptions: { key: SortKey; label: string; icon: React.ReactNode }[] = [
  { key: 'averageScore', label: 'Avg Score', icon: <BarChart3 className="h-3.5 w-3.5" /> },
  { key: 'bestScore', label: 'Best Score', icon: <Star className="h-3.5 w-3.5" /> },
  { key: 'totalInterviews', label: 'Most Interviews', icon: <Target className="h-3.5 w-3.5" /> },
];

type CategoryFilter = 'ALL' | LearnCategory;

const categoryOptions: { key: CategoryFilter; label: string; icon: React.ReactNode }[] = [
  { key: 'ALL', label: 'All', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  { key: 'SYSTEM_DESIGN', label: 'System Design', icon: <Server className="h-3.5 w-3.5" /> },
  { key: 'PROBLEM_SOLVING', label: 'Problem Solving', icon: <Puzzle className="h-3.5 w-3.5" /> },
  { key: 'DATA_STRUCTURES', label: 'Data Structures', icon: <Boxes className="h-3.5 w-3.5" /> },
  { key: 'DESIGN_PATTERNS', label: 'Design Patterns', icon: <Blocks className="h-3.5 w-3.5" /> },
  { key: 'DEVOPS', label: 'DevOps', icon: <Container className="h-3.5 w-3.5" /> },
  { key: 'FRONTEND', label: 'Frontend', icon: <Monitor className="h-3.5 w-3.5" /> },
  { key: 'BACKEND', label: 'Backend', icon: <Server className="h-3.5 w-3.5" /> },
  { key: 'MOBILE', label: 'Mobile', icon: <Smartphone className="h-3.5 w-3.5" /> },
  { key: 'AI_ML', label: 'AI & ML', icon: <Brain className="h-3.5 w-3.5" /> },
  { key: 'SECURITY', label: 'Security', icon: <Shield className="h-3.5 w-3.5" /> },
  { key: 'DATA_ENGINEERING', label: 'Data Eng.', icon: <Database className="h-3.5 w-3.5" /> },
];

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-500/20">
        <Crown className="h-4.5 w-4.5 text-yellow-500" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-300/20">
        <Medal className="h-4.5 w-4.5 text-slate-400" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-700/20">
        <Medal className="h-4.5 w-4.5 text-amber-700" />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted">
      <span className="text-sm font-bold text-muted-foreground">
        {rank}
      </span>
    </div>
  );
}

function ScoreBar({ score, max = 10 }: { score: number; max?: number }) {
  const pct = Math.min((score / max) * 100, 100);
  const color =
    score >= 8
      ? 'bg-emerald-500'
      : score >= 6
        ? 'bg-yellow-500'
        : score >= 4
          ? 'bg-orange-500'
          : 'bg-red-500';
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold tabular-nums w-10 text-right">
        {score.toFixed(1)}
      </span>
    </div>
  );
}

export function LeaderboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<UserRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortKey>('averageScore');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);

  // Track horizontal scroll of the category filter so we can show edge fades
  // (mobile only — on sm+ the chips wrap and nothing overflows).
  const catScrollRef = useRef<HTMLDivElement>(null);
  const [catScroll, setCatScroll] = useState({ left: false, right: false });
  const updateCatScroll = useCallback(() => {
    const el = catScrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCatScroll({
      left: scrollLeft > 4,
      right: scrollLeft + clientWidth < scrollWidth - 4,
    });
  }, []);

  const categoryParam = selectedCategory === 'ALL' ? undefined : selectedCategory;
  const categoryLabel = categoryOptions.find((c) => c.key === selectedCategory)!.label;
  const isCodingCategory = ['PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'].includes(selectedCategory);

  useEffect(() => {
    Promise.all([
      interviewService.getLeaderboard(sortBy, 25, categoryParam, page),
      interviewService.getMyRank(categoryParam),
    ])
      .then(([res, rank]) => {
        setLeaderboard(res.entries);
        setTotalPages(res.totalPages);
        setTotalEntries(res.total);
        setMyRank(rank);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sortBy, selectedCategory, page, categoryParam]);

  // Re-measure the category scroll affordance once content mounts (loading→false)
  // and whenever the viewport resizes.
  useEffect(() => {
    updateCatScroll();
    window.addEventListener('resize', updateCatScroll);
    return () => window.removeEventListener('resize', updateCatScroll);
  }, [updateCatScroll, loading]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <SEO title="Leaderboard" description="See the top architects on Architecto — compete and climb the ranks." path="/leaderboard" />
      {/* Back navigation */}
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 mb-4"
        onClick={() => navigate('/dashboard')}
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Back to Dashboard</span>
        <span className="sm:hidden">Back</span>
      </Button>

      {/* Header */}
      <div className="mb-6 sm:mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <Trophy className="h-6 sm:h-8 w-6 sm:w-8 text-yellow-500" />
            Interview Leaderboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Compete with other architects. Complete interviews to climb the ranks.
            {selectedCategory !== 'ALL' && (
              <span className="ml-1 font-medium text-foreground">— {categoryLabel}</span>
            )}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/learn/progress?tab=leaderboard')} className="shrink-0 gap-1.5">
          <Medal className="h-4 w-4 text-yellow-500" />
          <span className="hidden sm:inline">Learn Leaderboard</span>
          <span className="sm:hidden">Learn</span>
        </Button>
      </div>

      {/* Category Filter — wraps on sm+ so nothing is cut off; compact
          horizontal scroll on mobile with edge fades signalling more chips. */}
      <div className="relative mb-6">
        <div
          ref={catScrollRef}
          onScroll={updateCatScroll}
          className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {categoryOptions.map((cat) => (
            <Button
              key={cat.key}
              variant={selectedCategory === cat.key ? 'default' : 'outline'}
              size="sm"
              className="gap-1.5 shrink-0"
              onClick={() => { setSelectedCategory(cat.key); setPage(1); }}
            >
              {cat.icon}
              {cat.label}
            </Button>
          ))}
        </div>
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-background to-transparent transition-opacity sm:hidden ${
            catScroll.left ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent transition-opacity sm:hidden ${
            catScroll.right ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* My Rank Card */}
      {myRank && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Swords className="h-5 w-5 text-primary" />
              Your Standing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Rank</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {myRank.rank != null ? `#${myRank.rank}` : 'N/A'}
                  <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                    /{myRank.totalParticipants}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Avg Score</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {myRank.averageScore.toFixed(1)}
                  <span className="text-xs sm:text-sm text-muted-foreground font-normal">/10</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Best</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {myRank.bestScore.toFixed(1)}
                  <span className="text-xs sm:text-sm text-muted-foreground font-normal">/10</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Interviews</p>
                <p className="text-lg sm:text-2xl font-bold">{myRank.totalInterviews}</p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Streak</p>
                <p className="text-lg sm:text-2xl font-bold flex items-center gap-1">
                  {myRank.currentStreak > 0 && <Flame className="h-4 sm:h-5 w-4 sm:w-5 text-orange-500" />}
                  {myRank.currentStreak}
                  <span className="text-xs sm:text-sm text-muted-foreground font-normal">d</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Difficulty</p>
                <div className="flex gap-1 mt-1 flex-wrap">
                  <Badge variant="outline" className="text-[9px] sm:text-[10px] px-1 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    E:{myRank.easyCount}
                  </Badge>
                  <Badge variant="outline" className="text-[9px] sm:text-[10px] px-1 bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                    M:{myRank.mediumCount}
                  </Badge>
                  <Badge variant="outline" className="text-[9px] sm:text-[10px] px-1 bg-red-500/10 text-red-600 border-red-500/20">
                    H:{myRank.hardCount}
                  </Badge>
                </div>
              </div>
              {isCodingCategory && myRank.problemsSolved !== undefined && (
                <>
                  <div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Solved</p>
                    <p className="text-lg sm:text-2xl font-bold flex items-center gap-1">
                      <Code2 className="h-4 sm:h-5 w-4 sm:w-5 text-blue-500" />
                      {myRank.problemsSolved}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5">Acceptance</p>
                    <p className="text-lg sm:text-2xl font-bold flex items-center gap-1">
                      <CheckCircle className="h-4 sm:h-5 w-4 sm:w-5 text-emerald-500" />
                      {(myRank.acceptanceRate ?? 0).toFixed(0)}%
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {!myRank && (
        <Card className="mb-6 border-dashed">
          <CardContent className="py-6 text-center">
            <Trophy className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground mb-3">
              You haven't completed any interviews yet. Finish one to appear on the leaderboard!
            </p>
            <Button onClick={() => navigate('/interview')} className="gap-1.5">
              <Swords className="h-4 w-4" />
              Start an Interview
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sort Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-sm text-muted-foreground shrink-0">Sort by:</span>
        {sortOptions.map((opt) => (
          <Button
            key={opt.key}
            variant={sortBy === opt.key ? 'default' : 'outline'}
            size="sm"
            className="gap-1.5"
            onClick={() => { setSortBy(opt.key); setPage(1); }}
          >
            {opt.icon}
            {opt.label}
          </Button>
        ))}
      </div>

      {/* Leaderboard Table */}
      {leaderboard.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <CardTitle className="text-lg mb-1">No rankings yet</CardTitle>
            <CardDescription>
              Be the first to complete an interview and claim the top spot!
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left py-3 px-4 w-16">Rank</th>
                  <th className="text-left py-3 px-2">User</th>
                  <th className="text-left py-3 px-2 hidden sm:table-cell">Avg Score</th>
                  <th className="text-center py-3 px-2 hidden md:table-cell">Best</th>
                  <th className="text-center py-3 px-2">Interviews</th>
                  <th className="text-center py-3 px-2 hidden lg:table-cell">Easy</th>
                  <th className="text-center py-3 px-2 hidden lg:table-cell">Medium</th>
                  <th className="text-center py-3 px-2 hidden lg:table-cell">Hard</th>
                  <th className="text-center py-3 px-2 hidden md:table-cell">Streak</th>
                  {isCodingCategory && (
                    <>
                      <th className="text-center py-3 px-2 hidden lg:table-cell">Solved</th>
                      <th className="text-center py-3 px-2 hidden lg:table-cell">Accept %</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry) => {
                  const isMe = entry.userId === user?.id;
                  return (
                    <tr
                      key={entry.userId}
                      className={`border-b last:border-0 transition-colors ${
                        isMe
                          ? 'bg-primary/5 font-medium'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <RankBadge rank={entry.rank} />
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/40 to-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                            {entry.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {entry.userName}
                              {isMe && (
                                <Badge variant="outline" className="ml-2 text-[10px] py-0">
                                  You
                                </Badge>
                              )}
                            </p>
                            {entry.currentStreak > 0 && (
                              <p className="text-[10px] text-orange-500 flex items-center gap-0.5">
                                <Flame className="h-2.5 w-2.5" />
                                {entry.currentStreak} day streak
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 hidden sm:table-cell w-40">
                        <ScoreBar score={entry.averageScore} />
                      </td>
                      <td className="py-3 px-2 text-center hidden md:table-cell">
                        <span className="text-sm font-semibold tabular-nums">
                          {entry.bestScore.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className="text-sm tabular-nums font-medium">
                          {entry.totalInterviews}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center hidden lg:table-cell">
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          {entry.easyCount}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center hidden lg:table-cell">
                        <Badge variant="outline" className="text-[10px] bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                          {entry.mediumCount}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center hidden lg:table-cell">
                        <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-600 border-red-500/20">
                          {entry.hardCount}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-center hidden md:table-cell">
                        {entry.currentStreak > 0 ? (
                          <span className="text-sm font-medium flex items-center justify-center gap-0.5 text-orange-500">
                            <Flame className="h-3.5 w-3.5" />
                            {entry.currentStreak}
                          </span>
                        ) : (
                          <Minus className="h-3.5 w-3.5 mx-auto text-muted-foreground" />
                        )}
                      </td>
                      {isCodingCategory && (
                        <>
                          <td className="py-3 px-2 text-center hidden lg:table-cell">
                            <span className="text-sm font-semibold tabular-nums text-blue-600">
                              {entry.problemsSolved ?? 0}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-center hidden lg:table-cell">
                            <span className="text-sm tabular-nums">
                              {(entry.acceptanceRate ?? 0).toFixed(0)}%
                            </span>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && leaderboard.length > 0 && (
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
            {totalEntries > 0 && (
              <span className="ml-1">
                ({totalEntries} total)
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

      {/* CTA at bottom */}
      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground mb-3">
          Want to improve your ranking? Practice makes perfect.
        </p>
        <Button onClick={() => navigate('/interview')} className="gap-1.5">
          <Swords className="h-4 w-4" />
          Practice Now
          <TrendingUp className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
