import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { RemoteTrack } from 'livekit-client';
import { ArrowLeft, EyeOff, Headphones, LogOut, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader, StatusChip } from '@/components/admin/primitives';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import type { RoomPerson, RoomView, WatchCallSeat, WatchStart } from '@/types/lamma-moderation';
import { Spinner, UserLink } from '@/components/admin/lamma/ui';
import { useModeration } from '@/components/admin/lamma/moderation/useModeration';
import { useWatchCall, type CallTile } from '@/components/admin/lamma/moderation/useWatchCall';
import { getApiErrorMessage } from '@/lib/api-error';

export const WATCH_POLL_MS = 3_000;

const ROLE_LABEL: Record<RoomPerson['role'], string> = {
  HOST: 'Host',
  PLAYER: 'Player',
  SPECTATOR: 'Watching',
};

/**
 * A reported room watched unseen: its people, the running match and its call,
 * heard through a hidden seat that never publishes. Starting the watch is
 * audited, and it ends with the window the report gave.
 */
export default function LammaRoomWatchPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState<RoomView | null>(null);
  const [seat, setSeat] = useState<WatchCallSeat | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [until, setUntil] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const call = useWatchCall();
  const moderation = useModeration({ roomId: id });
  const started = useRef<string | null>(null);

  // Each call is one audited watch: once when the page opens, and again for a fresh call seat.
  const start = useCallback(
    () =>
      lammaModerationService.watch(id).then(
        (res: WatchStart) => {
          setView({ room: res.room, match: res.match });
          setSeat(res.livekit);
          setUntil(res.until);
          setFailure(null);
          return res;
        },
        (e: unknown) => {
          setFailure(getApiErrorMessage(e).message);
          return null;
        },
      ),
    [id],
  );

  useEffect(() => {
    if (started.current === id) return;
    started.current = id;
    void start();
  }, [id, start]);

  const loaded = view !== null;
  useEffect(() => {
    if (!loaded || closed || ended) return;
    const ctrl = new AbortController();
    const t = setInterval(() => {
      lammaModerationService
        .room(id, ctrl.signal)
        .then((next) => {
          setView(next);
          if (next.room.room.status === 'CLOSED') setClosed(true);
        })
        .catch((e: { response?: { status?: number } }) => {
          if (e?.response?.status === 404) setClosed(true);
          if (e?.response?.status === 403) setEnded(true);
        });
    }, WATCH_POLL_MS);
    return () => {
      clearInterval(t);
      ctrl.abort();
    };
  }, [id, loaded, closed, ended]);

  const leaveCall = call.leave;
  useEffect(() => {
    if (closed || ended) leaveCall();
  }, [closed, ended, leaveCall]);

  const people = useMemo(
    () => (view ? [...view.room.players, ...view.room.spectators] : []),
    [view],
  );
  const nameOf = useMemo(() => new Map(people.map((p) => [p.userId, p.name])), [people]);

  const listen = async () => {
    // A seat lasts an hour: a second listen asks for a fresh one.
    const fresh = call.status === 'idle' && seat ? seat : (await start())?.livekit;
    if (fresh) await call.join(fresh);
  };

  const leave = () => {
    leaveCall();
    navigate('/admin/lamma/live');
  };

  if (failure && !view) {
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="text-sm text-muted-foreground">{failure}</p>
      </div>
    );
  }
  if (!view) return <Spinner />;

  const { room } = view.room;
  const match = view.match;
  const hasCall = room.livekitRoom !== null;

  return (
    <div className="space-y-6">
      <BackLink />
      <div
        role="status"
        className="flex items-center gap-2 rounded-md border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-sm"
      >
        <EyeOff className="h-4 w-4 text-violet-600" />
        <span>
          <strong>Hidden.</strong> Nobody in the room can see or hear you, and the room is not told you are here.
          This watch is in the audit log{until && ` and ends at ${new Date(until).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}.
        </span>
      </div>
      <PageHeader
        eyebrow={`Lamma room · ${room.visibility.toLowerCase()}`}
        title={room.title || `Room ${room.code ?? ''}`.trim()}
        description={`${room.code ? `Code ${room.code} · ` : ''}${room.lang}${closed ? ' · closed' : ''}`}
        actions={
          <Button size="sm" variant="outline" onClick={leave}>
            <LogOut className="h-3.5 w-3.5" /> Leave
          </Button>
        }
      />
      {closed && <p className="text-sm text-muted-foreground">The room has closed.</p>}
      {ended && !closed && (
        <p className="text-sm text-muted-foreground">
          The watch is over: its 30 minutes ran out or the report was closed. A new report opens the room again.
        </p>
      )}

      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold me-auto">Call</h3>
          {call.status === 'connected' ? (
            <>
              <Button size="sm" variant="outline" onClick={call.toggleSound}>
                {call.soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                {call.soundOn ? 'Sound on' : 'Sound off'}
              </Button>
              <Button size="sm" variant="outline" onClick={call.leave}>
                Stop listening
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={() => void listen()}
              disabled={!seat || closed || ended || call.status === 'connecting'}
            >
              <Headphones className="h-3.5 w-3.5" />
              {call.status === 'connecting' ? 'Joining…' : 'Listen unseen'}
            </Button>
          )}
        </div>
        {!seat && <p className="text-sm text-muted-foreground">Lamma has no call server set up: only the room is shown.</p>}
        {seat && !hasCall && call.status !== 'connected' && (
          <p className="text-sm text-muted-foreground">Nobody has started the call in this room yet.</p>
        )}
        {call.status === 'ended' && <p className="text-sm text-muted-foreground">You left the call, or it ended.</p>}
        {call.error && <p className="text-sm text-destructive">{call.error}</p>}
        {call.status === 'connected' && call.tiles.length === 0 && (
          <p className="text-sm text-muted-foreground">Nobody is in the call.</p>
        )}
        {call.tiles.length > 0 && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {call.tiles.map((t) => (
              <Tile key={t.identity} tile={t} name={nameOf.get(t.identity) ?? t.name} />
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">People ({people.length})</h3>
          {people.length === 0 && <p className="text-sm text-muted-foreground">Nobody is in the room.</p>}
          <ul className="divide-y divide-border">
            {people.map((p) => (
              <li key={p.userId} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <span className={p.connected ? 'h-2 w-2 rounded-full bg-emerald-500' : 'h-2 w-2 rounded-full bg-muted-foreground/40'} />
                <span className="me-auto">
                  <UserLink user={{ id: p.userId, name: p.name, username: p.username }} />
                  <span className="ms-2 text-xs text-muted-foreground">
                    {ROLE_LABEL[p.role]}
                    {!p.connected && ' · away'}
                    {view.room.teams[p.userId] !== undefined && ` · team ${Number(view.room.teams[p.userId]) + 1}`}
                  </span>
                </span>
                <Button size="sm" variant="outline" onClick={() => moderation.warn({ id: p.userId, name: p.name })}>
                  Warn…
                </Button>
                <Button size="sm" variant="destructive" onClick={() => moderation.block({ id: p.userId, name: p.name })}>
                  Block…
                </Button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">Match</h3>
          {!match ? (
            <p className="text-sm text-muted-foreground">No match is running.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 text-sm">
                <StatusChip className="normal-case">{match.phase.toLowerCase().replace(/_/g, ' ')}</StatusChip>
                {match.itemIdx >= 0 && match.itemCount > 0 && (
                  <span className="text-muted-foreground">
                    Question {Math.min(match.itemIdx + 1, match.itemCount)} of {match.itemCount}
                  </span>
                )}
                {match.quizId && (
                  <Link to={`/admin/lamma/quizzes/${encodeURIComponent(match.quizId)}`} className="text-muted-foreground hover:underline">
                    The quiz
                  </Link>
                )}
              </div>
              {typeof match.item?.prompt === 'string' && (
                <p className="text-sm" dir="auto">
                  {match.item.prompt}
                </p>
              )}
              {match.teams && match.teams.length > 0 && (
                <ul className="text-sm space-y-1">
                  {match.teams.map((t) => (
                    <li key={t.team} className="flex justify-between">
                      <span>
                        {view.room.teamInfo.find((i) => i.team === t.team)?.name ?? `Team ${t.team + 1}`}
                      </span>
                      <span className="tabular-nums">{t.score}</span>
                    </li>
                  ))}
                </ul>
              )}
              {match.standings && match.standings.length > 0 && (
                <ol className="text-sm space-y-1">
                  {match.standings.map((s) => (
                    <li key={s.userId} className="flex justify-between gap-3">
                      <span>
                        <span className="text-muted-foreground tabular-nums">{s.rank}.</span> <bdi>{s.name}</bdi>
                        {s.eliminated && <span className="text-xs text-muted-foreground"> · out</span>}
                      </span>
                      <span className="tabular-nums">{s.score}</span>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </Card>
      </div>
      {moderation.dialogs}
    </div>
  );
}

function Tile({ tile, name }: { tile: CallTile; name: string }) {
  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-md bg-muted ${tile.speaking ? 'ring-2 ring-emerald-500' : ''}`}
    >
      {tile.video ? (
        <Video track={tile.video} />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground" dir="auto">
          {name}
        </div>
      )}
      <div className="absolute bottom-1 start-1 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
        {tile.micOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3" />}
        <bdi>{name}</bdi>
      </div>
    </div>
  );
}

function Video({ track }: { track: RemoteTrack }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <video ref={ref} className="h-full w-full object-cover" autoPlay playsInline muted />;
}

function BackLink() {
  return (
    <Link to="/admin/lamma/live" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-3 w-3" /> Live rooms
    </Link>
  );
}
