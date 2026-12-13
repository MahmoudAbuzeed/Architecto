import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { FilterBar, PageHeader, StatusChip } from '@/components/admin/primitives';
import { lammaService } from '@/services/lamma/lamma.service';
import type { LammaUser } from '@/types/lamma';
import { useCursorList } from '@/components/admin/lamma/useCursorList';
import { ListFooter } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { UserBadges } from '@/components/admin/lamma/UserBadges';
import { lammaKey } from '@/services/lamma/client';

export default function LammaUsersPage() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const list = useCursorList<LammaUser>(
    (cursor, signal) => lammaService.users({ search: q, cursor }, signal),
    [q],
    { cacheKey: lammaKey('users', q) },
  );

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Lamma" title="Players" description="Every Lamma account, guests included." />
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by email, name or @username"
      />
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="text-start font-medium px-4 py-2">Player</th>
                <th className="text-start font-medium px-4 py-2">Account</th>
                <th className="text-start font-medium px-4 py-2">Trust</th>
                <th className="text-start font-medium px-4 py-2">Plan</th>
                <th className="text-start font-medium px-4 py-2">Last sign-in</th>
                <th className="text-start font-medium px-4 py-2">Joined</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((u) => (
                <tr
                  key={u.id}
                  className="border-t border-border hover:bg-muted/40 cursor-pointer"
                  onClick={() => navigate(`/admin/lamma/users/${encodeURIComponent(u.id)}`)}
                >
                  <td className="px-4 py-2">
                    <div className="font-medium" dir="auto">
                      {u.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {u.username ? `@${u.username} · ` : ''}
                      {u.email ?? 'no email'}
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <UserBadges user={u} />
                  </td>
                  <td className="px-4 py-2 tabular-nums">{u.trustLevel}</td>
                  <td className="px-4 py-2">
                    {u.subscription ? (
                      <StatusChip tone={u.subscription.status === 'ACTIVE' ? 'green' : 'neutral'} className="normal-case">
                        {u.subscription.planSlug} · {u.subscription.status.toLowerCase()}
                      </StatusChip>
                    ) : (
                      <span className="text-muted-foreground">free</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{fmtDate(u.lastLoginAt)}</td>
                  <td className="px-4 py-2 text-muted-foreground">{fmtDate(u.createdAt, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListFooter list={list} empty={q ? 'No player matches.' : 'No players yet.'} />
      </Card>
    </div>
  );
}
