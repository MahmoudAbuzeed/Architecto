import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { tokenStorage } from '../lib/tokenStorage';
import { log } from '../lib/log';

export interface ActiveUser {
  userId: string;
  socketId: string;
  name: string;
  avatarUrl: string | null;
  permission: string;
  color: string;
}

interface UseWhiteboardSocketOptions {
  whiteboardId: string;
  onSceneUpdate: (data: { elements: unknown; appState?: unknown; userId: string }) => void;
  onCursorUpdate: (data: { userId: string; name: string; color: string; cursor: { x: number; y: number } }) => void;
  onUserJoined?: (data: ActiveUser) => void;
  onUserLeft?: (data: { userId: string }) => void;
  onInitialState?: (data: { data: unknown; permission: string; createdBy: string }) => void;
  onActiveUsers?: (users: ActiveUser[]) => void;
  onPermissionChanged?: (data: { targetUserId: string; permission: string; changedBy: string }) => void;
}

// Throttle: fires at most once per `limit` ms, always sends the latest args
function throttle<T extends (...args: unknown[]) => void>(fn: T, limit: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let latestArgs: Parameters<T> | null = null;

  const throttled = (...args: Parameters<T>) => {
    latestArgs = args;
    if (!timer) {
      fn(...latestArgs);
      latestArgs = null;
      timer = setTimeout(() => {
        timer = null;
        if (latestArgs) {
          fn(...latestArgs);
          latestArgs = null;
        }
      }, limit);
    }
  };

  return throttled as T;
}

export function useWhiteboardSocket({
  whiteboardId,
  onSceneUpdate,
  onCursorUpdate,
  onUserJoined,
  onUserLeft,
  onInitialState,
  onActiveUsers,
  onPermissionChanged,
}: UseWhiteboardSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [permission, setPermission] = useState<string>('VIEW');

  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (!token || !whiteboardId) return;

    const wsUrl = import.meta.env.VITE_WS_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || '';
    const socket = io(`${wsUrl}/whiteboard`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-whiteboard', { whiteboardId });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.io.on('reconnect', () => {
      socket.emit('join-whiteboard', { whiteboardId });
    });

    socket.on('whiteboard-state', (data: { data: unknown; permission: string; createdBy: string }) => {
      setPermission(data.permission);
      onInitialState?.(data);
    });

    socket.on('scene-update', onSceneUpdate);
    socket.on('cursor-update', onCursorUpdate);
    if (onUserJoined) socket.on('user-joined', onUserJoined);
    if (onUserLeft) socket.on('user-left', onUserLeft);
    if (onActiveUsers) socket.on('active-users', onActiveUsers);
    if (onPermissionChanged) socket.on('permission-changed', onPermissionChanged);

    socket.on('error', (err: { message: string }) => {
      log.error('Whiteboard socket error', err);
    });

    return () => {
      socket.emit('leave-whiteboard', { whiteboardId });
      socket.disconnect();
      socketRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whiteboardId]);

  // Throttled scene update: at most once per 50ms (~20 fps — smooth enough, avoids flood)
  const throttledSceneEmitRef = useRef<((...args: unknown[]) => void) | null>(null);
  if (!throttledSceneEmitRef.current) {
    throttledSceneEmitRef.current = throttle(((wbId: string, elements: unknown, files?: unknown, appState?: unknown) => {
      socketRef.current?.emit('scene-update', {
        whiteboardId: wbId,
        elements,
        files,
        appState,
      });
    }) as (...args: unknown[]) => void, 50);
  }

  const emitSceneUpdate = useCallback(
    (elements: unknown, files?: unknown, appState?: unknown) => {
      throttledSceneEmitRef.current!(whiteboardId, elements, files, appState);
    },
    [whiteboardId],
  );

  // Throttled cursor update: at most once per 80ms (~12 fps — plenty for pointer position)
  const throttledCursorEmitRef = useRef<((...args: unknown[]) => void) | null>(null);
  if (!throttledCursorEmitRef.current) {
    throttledCursorEmitRef.current = throttle(((wbId: string, cursor: { x: number; y: number }) => {
      socketRef.current?.emit('cursor-update', { whiteboardId: wbId, cursor });
    }) as (...args: unknown[]) => void, 80);
  }

  const emitCursorUpdate = useCallback(
    (cursor: { x: number; y: number }) => {
      throttledCursorEmitRef.current!(whiteboardId, cursor);
    },
    [whiteboardId],
  );

  const emitSave = useCallback(
    (elements: unknown, appState?: unknown, files?: unknown) => {
      socketRef.current?.emit('save-whiteboard', {
        whiteboardId,
        elements,
        appState,
        files,
      });
    },
    [whiteboardId],
  );

  const emitPermissionChanged = useCallback(
    (targetUserId: string, newPermission: string) => {
      socketRef.current?.emit('permission-changed', {
        whiteboardId,
        targetUserId,
        permission: newPermission,
      });
    },
    [whiteboardId],
  );

  return {
    connected,
    permission,
    setPermission,
    emitSceneUpdate,
    emitCursorUpdate,
    emitSave,
    emitPermissionChanged,
  };
}
