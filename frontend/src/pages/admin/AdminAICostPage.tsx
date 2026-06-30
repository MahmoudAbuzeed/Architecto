import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/admin.service';
import { Loader2, DollarSign, Cpu, TrendingUp, AlertTriangle, Zap } from 'lucide-react';

interface AICostData {
  period: { start: string; end: string };
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCreditsUsed: number;
  totalEstimatedCost: number;
  totalRevenue: number;
  margin: number;
  recommendedTopUp: number;
  byModel: Record<string, { inputTokens: number; outputTokens: number; cost: number; count: number }>;
  byFeature: Record<
    string,
    {
      inputTokens: number;
      outputTokens: number;
      cacheReadTokens: number;
      cacheCreationTokens: number;
      cost: number;
      count: number;
      cacheHitRate: number;
    }
  >;
  cache: {
    readTokens: number;
    creationTokens: number;
    hitRate: number;
    estimatedSavings: number;
  };
  transactionCount: number;
}

export function AdminAICostPage() {
  const [data, setData] = useState<AICostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadData = () => {
    setLoading(true);
    adminService
      .getAICost({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      })
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Initial load — loading is already true from useState init
    adminService
      .getAICost({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      })
      .then(setData)
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) return null;

  const formatTokens = (n: number) => {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
    return n.toString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Cost Tracker</h1>
        <p className="text-muted-foreground">Anthropic API usage and cost estimation</p>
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
        <Button onClick={loadData} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Estimated Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${data.totalEstimatedCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{data.transactionCount} API calls</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Subscription Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${data.totalRevenue}/mo</div>
            <p className="text-xs text-muted-foreground mt-1">Active subscriptions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Margin</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${data.margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${data.margin.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Revenue - Cost</p>
          </CardContent>
        </Card>
        <Card className={data.recommendedTopUp > 0 ? 'border-orange-300 bg-orange-50/50 dark:bg-orange-950/20' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Recommended Top-up</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">${data.recommendedTopUp.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">120% of estimated cost</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Input Tokens</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTokens(data.totalInputTokens)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Output Tokens</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTokens(data.totalOutputTokens)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Prompt Cache Hit-Rate</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((data.cache?.hitRate ?? 0) * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatTokens(data.cache?.readTokens ?? 0)} cached reads
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cache Savings</CardTitle>
            <Zap className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${(data.cache?.estimatedSavings ?? 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">vs. uncached input price</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cost by Model</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(data.byModel).length === 0 ? (
            <p className="text-sm text-muted-foreground">No usage data in this period</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Model</th>
                    <th className="text-right p-3 font-medium">Calls</th>
                    <th className="text-right p-3 font-medium">Input Tokens</th>
                    <th className="text-right p-3 font-medium">Output Tokens</th>
                    <th className="text-right p-3 font-medium">Estimated Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.byModel).map(([model, stats]) => (
                    <tr key={model} className="border-b">
                      <td className="p-3">
                        <Badge variant="outline">{model}</Badge>
                      </td>
                      <td className="p-3 text-right">{stats.count}</td>
                      <td className="p-3 text-right font-mono">{formatTokens(stats.inputTokens)}</td>
                      <td className="p-3 text-right font-mono">{formatTokens(stats.outputTokens)}</td>
                      <td className="p-3 text-right font-mono font-bold">${stats.cost.toFixed(2)}</td>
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
          <CardTitle className="text-lg">Cost by Feature</CardTitle>
          <p className="text-sm text-muted-foreground">
            Per-feature spend and prompt-cache hit-rate — use this to spot which features carry
            cost and whether the caching levers are landing.
          </p>
        </CardHeader>
        <CardContent>
          {Object.keys(data.byFeature ?? {}).length === 0 ? (
            <p className="text-sm text-muted-foreground">No usage data in this period</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Feature</th>
                    <th className="text-right p-3 font-medium">Calls</th>
                    <th className="text-right p-3 font-medium">Input Tokens</th>
                    <th className="text-right p-3 font-medium">Output Tokens</th>
                    <th className="text-right p-3 font-medium">Cache Hit-Rate</th>
                    <th className="text-right p-3 font-medium">Estimated Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.byFeature)
                    .sort(([, a], [, b]) => b.cost - a.cost)
                    .map(([feature, stats]) => (
                      <tr key={feature} className="border-b">
                        <td className="p-3">
                          <Badge variant="outline">{feature}</Badge>
                        </td>
                        <td className="p-3 text-right">{stats.count}</td>
                        <td className="p-3 text-right font-mono">{formatTokens(stats.inputTokens)}</td>
                        <td className="p-3 text-right font-mono">{formatTokens(stats.outputTokens)}</td>
                        <td className="p-3 text-right font-mono">
                          {(stats.cacheHitRate * 100).toFixed(1)}%
                        </td>
                        <td className="p-3 text-right font-mono font-bold">${stats.cost.toFixed(2)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
