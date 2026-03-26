import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { teamService } from '@/services/team.service';
import type { TeamAnalytics, MemberLearningDetails, MemberCategoryProgress } from '@/types';
import { useCategoriesStore } from '@/store/categories.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Trophy,
  BookOpen,
  Users,
  Flame,
  ArrowUpDown,
  Eye,
  Loader2,
  Star,
  Target,
  Zap,
  GraduationCap,
} from 'lucide-react';

const roleColors: Record<string, string> = {
  OWNER: 'bg-amber-500/10 text-amber-600',
  ADMIN: 'bg-blue-500/10 text-blue-600',
  MEMBER: 'bg-green-500/10 text-green-600',
  VIEWER: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
};

const levelColors: Record<string, string> = {
  BEGINNER: 'text-green-600 bg-green-500/10 border-green-500/20',
  INTERMEDIATE: 'text-blue-600 bg-blue-500/10 border-blue-500/20',
  ADVANCED: 'text-purple-600 bg-purple-500/10 border-purple-500/20',
};

type SortKey = 'totalXp' | 'topicsCompleted' | 'currentStreak' | 'categoriesActive';

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function TeamLearningDashboard({ teamId }: { teamId: string }) {
  const { fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const [analytics, setAnalytics] = useState<TeamAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>('totalXp');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{ userId: string; name: string } | null>(null);

  useEffect(() => {
    teamService.getTeamAnalytics(teamId)
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [teamId]);

  const sortedMembers = useMemo(() => {
    if (!analytics) return [];
    const sorted = [...analytics.memberStats].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return sorted;
  }, [analytics, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const maxXp = useMemo(() => {
    if (!analytics?.memberStats.length) return 1;
    return Math.max(...analytics.memberStats.map(m => m.totalXp), 1);
  }, [analytics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p>Failed to load analytics.</p>
      </div>
    );
  }

  const stats = [
    { label: 'Total Team XP', value: analytics.totalXp.toLocaleString(), icon: Trophy, color: 'text-yellow-600', bg: 'bg-yellow-500/10' },
    { label: 'Topics Completed', value: analytics.totalTopicsCompleted, icon: BookOpen, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Active Learners', value: `${analytics.activeLearners}/${analytics.memberCount}`, icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Avg Streak', value: `${analytics.avgStreak} days`, icon: Flame, color: 'text-orange-600', bg: 'bg-orange-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
          >
            <Card>
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Member Progress Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Member Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sortedMembers.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No members yet.</p>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">Member</th>
                    <th className="pb-3 pr-4 font-medium">
                      <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('totalXp')}>
                        XP <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="pb-3 pr-4 font-medium hidden sm:table-cell">
                      <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('topicsCompleted')}>
                        Topics <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="pb-3 pr-4 font-medium hidden md:table-cell">
                      <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('categoriesActive')}>
                        Categories <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="pb-3 pr-4 font-medium hidden md:table-cell">
                      <button className="flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => handleSort('currentStreak')}>
                        Streak <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="pb-3 pr-4 font-medium hidden lg:table-cell">Level</th>
                    <th className="pb-3 pr-4 font-medium hidden lg:table-cell">Last Active</th>
                    <th className="pb-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {sortedMembers.map((member, i) => (
                    <motion.tr
                      key={member.userId}
                      className="border-b last:border-0 hover:bg-muted/50 transition-colors"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {member.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{member.name || 'Unknown'}</p>
                            <Badge className={`text-[10px] py-0 ${roleColors[member.role]}`}>{member.role}</Badge>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="min-w-[100px]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-yellow-600">{member.totalXp.toLocaleString()}</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-yellow-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${(member.totalXp / maxXp) * 100}%` }}
                              transition={{ duration: 0.5, delay: i * 0.05 }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 hidden sm:table-cell">
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                          {member.topicsCompleted}
                        </span>
                      </td>
                      <td className="py-3 pr-4 hidden md:table-cell">
                        <span className="flex items-center gap-1">
                          <Target className="h-3.5 w-3.5 text-muted-foreground" />
                          {member.categoriesActive}
                        </span>
                      </td>
                      <td className="py-3 pr-4 hidden md:table-cell">
                        {member.currentStreak > 0 ? (
                          <span className="flex items-center gap-1 text-orange-600">
                            <Flame className="h-3.5 w-3.5" />
                            {member.currentStreak}d
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 hidden lg:table-cell">
                        <Badge className={`text-[10px] border ${levelColors[member.level] || ''}`}>
                          {member.level}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 hidden lg:table-cell">
                        <span className="text-xs text-muted-foreground">{timeAgo(member.lastActivityAt)}</span>
                      </td>
                      <td className="py-3">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedMember({ userId: member.userId, name: member.name })}
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" /> View
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Member Detail Dialog */}
      {selectedMember && (
        <MemberDetailDialog
          teamId={teamId}
          userId={selectedMember.userId}
          memberName={selectedMember.name}
          open={!!selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
}

function MemberDetailDialog({
  teamId,
  userId,
  memberName,
  open,
  onClose,
}: {
  teamId: string;
  userId: string;
  memberName: string;
  open: boolean;
  onClose: () => void;
}) {
  const [details, setDetails] = useState<MemberLearningDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    teamService.getMemberLearning(teamId, userId)
      .then(setDetails)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [teamId, userId, open]);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {memberName?.charAt(0)?.toUpperCase() || '?'}
            </div>
            {memberName}'s Learning Progress
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : !details ? (
          <p className="text-sm text-muted-foreground py-8 text-center">Failed to load details.</p>
        ) : (
          <div className="space-y-6">
            {/* Global Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-yellow-500/10">
                <p className="text-xl font-bold text-yellow-600">{details.totalXp.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-primary/10">
                <p className="text-xl font-bold text-primary">{details.totalTopicsCompleted}</p>
                <p className="text-xs text-muted-foreground">Topics Done</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-blue-500/10">
                <p className="text-xl font-bold text-blue-600">{details.categoriesActive}</p>
                <p className="text-xs text-muted-foreground">Categories</p>
              </div>
            </div>

            {/* Per-Category Breakdown */}
            {details.categories.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No learning activity yet.</p>
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Categories</h3>
                {details.categories.map((cat) => (
                  <CategoryCard key={cat.category} cat={cat} />
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CategoryCard({ cat }: { cat: MemberCategoryProgress }) {
  const { labels: categoryLabels } = useCategoriesStore();
  const label = categoryLabels[cat.category] || cat.category.replace(/_/g, ' ');

  return (
    <motion.div
      className="p-4 rounded-lg border hover:shadow-sm transition-shadow"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <p className="font-medium">{label}</p>
          <Badge className={`text-[10px] border ${levelColors[cat.level] || ''}`}>{cat.level}</Badge>
        </div>
        <span className="text-sm font-semibold text-yellow-600 flex items-center gap-1">
          <Star className="h-3.5 w-3.5" />
          {cat.xp} XP
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span>{cat.completedTopics}/{cat.totalTopics} topics</span>
          <span>{cat.completionPercent}%</span>
        </div>
        <Progress value={cat.completionPercent} className="h-2" />
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        {cat.currentStreak > 0 && (
          <span className="flex items-center gap-1 text-orange-600">
            <Flame className="h-3 w-3" /> {cat.currentStreak}d streak
          </span>
        )}
        {cat.challengesSolved > 0 && (
          <span className="flex items-center gap-1">
            <Zap className="h-3 w-3 text-violet-500" /> {cat.challengesSolved} challenges
          </span>
        )}
        {cat.quizAccuracy > 0 && (
          <span className="flex items-center gap-1">
            <Target className="h-3 w-3 text-green-500" /> {Math.round(cat.quizAccuracy)}% quiz
          </span>
        )}
        {cat.lastActivityAt && (
          <span className="ml-auto">{timeAgo(cat.lastActivityAt)}</span>
        )}
      </div>
    </motion.div>
  );
}
