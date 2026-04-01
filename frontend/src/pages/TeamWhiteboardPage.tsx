import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI, BinaryFileData, Collaborator } from '@excalidraw/excalidraw/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/types';
import { whiteboardService } from '@/services/whiteboard.service';
import { useWhiteboardSocket, type ActiveUser } from '@/hooks/useWhiteboardSocket';
import { useAuthStore } from '@/store/auth.store';
import { WhiteboardPresencePanel } from '@/components/team/WhiteboardPresencePanel';
import { WhiteboardAccessManager } from '@/components/team/WhiteboardAccessManager';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Wifi, WifiOff } from 'lucide-react';

export function TeamWhiteboardPage() {
  const { teamId, whiteboardId } = useParams<{ teamId: string; whiteboardId: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.user);
  const [title, setTitle] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialData, setInitialData] = useState<{ elements?: unknown[]; appState?: unknown; files?: Record<string, unknown> } | null>(null);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [createdBy, setCreatedBy] = useState<string>('');
  const [accessDialogOpen, setAccessDialogOpen] = useState(false);
  const excalidrawAPIRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isRemoteUpdate = useRef(false);
  const remoteUpdateCounter = useRef(0);
  const collaboratorsRef = useRef<Map<string, Collaborator>>(new Map());
  const collaboratorsSyncScheduled = useRef(false);

  const isAdmin = currentUser?.id === createdBy;

  const handleSceneUpdate = useCallback((data: { elements: unknown; appState?: unknown; files?: Record<string, unknown>; userId: string }) => {
    if (!excalidrawAPIRef.current) return;
    remoteUpdateCounter.current++;
    isRemoteUpdate.current = true;
    excalidrawAPIRef.current.updateScene({
      elements: data.elements as readonly ExcalidrawElement[],
    });
    // Restore any new image files from remote user
    if (data.files) {
      const filesArray = Object.values(data.files) as BinaryFileData[];
      if (filesArray.length > 0) {
        excalidrawAPIRef.current.addFiles(filesArray);
      }
    }
    // Use a counter to safely reset — only clear when no new remote updates arrived
    const counterAtSet = remoteUpdateCounter.current;
    setTimeout(() => {
      if (remoteUpdateCounter.current === counterAtSet) {
        isRemoteUpdate.current = false;
      }
    }, 150);
  }, []);

  // Batch collaborator syncs into a single rAF to avoid per-cursor re-renders
  const syncCollaborators = useCallback(() => {
    if (collaboratorsSyncScheduled.current) return;
    collaboratorsSyncScheduled.current = true;
    requestAnimationFrame(() => {
      collaboratorsSyncScheduled.current = false;
      excalidrawAPIRef.current?.updateScene({
        collaborators: new Map(collaboratorsRef.current) as Map<string, Collaborator>,
      });
    });
  }, []);

  const handleCursorUpdate = useCallback((data: { userId: string; name: string; color: string; cursor: { x: number; y: number } }) => {
    collaboratorsRef.current.set(data.userId, {
      ...collaboratorsRef.current.get(data.userId),
      username: data.name,
      color: { background: data.color, stroke: data.color },
      pointer: { x: data.cursor.x, y: data.cursor.y, tool: 'pointer' },
    });
    syncCollaborators();
  }, [syncCollaborators]);

  const handleInitialState = useCallback((data: { data: unknown; permission: string; createdBy: string }) => {
    const wbData = data.data as { elements?: unknown[]; appState?: unknown; files?: Record<string, unknown> } | null;
    if (wbData) {
      setInitialData(wbData);
      // Restore binary files into Excalidraw after API mounts
      if (wbData.files && excalidrawAPIRef.current) {
        const filesArray = Object.values(wbData.files) as BinaryFileData[];
        if (filesArray.length > 0) {
          excalidrawAPIRef.current.addFiles(filesArray);
        }
      }
    }
    setCreatedBy(data.createdBy);
    setLoading(false);
  }, []);

  const handleActiveUsers = useCallback((users: ActiveUser[]) => {
    setActiveUsers(users);
    users.forEach((u) => {
      if (u.userId === currentUser?.id) return;
      if (!collaboratorsRef.current.has(u.userId)) {
        collaboratorsRef.current.set(u.userId, {
          username: u.name,
          color: { background: u.color, stroke: u.color },
          avatarUrl: u.avatarUrl || undefined,
        });
      }
    });
    syncCollaborators();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleUserJoined = useCallback((user: ActiveUser) => {
    setActiveUsers((prev) => [...prev.filter((u) => u.userId !== user.userId), user]);
    if (user.userId !== currentUser?.id) {
      collaboratorsRef.current.set(user.userId, {
        username: user.name,
        color: { background: user.color, stroke: user.color },
        avatarUrl: user.avatarUrl || undefined,
      });
      syncCollaborators();
    }
  }, [currentUser?.id]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleUserLeft = useCallback(({ userId }: { userId: string }) => {
    setActiveUsers((prev) => prev.filter((u) => u.userId !== userId));
    collaboratorsRef.current.delete(userId);
    syncCollaborators();
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handlePermissionChanged = useCallback((data: { targetUserId: string; permission: string }) => {
    setActiveUsers((prev) =>
      prev.map((u) =>
        u.userId === data.targetUserId ? { ...u, permission: data.permission } : u,
      ),
    );
    if (data.targetUserId === currentUser?.id) {
      setPermission(data.permission);
    }
  }, [currentUser?.id]);

  const {
    connected,
    permission,
    setPermission,
    emitSceneUpdate,
    emitCursorUpdate,
    emitSave,
    emitPermissionChanged,
  } = useWhiteboardSocket({
    whiteboardId: whiteboardId || '',
    onSceneUpdate: handleSceneUpdate,
    onCursorUpdate: handleCursorUpdate,
    onInitialState: handleInitialState,
    onActiveUsers: handleActiveUsers,
    onUserJoined: handleUserJoined,
    onUserLeft: handleUserLeft,
    onPermissionChanged: handlePermissionChanged,
  });

  useEffect(() => {
    if (!whiteboardId) return;
    whiteboardService.get(whiteboardId).then((wb) => {
      setTitle(wb.title);
      setCreatedBy(wb.createdBy);
      if (wb.data) {
        const wbData = wb.data as { elements?: unknown[]; appState?: unknown; files?: Record<string, unknown> };
        setInitialData(wbData);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [whiteboardId]);

  const handleChange = useCallback(() => {
    if (!excalidrawAPIRef.current || isRemoteUpdate.current) return;

    const elements = excalidrawAPIRef.current.getSceneElements();
    const files = excalidrawAPIRef.current.getFiles();

    // Broadcast to other users (include files so images propagate)
    emitSceneUpdate(elements, files);

    // Auto-save with debounce
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const api = excalidrawAPIRef.current;
      if (!api) return;
      const els = api.getSceneElements();
      const appState = api.getAppState();
      const files = api.getFiles();
      emitSave(els, {
        viewBackgroundColor: appState.viewBackgroundColor,
        gridSize: appState.gridSize,
      }, files);
    }, 2000);
  }, [emitSceneUpdate, emitSave]);

  const handleManualSave = async () => {
    if (!excalidrawAPIRef.current || !whiteboardId) return;
    setSaving(true);
    try {
      const elements = excalidrawAPIRef.current.getSceneElements();
      const appState = excalidrawAPIRef.current.getAppState();
      const files = excalidrawAPIRef.current.getFiles();
      await whiteboardService.saveData(whiteboardId, {
        elements,
        appState: {
          viewBackgroundColor: appState.viewBackgroundColor,
          gridSize: appState.gridSize,
        },
        files,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePointerUpdate = useCallback(
    (payload: { pointer: { x: number; y: number; tool: 'pointer' | 'laser' } }) => {
      emitCursorUpdate({ x: payload.pointer.x, y: payload.pointer.y });
    },
    [emitCursorUpdate],
  );

  const canEdit = permission === 'EDIT';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-2 border-b bg-background shrink-0">
        <Button variant="ghost" size="icon" onClick={() => navigate(`/teams/${teamId}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="font-semibold truncate">{title}</h1>
        <div className="ml-auto flex items-center gap-3">
          <WhiteboardPresencePanel
            activeUsers={activeUsers}
            isAdmin={isAdmin}
            onManageAccess={() => setAccessDialogOpen(true)}
          />
          {connected ? (
            <span className="flex items-center gap-1 text-xs text-green-600">
              <Wifi className="h-3 w-3" /> Live
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <WifiOff className="h-3 w-3" /> Offline
            </span>
          )}
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded bg-muted">
            {permission}
          </span>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={handleManualSave} disabled={saving} className="gap-1.5">
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
          )}
        </div>
      </div>

      {/* Excalidraw Canvas */}
      <div className="flex-1">
        <Excalidraw
          excalidrawAPI={(api) => {
            excalidrawAPIRef.current = api;
            // Restore binary files (images) once API is ready
            if (initialData?.files) {
              const filesArray = Object.values(initialData.files) as BinaryFileData[];
              if (filesArray.length > 0) {
                api.addFiles(filesArray);
              }
            }
          }}
          initialData={initialData ? {
            elements: (initialData.elements || []) as readonly ExcalidrawElement[],
            appState: initialData.appState as Record<string, unknown>,
          } : undefined}
          onChange={canEdit ? handleChange : undefined}
          viewModeEnabled={!canEdit}
          isCollaborating={true}
          onPointerUpdate={handlePointerUpdate}
          UIOptions={{
            canvasActions: {
              export: { saveFileToDisk: true },
            },
          }}
        />
      </div>

      {/* Access Management Dialog */}
      <WhiteboardAccessManager
        whiteboardId={whiteboardId || ''}
        isOpen={accessDialogOpen}
        onClose={() => setAccessDialogOpen(false)}
        onPermissionChanged={(targetUserId, newPermission) => {
          emitPermissionChanged(targetUserId, newPermission);
        }}
      />
    </div>
  );
}
