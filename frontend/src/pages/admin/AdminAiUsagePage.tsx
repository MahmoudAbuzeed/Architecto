import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/admin.service';
import { Loader2, Flame, Users as UsersIcon, Layers } from 'lucide-react';

interface TopUsersResponse {
  period: { start: string; end: string };
  totalUsers: number;
  users: Array<{
    userId: string;
    email: string;
    name: string | null;
    currentCredits: number;
    totalCreditsUsed: number;
    creditsInPeriod: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCost: number;
    transactionCount: number;
    lastActivity: string;
    topFeature: string;
    topModel: string;
  }>;
}

interface ByFeatureResponse {
  period: { start: string; end: string };
  features: Array<{
    feature: string;
    credits: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCost: number;
    txCount: number;
  }>;
  transactionCount: number;
}

const formatTokens = (n: number) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
};

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

export function AdminAiUsagePage() {
  const [topUsers, setTopUsers] = useState<TopUsersResponse | null>(null);
  const [byFeature, setByFeature] = useState<ByFeatureResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const load = () => {
    setLoading(true);
    const params = {
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };
    Promise.all([
      adminService.getTopAiUsers({ ...params, limit: 25 }),
      adminService.getAiUsageByFeature(params),
    ])
      .then(([users, features]) => {
        setTopUsers(users);
        setByFeature(features);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading && !topUsers) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const maxFeatureCredits = byFeature?.features.reduce((m, f) => Math.max(m, f.credits), 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Claude AI Usage</h1>
        <p className="text-muted-foreground">
          Top AI consumers and per-feature breakdown (internal usage units). Use this to find runaway flows or abusive users.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 items-end">
        <div>
          <label className="text-xs text-muted-foreground">Start Date</label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-40"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground">End Date</label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-40"
          />
        </div>
        <Button onClick={load} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topUsers?.totalUsers ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Unique users with AI usage</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Distinct Features</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{byFeature?.features.length ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">AI-powered flows in use</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total API Calls</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{byFeature?.transactionCount ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">In selected period</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top 25 Users by AI Usage</CardTitle>
        </CardHeader>
        <CardContent>
          {!topUsers || topUsers.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No usage in this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">#</th>
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-right p-3 font-medium">AI usage</th>
                    <th className="text-right p-3 font-medium">Est. Cost</th>
                    <th className="text-right p-3 font-medium">Input</th>
                    <th className="text-right p-3 font-medium">Output</th>
                    <th className="text-right p-3 font-medium">Calls</th>
                    <th className="text-left p-3 font-medium">Top Feature</th>
                    <th className="text-left p-3 font-medium">Last Activity</th>
                    <th className="text-right p-3 font-medium">Internal balance</th>
                  </tr>
                </thead>
                <tbody>
                  {topUsers.users.map((u, idx) => (
                    <tr key={u.userId} className="border-b hover:bg-muted/30">
                      <td className="p-3 text-muted-foreground font-mono">{idx + 1}</td>
                      <td className="p-3">
                        <Link
                          to={`/admin/users/${u.userId}`}
                          className="text-primary hover:underline font-medium"
                        >
                          {u.name || u.email}
                        </Link>
                        {u.name && (
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        )}
                      </td>
                      <td className="p-3 text-right font-mono font-bold">
                        {u.creditsInPeriod.toLocaleString()}
                      </td>
                      <td className="p-3 text-right font-mono">${u.estimatedCost.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono">{formatTokens(u.inputTokens)}</td>
                      <td className="p-3 text-right font-mono">{formatTokens(u.outputTokens)}</td>
                      <td className="p-3 text-right font-mono">{u.transactionCount}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="font-mono text-xs">
                          {u.topFeature}
                        </Badge>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {formatDate(u.lastActivity)}
                      </td>
                      <td className="p-3 text-right font-mono text-xs text-muted-foreground">
                        {u.currentCredits.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI usage by Feature</CardTitle>
        </CardHeader>
        <CardContent>
          {!byFeature || byFeature.features.length === 0 ? (
            <p className="text-sm text-muted-foreground">No usage in this period.</p>
          ) : (
            <div className="space-y-2">
              {byFeature.features.map((f) => {
                const pct = maxFeatureCredits > 0 ? (f.credits / maxFeatureCredits) * 100 : 0;
                const isUnknown = f.feature === 'unknown';
                return (
                  <div key={f.feature} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={isUnknown ? 'destructive' : 'outline'}
                          className="font-mono text-xs"
                        >
                          {f.feature}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {f.txCount} calls · {formatTokens(f.inputTokens)} in ·{' '}
                          {formatTokens(f.outputTokens)} out
                        </span>
                      </div>
                      <div className="font-mono">
                        <span className="font-bold">{f.credits.toLocaleString()}</span>
                        <span className="text-muted-foreground ml-2">
                          ${f.estimatedCost.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isUnknown ? 'bg-destructive' : 'bg-primary'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
