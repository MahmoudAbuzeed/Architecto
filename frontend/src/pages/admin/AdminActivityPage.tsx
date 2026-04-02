import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/admin.service';
import { Loader2, UserPlus, MessageSquare, CreditCard, GraduationCap, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';

interface ActivityData {
  name?: string;
  email?: string;
  title?: string;
  mode?: string;
  planSlug?: string;
  questionSlug?: string;
  overallScore?: number;
  user?: { name?: string };
}

interface ActivityItem {
  type: string;
  timestamp: string;
  data: ActivityData;
}

const typeConfig: Record<string, { icon: LucideIcon; label: string; color: string }> = {
  signup: { icon: UserPlus, label: 'New Signup', color: 'text-green-600' },
  session: { icon: MessageSquare, label: 'Session', color: 'text-blue-600' },
  subscription_created: { icon: CreditCard, label: 'Subscribed', color: 'text-purple-600' },
  subscription_cancelled: { icon: CreditCard, label: 'Cancelled', color: 'text-red-600' },
  interview: { icon: GraduationCap, label: 'Interview', color: 'text-orange-600' },
};

export function AdminActivityPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch
    setLoading(true);
    adminService
      .getActivity({ page, limit: 50 })
      .then((data) => setActivities(data.activities))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && activities.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const renderActivity = (item: ActivityItem, idx: number) => {
    const config = typeConfig[item.type] || typeConfig.session;
    const Icon = config.icon;
    const d = item.data;

    let description = '';
    switch (item.type) {
      case 'signup':
        description = `${d.name} (${d.email}) signed up`;
        break;
      case 'session':
        description = `${d.user?.name || 'User'} started "${d.title}" (${d.mode})`;
        break;
      case 'subscription_created':
        description = `${d.user?.name || 'User'} subscribed to ${d.planSlug}`;
        break;
      case 'subscription_cancelled':
        description = `${d.user?.name || 'User'} cancelled ${d.planSlug}`;
        break;
      case 'interview':
        description = `${d.user?.name || 'User'} completed ${d.questionSlug}${d.overallScore != null ? ` (${d.overallScore.toFixed(1)}/10)` : ''}`;
        break;
    }

    return (
      <div key={`${item.type}-${idx}`} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30">
        <div className={`mt-0.5 ${config.color}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs shrink-0">
              {config.label}
            </Badge>
            <span className="text-sm truncate">{description}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(item.timestamp).toLocaleString()}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Activity Feed</h1>
        <p className="text-muted-foreground">Recent platform activity</p>
      </div>

      <Card>
        <CardContent className="p-2">
          {activities.length === 0 ? (
            <p className="text-center p-8 text-muted-foreground">No activity found</p>
          ) : (
            <div className="divide-y">
              {activities.map((item, idx) => renderActivity(item, idx))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button variant="outline" size="sm" disabled={activities.length < 50} onClick={() => setPage(page + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
