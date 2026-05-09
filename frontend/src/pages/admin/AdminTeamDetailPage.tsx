import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  HeroPanel,
  MetricCard,
  MonoCount,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
  statusToTone,
} from '@/components/admin/primitives';
import { formatRelativeTerse } from '@/lib/admin-theme';

interface TeamDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  inviteCode: string;
  createdAt: string;
  owner: { id: string; email: string; name: string | null };
  members: {
    id: string;
    role: string;
    joinedAt: string;
    user: { id: string; email: string; name: string | null };
  }[];
  activities: {
    id: string;
    action: string;
    metadata: unknown;
    createdAt: string;
    user: { id: string; email: string; name: string | null } | null;
  }[];
  decisions: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  enterprise: {
    status: string;
    maxSeats: number;
    creditsPerSeat: number;
    billingCycle: string;
    contractStartDate: string;
    contractEndDate: string | null;
  } | null;
  _count: {
    sessions: number;
    screeningBatches: number;
    candidateScreenings: number;
    interviewBlueprints: number;
  };
}

export function AdminTeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    adminService
      .getTeamDetail(id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !data) return <PageLoader />;

  return (
    <div className="space-y-8 pb-12">
      <Link
        to="/admin/teams"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3 w-3" />
        Back to teams
      </Link>

      <PageHeader
        eyebrow={`Team · ${data.slug}`}
        title={data.name}
        description={data.description ?? 'No description provided.'}
        actions={
          data.enterprise ? (
            <StatusChip tone={statusToTone(data.enterprise.status)}>
              ENT · {data.enterprise.status}
            </StatusChip>
          ) : (
            <StatusChip tone="neutral">Team plan</StatusChip>
          )
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Members" value={data.members.length} />
        <MetricCard label="Sessions" value={data._count.sessions} />
        <MetricCard label="Screenings" value={data._count.candidateScreenings} />
        <MetricCard label="Blueprints" value={data._count.interviewBlueprints} />
      </div>

      {data.enterprise && (
        <HeroPanel className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Seats
              </div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">
                <MonoCount value={data.members.length} /> /{' '}
                <span className="text-muted-foreground">{data.enterprise.maxSeats}</span>
              </div>
            </div>
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Credits / seat
              </div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">
                <MonoCount value={data.enterprise.creditsPerSeat} />
              </div>
            </div>
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Billing
              </div>
              <div className="mt-1 text-base capitalize">{data.enterprise.billingCycle}</div>
            </div>
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Contract
              </div>
              <div className="mt-1 text-sm">
                {new Date(data.enterprise.contractStartDate).toLocaleDateString()}
                {data.enterprise.contractEndDate
                  ? ` → ${new Date(data.enterprise.contractEndDate).toLocaleDateString()}`
                  : ' → ongoing'}
              </div>
            </div>
          </div>
        </HeroPanel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <SectionHeader
            eyebrow={`Members · ${data.members.length}`}
            title="Roster"
          />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60">
            {data.members.map((m) => (
              <Link
                key={m.id}
                to={`/admin/users/${m.user.id}`}
                className="px-4 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate">{m.user.email}</div>
                  {m.user.name && (
                    <div className="text-xs text-muted-foreground truncate">{m.user.name}</div>
                  )}
                </div>
                <StatusChip
                  tone={
                    m.role === 'OWNER'
                      ? 'orange'
                      : m.role === 'ADMIN'
                      ? 'purple'
                      : m.role === 'VIEWER'
                      ? 'neutral'
                      : 'blue'
                  }
                >
                  {m.role}
                </StatusChip>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTerse(m.joinedAt)}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <SectionHeader eyebrow="Activity · Recent 30" title="Team timeline" />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60 max-h-[40rem] overflow-y-auto">
            {data.activities.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                No activity logged yet.
              </div>
            ) : (
              data.activities.map((a) => (
                <div key={a.id} className="px-4 py-2.5 flex items-center gap-3">
                  <StatusChip tone="blue">{a.action}</StatusChip>
                  <span className="text-xs text-muted-foreground truncate flex-1">
                    {a.user?.email ?? 'system'}
                  </span>
                  <span
                    className="text-xs text-muted-foreground"

                  >
                    {formatRelativeTerse(a.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {data.decisions.length > 0 && (
        <div className="space-y-3">
          <SectionHeader eyebrow="ADRs · Recent 10" title="Architecture decisions" />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60">
            {data.decisions.map((d) => (
              <div key={d.id} className="px-4 py-3 flex items-center gap-3">
                <StatusChip tone={statusToTone(d.status)}>{d.status}</StatusChip>
                <span className="text-sm flex-1 truncate">{d.title}</span>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTerse(d.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
