import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterPills, PageHeader, StatusChip } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import type { LiveRoom } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { formatRelativeTerse } from '@/lib/admin-theme';
import { lammaKey } from '@/services/lamma/client';

type Status = '' | LiveRoom['status'];
const REFRESH_MS = 20_000;

/** Rooms open now, private ones included, who is connected to each, the match it is playing, and a way in unseen. */
export default function LammaLiveRoomsPage() {
  const [status, setStatus] = useState<Status>('');
  const [tick, setTick] = useState(0);
  const list = usePagedList<LiveRoom>(
    (page, signal) => lammaModerationService.rooms({ status, page }, signal),
    [status, tick],
    { cacheKey: lammaKey('rooms', status) },
  );
  const { ask, dialog } = useAction();

  useEffect(() => {
    if (status === 'CLOSED') return;
    const t = setInterval(() => setTick((n) => n + 1), REFRESH_MS);
    return () => clearInterval(t);
  }, [status]);

  const close = (r: LiveRoom) =>
    ask({
      title: `Close room ${r.code ?? r.title ?? ''}`.trim() + '?',
      description: `Everyone in it (${r.members}) is sent out and its call ends.`,
      reason: 'required',
      reasonLabel: 'Why (kept in the audit log)',
      confirmLabel: 'Close room',
      destructive: true,
      run: async (reason) => {
        await lammaOpsService.closeRoom(r.id, reason ?? '');
        list.remove(r.id);
        toast.success('Room closed');
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Live rooms"
        description="Rooms people are in right now. Nobody can see or hear a room unless a player has reported it: then a super admin can watch it for 30 minutes. The list refreshes every 20 seconds."
        actions={
          <Button size="sm" variant="outline" onClick={() => setTick((n) => n + 1)}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />
      <FilterPills<Status>
        value={status}
        onChange={setStatus}
        options={[
          { value: '', label: 'Open now' },
          { value: 'IN_MATCH', label: 'Playing' },
          { value: 'OPEN', label: 'Waiting' },
          { value: 'CLOSED', label: 'Closed' },
        ]}
      />
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="text-start font-medium px-4 py-2">Room</th>
                <th className="text-start font-medium px-4 py-2">Host</th>
                <th
                  className="text-end font-medium px-4 py-2"
                  title="Who is in the room now, out of the seats held. A player whose app dropped keeps a seat, and a room nobody is connected to closes by itself after 30 minutes."
                >
                  Connected
                </th>
                <th className="text-start font-medium px-4 py-2">Playing</th>
                <th className="text-start font-medium px-4 py-2">Last activity</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {list.items.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      {r.status === 'IN_MATCH' && (
                        <span className="h-2 w-2 rounded-full bg-emerald-500" title="Playing now" />
                      )}
                      {r.code && <span className="font-mono">{r.code}</span>}
                      <StatusChip className="normal-case">{r.visibility.toLowerCase()}</StatusChip>
                      {r.visibility === 'PRIVATE' && r.listed === false && (
                        <StatusChip className="normal-case">not on home</StatusChip>
                      )}
                      {r.watch && (
                        <StatusChip tone="red" className="normal-case">
                          {r.watch.reports === 1 ? 'reported' : `${r.watch.reports} reports`}
                        </StatusChip>
                      )}
                      {r.callActive && (
                        <StatusChip tone="blue" className="normal-case">
                          call
                        </StatusChip>
                      )}
                    </div>
                    {r.title && (
                      <div className="text-xs text-muted-foreground" dir="auto">
                        {r.title}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <UserLink user={r.host} />
                  </td>
                  <td
                    className="px-4 py-2 text-end tabular-nums whitespace-nowrap"
                    title={
                      r.connected === undefined
                        ? `${r.members} seats held`
                        : `${r.connected} connected now, ${r.members} seats held`
                    }
                  >
                    {r.connected === undefined ? (
                      r.members
                    ) : (
                      <>
                        <span className={r.connected === 0 ? 'text-muted-foreground' : undefined}>{r.connected}</span>
                        <span className="text-muted-foreground"> / {r.members}</span>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {r.match?.quiz ? (
                      <Link to={`/admin/lamma/quizzes/${encodeURIComponent(r.match.quiz.id)}`} className="hover:underline" dir="auto">
                        {r.match.quiz.title}
                      </Link>
                    ) : r.match ? (
                      <span dir="auto">{r.match.mode?.name ?? 'A game with no quiz'}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-muted-foreground" title={fmtDate(r.lastActivityAt)}>
                    {formatRelativeTerse(r.lastActivityAt)} ago
                  </td>
                  <td className="px-4 py-2 text-end whitespace-nowrap space-x-2">
                    {r.status !== 'CLOSED' && (
                      <>
                        {r.watch && (
                          <Button size="sm" variant="outline" asChild>
                            <Link to={`/admin/lamma/live/${encodeURIComponent(r.id)}/watch`}>
                              <Eye className="h-3.5 w-3.5" /> Watch
                            </Link>
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => close(r)}>
                          Close…
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListFooter list={list} empty={status === 'CLOSED' ? 'No closed rooms.' : 'No room is open right now.'} />
      </Card>
      {dialog}
    </div>
  );
}
