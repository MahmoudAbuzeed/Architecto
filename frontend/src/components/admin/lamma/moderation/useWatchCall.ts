import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type RemoteParticipant,
  type RemoteTrack,
} from 'livekit-client';
import type { WatchCallSeat } from '@/types/lamma-moderation';

export interface CallTile {
  identity: string;
  name: string;
  video: RemoteTrack | null;
  speaking: boolean;
  micOn: boolean;
}

export type CallStatus = 'idle' | 'connecting' | 'connected' | 'ended' | 'failed';

function tilesOf(room: Room): CallTile[] {
  return [...room.remoteParticipants.values()].map((p: RemoteParticipant) => {
    const camera = p.getTrackPublication(Track.Source.Camera);
    const mic = p.getTrackPublication(Track.Source.Microphone);
    return {
      identity: p.identity,
      name: p.name || p.identity,
      video: camera?.isSubscribed && !camera.isMuted ? (camera.track as RemoteTrack | undefined) ?? null : null,
      speaking: p.isSpeaking,
      micOn: !!mic && !mic.isMuted,
    };
  });
}

/**
 * The watcher's side of a room's call: a hidden, subscribe-only seat. It never
 * publishes; sound starts on a click, as browsers require.
 */
export function useWatchCall() {
  const roomRef = useRef<Room | null>(null);
  // Where the call's audio elements live: off the page, never rendered by React.
  const audioBox = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<CallStatus>('idle');
  const [tiles, setTiles] = useState<CallTile[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const soundRef = useRef(true);
  const [error, setError] = useState<string | null>(null);

  const leave = useCallback(() => {
    const room = roomRef.current;
    roomRef.current = null;
    if (room) void room.disconnect();
    audioBox.current?.replaceChildren();
    setTiles([]);
  }, []);

  useEffect(() => {
    const box = document.createElement('div');
    box.hidden = true;
    box.dataset.lammaWatch = 'audio';
    document.body.appendChild(box);
    audioBox.current = box;
    return () => {
      leave();
      box.remove();
      audioBox.current = null;
    };
  }, [leave]);

  const join = useCallback(
    async (seat: WatchCallSeat) => {
      leave();
      const room = new Room({ adaptiveStream: true, dynacast: false });
      roomRef.current = room;
      const refresh = () => {
        if (roomRef.current === room) setTiles(tilesOf(room));
      };
      room
        .on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
          if (track.kind === Track.Kind.Audio) {
            if (!soundRef.current) participant.setVolume(0);
            audioBox.current?.appendChild(track.attach());
          }
          refresh();
        })
        .on(RoomEvent.TrackUnsubscribed, (track) => {
          track.detach().forEach((el) => el.remove());
          refresh();
        })
        .on(RoomEvent.ParticipantConnected, refresh)
        .on(RoomEvent.ParticipantDisconnected, refresh)
        .on(RoomEvent.TrackMuted, refresh)
        .on(RoomEvent.TrackUnmuted, refresh)
        .on(RoomEvent.ActiveSpeakersChanged, refresh)
        .on(RoomEvent.Disconnected, () => {
          if (roomRef.current === room) {
            roomRef.current = null;
            setTiles([]);
            setStatus('ended');
          }
        })
        .on(RoomEvent.ConnectionStateChanged, (state) => {
          if (state === ConnectionState.Connected && roomRef.current === room) setStatus('connected');
        });
      setStatus('connecting');
      setError(null);
      try {
        await room.connect(seat.url, seat.token, { autoSubscribe: true });
        await room.startAudio();
        setStatus('connected');
        refresh();
      } catch (e) {
        if (roomRef.current === room) {
          roomRef.current = null;
          setStatus('failed');
          setError(e instanceof Error ? e.message : 'Could not join the call');
        }
      }
    },
    [leave],
  );

  const toggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    roomRef.current?.remoteParticipants.forEach((p) => p.setVolume(next ? 1 : 0));
    setSoundOn(next);
  }, []);

  return { status, tiles, error, soundOn, join, leave, toggleSound };
}
