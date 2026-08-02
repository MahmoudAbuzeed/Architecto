import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/admin.service';
import { Loader2, ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';
import { StatusChip } from '@/components/admin/primitives/StatusChip';
import {
  planLabel,
  planTone,
  planAccessLabel,
  grantTypeOf,
  grantLabel,
  grantTone,
} from '@/lib/plan-display';

interface SubscriptionUser {
  name: string;
  email: string;
}

interface SubscriptionItem {
  id: string;
  planSlug: string;
  status: string;
  creditsPerPeriod: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  provider: string;
  providerSubscriptionId: string;
  user: SubscriptionUser;
}

interface PlanGroup {
  planSlug: string;
  _count: number;
}

interface SubscriptionsData {
  subscriptions: SubscriptionItem[];
  total: number;
  totalPages: number;
  estimatedMRR: number;
  activeByPlan: PlanGroup[];
}

export function AdminSubscriptionsPage() {
  const [data, setData] = useState<SubscriptionsData | null>(null);
  const [page, setPage] = useState(1);
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch
    setLoading(true);
    adminService
      .getSubscriptions({ page, plan: planFilter || undefined, status: statusFilter || undefined })
      .then(setData)
      .finally(() => setLoading(false));
  }, [page, planFilter, statusFilter]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Subscriptions</h1>
        <p className="text-muted-foreground">{data?.total || 0} total subscriptions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Estimated MRR</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${data?.estimatedMRR || 0}</div>
          </CardContent>
        </Card>
        {data?.activeByPlan?.map((g) => (
          <Card key={g.planSlug}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {planLabel(g.planSlug)} Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{g._count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={planFilter}
          onChange={(e) => { setPlanFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Plans</option>
          <option value="pro">Pro</option>
          <option value="pro-plus">Pro+</option>
          <option value="team">Team</option>
        </select>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="PAST_DUE">Past Due</option>
          <option value="PAUSED">Paused</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">User</th>
                  <th className="text-left p-3 font-medium">Plan</th>
                  <th className="text-left p-3 font-medium">Status</th>
                  <th className="text-left p-3 font-medium">Access</th>
                  <th className="text-left p-3 font-medium">Period Start</th>
                  <th className="text-left p-3 font-medium">Period End</th>
                  <th className="text-left p-3 font-medium">Grant</th>
                </tr>
              </thead>
              <tbody>
                {data?.subscriptions?.map((s) => (
                  <tr key={s.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">
                      <div>
                        <div className="font-medium">{s.user.name}</div>
                        <div className="text-xs text-muted-foreground">{s.user.email}</div>
                      </div>
                    </td>
                    <td className="p-3">
                      <StatusChip tone={planTone(s.planSlug)}>{planLabel(s.planSlug)}</StatusChip>
                    </td>
                    <td className="p-3">
                      <Badge variant={s.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {planAccessLabel(s.planSlug, s.status)}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {new Date(s.currentPeriodStart).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {new Date(s.currentPeriodEnd).toLocaleDateString()}
                    </td>
                    <td
                      className="p-3"
                      title={`${s.provider ? `${s.provider}: ` : ''}${s.providerSubscriptionId}`}
                    >
                      <StatusChip tone={grantTone(grantTypeOf(s.providerSubscriptionId))}>
                        {grantLabel(grantTypeOf(s.providerSubscriptionId))}
                      </StatusChip>
                    </td>
                  </tr>
                ))}
                {data?.subscriptions?.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No subscriptions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {data?.totalPages || 1}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" disabled={page >= (data?.totalPages || 1)} onClick={() => setPage(page + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
