import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { interviewService } from '@/services/interview.service';
import { Loader2, Save, CheckCircle2, AlertTriangle } from 'lucide-react';

import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

export interface WhiteboardHandle {
  /** Returns a base64-encoded PNG of the current whiteboard, or null if empty */
  getScreenshot: () => Promise<string | null>;
}

interface InterviewWhiteboardProps {
  sessionId: string;
}

export const InterviewWhiteboard = forwardRef<
  WhiteboardHandle,
  InterviewWhiteboardProps
>(function InterviewWhiteboard({ sessionId }, ref) {
  const excalidrawApiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [initialData, setInitialData] = useState<Record<string, unknown> | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>('');

  // Expose getScreenshot to parent via ref
  useImperativeHandle(ref, () => ({
    getScreenshot: async () => {
      const api = excalidrawApiRef.current;
      if (!api) return null;

      const elements = api.getSceneElements();
      // If the whiteboard is empty, return null
      if (!elements || elements.length === 0) return null;

      try {
        const blob = await exportToBlob({
          elements,
          appState: {
            ...api.getAppState(),
            exportWithDarkMode: false,
          },
          files: api.getFiles(),
          getDimensions: () => ({ width: 1200, height: 800, scale: 1 }),
        });

        // Convert blob to base64
        return new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result as string;
            // Strip the data:image/png;base64, prefix
            const raw = base64.split(',')[1] || null;
            resolve(raw);
          };
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        });
      } catch {
        return null;
      }
    },
  }));

  // Load saved whiteboard data on mount
  useEffect(() => {
    interviewService
      .loadWhiteboard(sessionId)
      .then((data) => {
        if (data) {
          setInitialData(data);
        }
        setLoaded(true);
      })
      .catch(() => {
        setLoaded(true);
      });
  }, [sessionId]);

  // Auto-save with debounce
  const handleChange = useCallback(() => {
    if (!excalidrawApiRef.current) return;

    // Clear previous timer
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    // Debounce save by 2 seconds
    saveTimerRef.current = setTimeout(() => {
      if (!excalidrawApiRef.current) return;

      const elements = excalidrawApiRef.current.getSceneElements();
      const appState = excalidrawApiRef.current.getAppState();

      const payload = {
        elements: JSON.parse(JSON.stringify(elements)),
        appState: {
          viewBackgroundColor: appState.viewBackgroundColor,
          gridSize: appState.gridSize,
          zoom: appState.zoom,
          scrollX: appState.scrollX,
          scrollY: appState.scrollY,
        },
      };

      // Skip save if nothing changed
      const serialized = JSON.stringify(payload);
      if (serialized === lastSavedRef.current) return;

      setSaveStatus('saving');
      interviewService
        .saveWhiteboard(sessionId, payload)
        .then(() => {
          lastSavedRef.current = serialized;
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
        })
        .catch(() => {
          // Surface a persistent "not saved" state rather than silently
          // dropping back to idle — otherwise a failed auto-save is
          // indistinguishable from "nothing to save" and the user can lose work.
          setSaveStatus('error');
        });
    }, 2000);
  }, [sessionId]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-full bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {/* Save status indicator */}
      <div className="absolute top-2 right-2 z-50 flex items-center gap-1.5 px-2 py-1 rounded-md bg-background/80 backdrop-blur-sm border text-xs text-muted-foreground">
        {saveStatus === 'saving' && (
          <>
            <Save className="h-3 w-3 animate-pulse" />
            <span>Saving...</span>
          </>
        )}
        {saveStatus === 'saved' && (
          <>
            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-600">Saved</span>
          </>
        )}
        {saveStatus === 'idle' && (
          <>
            <Save className="h-3 w-3" />
            <span>Auto-save</span>
          </>
        )}
        {saveStatus === 'error' && (
          <>
            <AlertTriangle className="h-3 w-3 text-destructive" />
            <span className="text-destructive">Save failed</span>
          </>
        )}
      </div>

      <Excalidraw
        excalidrawAPI={(api) => {
          excalidrawApiRef.current = api;
        }}
        initialData={
          initialData
            ? {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                elements: (initialData.elements as any) ?? [],
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                appState: (initialData.appState as any) ?? {},
              }
            : undefined
        }
        onChange={handleChange}
        UIOptions={{
          canvasActions: {
            loadScene: false,
            export: false,
            saveToActiveFile: false,
          },
        }}
        theme="light"
      />
    </div>
  );
});
