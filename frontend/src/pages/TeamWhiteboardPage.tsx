import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { whiteboardService } from '@/services/whiteboard.service';
import { useWhiteboardSocket } from '@/hooks/useWhiteboardSocket';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Wifi, WifiOff } from 'lucide-react';

export function TeamWhiteboardPage() {
  const { teamId, whiteboardId } = useParams<{ teamId: string; whiteboardId: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialData, setInitialData] = useState<{ elements?: unknown[]; appState?: unknown } | null>(null);
  const excalidrawAPIRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isRemoteUpdate = useRef(false);

  const handleSceneUpdate = useCallback((data: { elements: unknown; appState?: unknown; userId: string }) => {
    if (!excalidrawAPIRef.current) return;
    isRemoteUpdate.current = true;
    excalidrawAPIRef.current.updateScene({
      elements: data.elements as any,
    });
    setTimeout(() => { isRemoteUpdate.current = false; }, 100);
  }, []);

  const handleCursorUpdate = useCallback((_data: { userId: string; cursor: { x: number; y: number } }) => {
    // Cursor overlays could be rendered here
  }, []);

  const handleInitialState = useCallback((data: { data: unknown; permission: string }) => {
    const wbData = data.data as { elements?: unknown[]; appState?: unknown } | null;
    if (wbData) {
      setInitialData(wbData);
    }
    setLoading(false);
  }, []);

  const { connected, permission, emitSceneUpdate, emitSave } = useWhiteboardSocket({
    whiteboardId: whiteboardId || '',
    onSceneUpdate: handleSceneUpdate,
    onCursorUpdate: handleCursorUpdate,
    onInitialState: handleInitialState,
  });

  useEffect(() => {
    if (!whiteboardId) return;
    whiteboardService.get(whiteboardId).then((wb) => {
      setTitle(wb.title);
      if (wb.data) {
        setInitialData(wb.data);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [whiteboardId]);

  const handleChange = useCallback(() => {
    if (!excalidrawAPIRef.current || isRemoteUpdate.current) return;

    const elements = excalidrawAPIRef.current.getSceneElements();

    // Broadcast to other users
    emitSceneUpdate(elements);

    // Auto-save with debounce
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const api = excalidrawAPIRef.current;
      if (!api) return;
      const els = api.getSceneElements();
      const appState = api.getAppState();
      emitSave(els, {
        viewBackgroundColor: appState.viewBackgroundColor,
        gridSize: appState.gridSize,
      });
    }, 2000);
  }, [emitSceneUpdate, emitSave]);

  const handleManualSave = async () => {
    if (!excalidrawAPIRef.current || !whiteboardId) return;
    setSaving(true);
    try {
      const elements = excalidrawAPIRef.current.getSceneElements();
      const appState = excalidrawAPIRef.current.getAppState();
      await whiteboardService.saveData(whiteboardId, {
        elements,
        appState: {
          viewBackgroundColor: appState.viewBackgroundColor,
          gridSize: appState.gridSize,
        },
      });
    } finally {
      setSaving(false);
    }
  };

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
        <div className="ml-auto flex items-center gap-2">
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
          excalidrawAPI={(api) => { excalidrawAPIRef.current = api; }}
          initialData={initialData ? {
            elements: (initialData.elements || []) as any,
            appState: initialData.appState as any,
          } : undefined}
          onChange={canEdit ? handleChange : undefined}
          viewModeEnabled={!canEdit}
          UIOptions={{
            canvasActions: {
              export: { saveFileToDisk: true },
            },
          }}
        />
      </div>
    </div>
  );
}
