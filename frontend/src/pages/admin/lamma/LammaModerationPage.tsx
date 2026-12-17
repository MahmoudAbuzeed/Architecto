import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterBar, FilterPills, PageHeader, StatusChip } from '@/components/admin/primitives';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import type { BannedRow, WarnedRow } from '@/types/lamma-moderation';
import { useCursorList } from '@/components/admin/lamma/useCursorList';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { useModeration } from '@/components/admin/lamma/moderation/useModeration';
import { lammaKey } from '@/services/lamma/client';

type Tab = 'blocked' | 'warned';

const warnings = (n: number) => (n === 1 ? '1 warning' : `${n} warnings`);

/** Blocked and warned players, with Unblock, Warn and Block. */
export default function LammaModerationPage() {
  const [tab, setTab] = useState<Tab>('blocked');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const blocked = useCursorList<BannedRow>(
    (cursor, signal) => lammaModerationService.banned({ search: q, cursor }, signal),
    [q, tick],
    { cacheKey: lammaKey('moderation-banned', q) },
  );
  const warned = useCursorList<WarnedRow>(
    (cursor, signal) => lammaModerationService.warned({ search: q, cursor }, signal),
    [q, tick],
    { cacheKey: lammaKey('moderation-warned', q) },
  );
  const moderation = useModeration({ onChange: () => setTick((n) => n + 1) });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Moderation"
        description="Blocked and warned players. A blocked player is signed out everywhere and cannot sign in, or sign up again with the same email, phone, Google or Apple account, until unblocked. To watch a room unseen, open Live rooms."
        actions={
          <Button size="sm" variant="outline" asChild>
            <Link to="/admin/lamma/live">
              <Eye className="h-3.5 w-3.5" /> Live rooms
            </Link>
          </Button>
        }
      />
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Search by email, name or @username">
        <FilterPills<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'blocked', label: 'Blocked' },
            { value: 'warned', label: 'Warned' },
          ]}
        />
      </FilterBar>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'blocked' ? (
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="text-start font-medium px-4 py-2">Player</th>
                  <th className="text-start font-medium px-4 py-2">Why</th>
                  <th className="text-start font-medium px-4 py-2">Blocked</th>
                  <th className="text-end font-medium px-4 py-2">Warnings</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {blocked.items.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="px-4 py-2">
                      <UserLink user={r} />
                      {r.email && <div className="text-xs text-muted-foreground">{r.email}</div>}
                    </td>
                    <td className="px-4 py-2 max-w-sm" dir="auto">
                      {r.banReason ?? <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">
                      {fmtDate(r.bannedAt)}
                      {r.bannedBy && (
                        <div className="text-xs">
                          by <bdi>{r.bannedBy.name}</bdi>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2 text-end tabular-nums">{r.warningCount}</td>
                    <td className="px-4 py-2 text-end whitespace-nowrap">
                      <Button size="sm" variant="outline" onClick={() => moderation.unblock(r)}>
                        Unblock…
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="text-start font-medium px-4 py-2">Player</th>
                  <th className="text-start font-medium px-4 py-2">Warnings</th>
                  <th className="text-start font-medium px-4 py-2">Last warned</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {warned.items.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="px-4 py-2">
                      <UserLink user={r} />
                      {r.email && <div className="text-xs text-muted-foreground">{r.email}</div>}
                    </td>
                    <td className="px-4 py-2">
                      <span className="inline-flex flex-wrap gap-1">
                        <StatusChip tone="amber" className="normal-case">
                          {warnings(r.warningCount)}
                        </StatusChip>
                        {r.isBanned && (
                          <StatusChip tone="red" className="normal-case">
                            Blocked
                          </StatusChip>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{fmtDate(r.lastWarnedAt)}</td>
                    <td className="px-4 py-2 text-end whitespace-nowrap space-x-2">
                      {r.isBanned ? (
                        <Button size="sm" variant="outline" onClick={() => moderation.unblock(r)}>
                          Unblock…
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" onClick={() => moderation.warn(r)}>
                            Warn again…
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => moderation.block(r)}>
                            Block…
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {tab === 'blocked' ? (
          <ListFooter list={blocked} empty={q ? 'No blocked player matches.' : 'Nobody is blocked.'} />
        ) : (
          <ListFooter list={warned} empty={q ? 'No warned player matches.' : 'Nobody has been warned.'} />
        )}
      </Card>
      {moderation.dialogs}
    </div>
  );
}
