import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { adminService } from '@/services/admin.service';
import {
  DataTable,
  PageHeader,
  PageLoader,
  StatusChip,
  statusToTone,
} from '@/components/admin/primitives';
import { FilterBar } from '@/components/admin/primitives/FilterBar';
import { formatRelativeTerse } from '@/lib/admin-theme';

interface TeamRow {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  parentId: string | null;
  createdAt: string;
  owner: { id: string; email: string; name: string | null };
  enterprise: { status: string; maxSeats: number; billingCycle: string } | null;
  _count: {
    members: number;
    sessions: number;
    activities: number;
    decisions: number;
    candidateScreenings: number;
    screeningBatches: number;
  };
}

export function AdminTeamsPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<TeamRow[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = () => {
    adminService
      .listTeams({ page, limit: 25, search: search || undefined })
      .then((d) => {
        setRows(d.items);
        setTotalPages(d.totalPages || 1);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const columns: ColumnDef<TeamRow>[] = [
    {
      header: 'Team',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="space-y-0.5 max-w-[260px]">
          <div className="text-sm font-medium truncate flex items-center gap-2">
            {row.original.name}
            {row.original.parentId && (
              <span
                className="text-xs text-muted-foreground"

              >
                sub-team
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {row.original.slug}
          </div>
        </div>
      ),
    },
    {
      header: 'Owner',
      accessorKey: 'owner.email',
      cell: ({ row }) => (
        <div className="text-sm truncate max-w-[200px]">{row.original.owner.email}</div>
      ),
    },
    {
      header: 'Plan',
      id: 'plan',
      cell: ({ row }) =>
        row.original.enterprise ? (
          <StatusChip tone={statusToTone(row.original.enterprise.status)}>
            ENT · {row.original.enterprise.status}
          </StatusChip>
        ) : (
          <StatusChip tone="neutral">team</StatusChip>
        ),
    },
    {
      header: 'Members',
      id: 'members',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm">
          {row.original._count.members}
          {row.original.enterprise?.maxSeats &&
            ` / ${row.original.enterprise.maxSeats}`}
        </span>
      ),
    },
    {
      header: 'Sessions',
      id: 'sessions',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm text-muted-foreground">
          {row.original._count.sessions}
        </span>
      ),
    },
    {
      header: 'Screenings',
      id: 'screenings',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm text-muted-foreground">
          {row.original._count.candidateScreenings}
        </span>
      ),
    },
    {
      header: 'Activity',
      id: 'activity',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm text-muted-foreground">
          {row.original._count.activities}
        </span>
      ),
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatRelativeTerse(row.original.createdAt)}
        </span>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        eyebrow="Teams & Screening · Roster"
        title="Teams"
        description="Every team in the system, including sub-teams and enterprise contracts. Click a row to drill into members, activity, and screening pipelines."
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by team name or slug…"
      />

      <DataTable
        columns={columns}
        data={rows}
        enableCsvExport
        csvFilename="teams.csv"
        onRowClick={(row) => navigate(`/admin/teams/${row.id}`)}
        manualPagination={{ page, totalPages, onPageChange: setPage }}
        emptyMessage="No teams match these filters."
      />
    </div>
  );
}
