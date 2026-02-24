import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/admin.service';
import { Users, CreditCard, Zap, MessageSquare, TrendingUp, Calendar } from 'lucide-react';
import { Loader2 } from 'lucide-react';

interface Stats {
  totalUsers: number;
  signupsToday: number;
  signupsWeek: number;
  signupsMonth: number;
  activeSubscriptions: number;
  subscriptionsByPlan: Record<string, number>;
  totalSessions: number;
  sessionsToday: number;
  totalCreditsUsed: number;
  totalInterviews: number;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!stats) return null;

  const kpis = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      subtitle: `+${stats.signupsToday} today, +${stats.signupsWeek} this week`,
      icon: Users,
    },
    {
      title: 'Active Subscriptions',
      value: stats.activeSubscriptions.toLocaleString(),
      subtitle: Object.entries(stats.subscriptionsByPlan)
        .map(([plan, count]) => `${plan}: ${count}`)
        .join(', ') || 'None',
      icon: CreditCard,
    },
    {
      title: 'Credits Used',
      value: (stats.totalCreditsUsed / 1_000_000).toFixed(1) + 'M',
      subtitle: 'All time',
      icon: Zap,
    },
    {
      title: 'Total Sessions',
      value: stats.totalSessions.toLocaleString(),
      subtitle: `${stats.sessionsToday} today`,
      icon: MessageSquare,
    },
    {
      title: 'Total Interviews',
      value: stats.totalInterviews.toLocaleString(),
      subtitle: 'Completed interviews',
      icon: TrendingUp,
    },
    {
      title: 'Signups This Month',
      value: stats.signupsMonth.toLocaleString(),
      subtitle: `${stats.signupsToday} today`,
      icon: Calendar,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and key metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{kpi.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {Object.keys(stats.subscriptionsByPlan).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Subscriptions Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(stats.subscriptionsByPlan).map(([plan, count]) => (
                <div key={plan} className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm text-muted-foreground capitalize">{plan.replace('-', ' ')}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
