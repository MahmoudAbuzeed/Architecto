import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { RoomView, WatchStart } from '@/types/lamma-moderation';

const watch = vi.fn();
const room = vi.fn();
const warn = vi.fn();
const ban = vi.fn();
vi.mock('@/services/lamma/moderation.service', () => ({
  lammaModerationService: {
    watch: (...a: unknown[]) => watch(...a),
    room: (...a: unknown[]) => room(...a),
    warn: (...a: unknown[]) => warn(...a),
    ban: (...a: unknown[]) => ban(...a),
  },
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const connect = vi.fn();
const startAudio = vi.fn();
const disconnect = vi.fn();
const publish = vi.fn();
vi.mock('livekit-client', () => {
  class Room {
    remoteParticipants = new Map();
    localParticipant = { publishTrack: publish, setMicrophoneEnabled: publish, setCameraEnabled: publish };
    on() {
      return this;
    }
    connect = connect;
    startAudio = startAudio;
    disconnect = disconnect;
  }
  return {
    Room,
    RoomEvent: new Proxy({}, { get: (_t, k) => String(k) }),
    ConnectionState: { Connected: 'connected' },
    Track: { Kind: { Audio: 'audio', Video: 'video' }, Source: { Camera: 'camera', Microphone: 'microphone' } },
  };
});

import LammaRoomWatchPage, { WATCH_POLL_MS } from './LammaRoomWatchPage';

const view = (patch: Partial<RoomView['room']['room']> = {}): RoomView => ({
  room: {
    room: {
      id: 'r1',
      code: '123456',
      title: 'سهرة الجمعة',
      lang: 'ar-EG',
      visibility: 'PRIVATE',
      status: 'IN_MATCH',
      hostUserId: 'h',
      settings: {},
      createdAt: '2026-12-17T10:00:00Z',
      livekitRoom: 'room-r1',
      currentMatchId: 'm1',
      ...patch,
    },
    players: [
      { userId: 'h', name: 'Host', username: null, avatarUrl: null, role: 'HOST', connected: true, joinedAt: '' },
      { userId: 'p', name: 'Rude', username: 'rude', avatarUrl: null, role: 'PLAYER', connected: true, joinedAt: '' },
    ],
    spectators: [],
    teams: {},
    teamInfo: [],
    me: { role: 'OBSERVER' },
  },
  match: {
    matchId: 'm1',
    phase: 'QUESTION',
    itemIdx: 2,
    itemCount: 10,
    kind: 'ROOM',
    quizId: 'q1',
    endsAt: null,
    standings: [
      { userId: 'p', name: 'Rude', score: 300, rank: 1, team: null, eliminated: false, isBot: false },
      { userId: 'h', name: 'Host', score: 100, rank: 2, team: null, eliminated: false, isBot: false },
    ],
  },
});

const started = (patch: Partial<WatchStart> = {}): WatchStart => ({
  ...view(),
  until: '2026-12-22T20:30:00Z',
  livekit: { url: 'ws://lk', token: 'tok', roomName: 'room-r1', identity: 'watch-a-1' },
  ...patch,
});

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/lamma/live/r1/watch']}>
      <Routes>
        <Route path="/admin/lamma/live/:id/watch" element={<LammaRoomWatchPage />} />
        <Route path="/admin/lamma/live" element={<div>Live rooms list</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe('LammaRoomWatchPage', () => {
  beforeEach(() => {
    for (const f of [watch, room, warn, ban, connect, startAudio, disconnect, publish]) f.mockReset();
    connect.mockResolvedValue(undefined);
    startAudio.mockResolvedValue(undefined);
  });
  afterEach(() => vi.useRealTimers());

  it('starts one audited watch, says it is hidden, and shows the people and the match', async () => {
    watch.mockResolvedValue(started());
    renderPage();
    expect(await screen.findByText('سهرة الجمعة')).toBeTruthy();
    expect(watch).toHaveBeenCalledTimes(1);
    expect(watch).toHaveBeenCalledWith('r1');
    expect(screen.getByRole('status').textContent).toMatch(/Nobody in the room can see or hear you/);
    expect(screen.getByText('Question 3 of 10')).toBeTruthy();
    expect(screen.getAllByText('Rude').length).toBeGreaterThan(0);
    expect(connect).not.toHaveBeenCalled();
  });

  it('listens on a click with the hidden seat and never publishes', async () => {
    watch.mockResolvedValue(started());
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Listen unseen/ }));
    await waitFor(() => expect(connect).toHaveBeenCalledWith('ws://lk', 'tok', { autoSubscribe: true }));
    expect(startAudio).toHaveBeenCalled();
    expect(publish).not.toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Stop listening' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Stop listening' }));
    expect(disconnect).toHaveBeenCalled();
  });

  it('warns a player with the room attached', async () => {
    watch.mockResolvedValue(started());
    warn.mockResolvedValue({ warning: { id: 'w' }, warningCount: 1 });
    renderPage();
    await screen.findByText('سهرة الجمعة');
    const rows = screen.getAllByRole('listitem');
    const rude = rows.find((li) => within(li).queryByRole('button', { name: 'Warn…' }) && li.textContent?.includes('Rude'));
    fireEvent.click(within(rude!).getByRole('button', { name: 'Warn…' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/What they did/), { target: { value: 'stop swearing' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send warning' }));
    await waitFor(() => expect(warn).toHaveBeenCalledWith('p', 'stop swearing', 'r1'));
  });

  it('polls the room and says when it closed', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    watch.mockResolvedValue(started());
    room.mockResolvedValue(view({ status: 'CLOSED' }));
    renderPage();
    await screen.findByText('سهرة الجمعة');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(WATCH_POLL_MS);
    });
    expect(room).toHaveBeenCalledWith('r1', expect.any(AbortSignal));
    expect(await screen.findByText('The room has closed.')).toBeTruthy();
  });

  it('hangs up and says so when the report no longer opens the room', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    watch.mockResolvedValue(started());
    room.mockRejectedValue({ response: { status: 403 } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Listen unseen/ }));
    await waitFor(() => expect(connect).toHaveBeenCalled());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(WATCH_POLL_MS);
    });
    expect(await screen.findByText(/The watch is over/)).toBeTruthy();
    expect(disconnect).toHaveBeenCalled();
  });

  it('shows the room alone when Lamma has no call server', async () => {
    watch.mockResolvedValue(started({ livekit: null }));
    renderPage();
    expect(await screen.findByText(/no call server set up/)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Listen unseen/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('says why when the watch is refused', async () => {
    watch.mockRejectedValue({ response: { status: 404, data: { message: 'Room not found' } } });
    renderPage();
    expect(await screen.findByText(/Room not found/)).toBeTruthy();
  });
});
