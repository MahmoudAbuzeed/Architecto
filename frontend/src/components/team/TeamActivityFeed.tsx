import { useEffect, useState } from 'react';
import { teamService } from '@/services/team.service';
import { Loader2, Activity, Share2, MessageSquare, CheckCircle2, AlertTriangle, FileText, UserPlus } from 'lucide-react';
import type { TeamActivityLog } from '@/types';

const actionConfig: Record<string, { icon: typeof Share2; color: string; label: (m?: Record<string, unknown> | null) => string }> = {
  shared_design: {
    icon: Share2,
    color: 'text-blue-500',
    label: (m) => `shared "${(m?.title as string) || 'a design'}"`,
  },
  commented: {
    icon: MessageSquare,
    color: 'text-indigo-500',
    label: (m) => `commented on "${(m?.title as string) || 'a design'}"`,
  },
  review_requested: {
    icon: Activity,
    color: 'text-yellow-500',
    label: (m) => `requested review for "${(m?.title as string) || 'a design'}"`,
  },
  approved: {
    icon: CheckCircle2,
    color: 'text-green-500',
    label: (m) => `approved "${(m?.title as string) || 'a design'}"`,
  },
  changes_requested: {
    icon: AlertTriangle,
    color: 'text-orange-500',
    label: (m) => `requested changes on "${(m?.title as string) || 'a design'}"`,
  },
  in_review: {
    icon: Activity,
    color: 'text-blue-400',
    label: (m) => `started reviewing "${(m?.title as string) || 'a design'}"`,
  },
  adr_created: {
    icon: FileText,
    color: 'text-purple-500',
    label: (m) => `created ADR: "${(m?.title as string) || 'untitled'}"`,
  },
  adr_status_changed: {
    icon: FileText,
    color: 'text-purple-400',
    label: (m) => `updated ADR status to ${(m?.status as string) || 'unknown'}`,
  },
  member_joined: {
    icon: UserPlus,
    color: 'text-emerald-500',
    label: () => 'joined the team',
  },
};

interface TeamActivityFeedProps {
  teamId: string;
}

export function TeamActivityFeed({ teamId }: TeamActivityFeedProps) {
  const [activities, setActivities] = useState<TeamActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teamService
      .getActivityFeed(teamId)
      .then(setActivities)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [teamId]);

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    return d.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <Activity className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
        <p className="text-sm text-muted-foreground">
          No activity yet. Start collaborating!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      {activities.map((a) => {
        const config = actionConfig[a.action] || {
          icon: Activity,
          color: 'text-muted-foreground',
          label: () => a.action,
        };
        const Icon = config.icon;

        return (
          <div
            key={a.id}
            className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className={`mt-0.5 ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-medium">{a.user.name}</span>{' '}
                <span className="text-muted-foreground">{config.label(a.metadata)}</span>
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {formatTime(a.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
