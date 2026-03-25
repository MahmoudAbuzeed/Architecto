import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, BookOpen, Zap, Target, TrendingUp, Award } from 'lucide-react';

interface TeamAnalytics {
  memberCount: number;
  totalSessions: number;
  sessionsByMode: { mode: string; count: number }[];
  totalXp: number;
  totalTopicsCompleted: number;
  activeLearners: number;
  memberStats: {
    userId: string;
    name: string;
    role: string;
    totalXp: number;
    topicsCompleted: number;
    currentStreak: number;
    categoriesActive: number;
  }[];
}

export function KpiDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<TeamAnalytics | null>(null);
  const [teamId, setTeamId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const { data: teams } = await api.get('/teams');
      if (teams.length > 0) {
        const tid = teams[0].id;
        setTeamId(tid);
        const { data } = await api.get(`/teams/${tid}/analytics`);
        setAnalytics(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  if (!teamId || !analytics) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">No Team Found</h1>
        <p className="text-muted-foreground mt-2">Create a team first to view KPI analytics.</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Team Members', value: analytics.memberCount ?? 0, icon: Users, color: 'text-blue-500' },
    { label: 'Total Sessions', value: analytics.totalSessions ?? 0, icon: BookOpen, color: 'text-emerald-500' },
    { label: 'Total XP', value: (analytics.totalXp ?? 0).toLocaleString(), icon: Zap, color: 'text-amber-500' },
    { label: 'Topics Completed', value: analytics.totalTopicsCompleted ?? 0, icon: Target, color: 'text-purple-500' },
    { label: 'Active Learners (7d)', value: analytics.activeLearners ?? 0, icon: TrendingUp, color: 'text-green-500' },
  ];

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Team KPI Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track your team's learning progress and skill growth</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4 text-center">
                <Icon className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Sessions by Mode */}
      {analytics.sessionsByMode.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Sessions by Mode</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              {analytics.sessionsByMode.map((s) => (
                <div key={s.mode} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                  <span className="font-semibold text-lg">{s.count}</span>
                  <Badge variant="outline">{s.mode}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Member Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Award className="h-5 w-5" /> Member Progress</CardTitle>
        </CardHeader>
        <CardContent>
          {analytics.memberStats && analytics.memberStats.length > 0 ? (
            <div className="space-y-3">
              {analytics.memberStats
                .sort((a, b) => b.totalXp - a.totalXp)
                .map((member) => (
                  <div key={member.userId} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{member.name}</h4>
                      <p className="text-xs text-muted-foreground capitalize">{member.role.toLowerCase()}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="text-center">
                        <p className="font-bold text-amber-500">{(member.totalXp ?? 0).toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">XP</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-emerald-500">{member.topicsCompleted}</p>
                        <p className="text-xs text-muted-foreground">Topics</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-orange-500">{member.currentStreak}</p>
                        <p className="text-xs text-muted-foreground">Streak</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">No learning activity yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
