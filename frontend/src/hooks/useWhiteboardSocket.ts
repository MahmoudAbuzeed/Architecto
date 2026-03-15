import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';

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
    const token = localStorage.getItem('accessToken');
    if (!token || !whiteboardId) return;

    const wsUrl = import.meta.env.VITE_WS_URL;
    const socket = io(wsUrl ? `${wsUrl}/whiteboard` : '/whiteboard', {
      auth: { token },
      transports: wsUrl ? ['websocket', 'polling'] : ['polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-whiteboard', { whiteboardId });
    });

    socket.on('disconnect', () => setConnected(false));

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
      console.error('Whiteboard socket error:', err.message);
    });

    return () => {
      socket.emit('leave-whiteboard', { whiteboardId });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [whiteboardId]);

  const emitSceneUpdate = useCallback(
    (elements: unknown, appState?: unknown) => {
      socketRef.current?.emit('scene-update', {
        whiteboardId,
        elements,
        appState,
      });
    },
    [whiteboardId],
  );

  const emitCursorUpdate = useCallback(
    (cursor: { x: number; y: number }) => {
      socketRef.current?.emit('cursor-update', { whiteboardId, cursor });
    },
    [whiteboardId],
  );

  const emitSave = useCallback(
    (elements: unknown, appState?: unknown) => {
      socketRef.current?.emit('save-whiteboard', {
        whiteboardId,
        elements,
        appState,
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
