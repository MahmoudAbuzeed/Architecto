import { useRef, useState } from 'react';
import { Excalidraw, exportToBlob } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import type { SystemDesignContent } from '../editors/types';

interface Props {
  content: SystemDesignContent;
  onSubmit: (submission: { sceneJson: unknown; pngBase64: string | null; rationale: string }) => Promise<void>;
  submitting: boolean;
}

export function SystemDesignStep({ content, onSubmit, submitting }: Props) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const [rationale, setRationale] = useState('');

  async function handleSubmit() {
    const api = apiRef.current;
    if (!api) {
      await onSubmit({ sceneJson: null, pngBase64: null, rationale });
      return;
    }
    const elements = api.getSceneElements();
    let pngBase64: string | null = null;
    if (elements.length > 0) {
      try {
        const blob = await exportToBlob({
          elements,
          appState: { ...api.getAppState(), exportWithDarkMode: false },
          files: api.getFiles(),
          getDimensions: () => ({ width: 1600, height: 1000, scale: 1 }),
        });
        pngBase64 = await new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve((reader.result as string).split(',')[1] || null);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        });
      } catch {
        pngBase64 = null;
      }
    }
    const sceneJson = {
      elements: JSON.parse(JSON.stringify(elements)),
      appState: {
        viewBackgroundColor: api.getAppState().viewBackgroundColor,
      },
    };
    await onSubmit({ sceneJson, pngBase64, rationale });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h3 className="text-base font-semibold">{content.title}</h3>}
        {content.expectedDurationMinutes != null && <Badge variant="outline">⏱ {content.expectedDurationMinutes}m</Badge>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
        <div className="space-y-3 text-sm">
          {content.scenario && (
            <div>
              <Label className="text-xs text-muted-foreground">Scenario</Label>
              <p className="whitespace-pre-wrap">{content.scenario}</p>
            </div>
          )}
          {content.scaleHints && content.scaleHints.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Scale</Label>
              <ul className="list-disc list-inside text-xs">{content.scaleHints.map((h, i) => <li key={i}>{h}</li>)}</ul>
            </div>
          )}
          {content.functionalRequirements && content.functionalRequirements.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Functional</Label>
              <ul className="list-disc list-inside text-xs">{content.functionalRequirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
          {content.nonFunctionalRequirements && content.nonFunctionalRequirements.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Non-functional</Label>
              <ul className="list-disc list-inside text-xs">{content.nonFunctionalRequirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
          {content.mustCover && content.mustCover.length > 0 && (
            <div>
              <Label className="text-xs text-muted-foreground">Make sure to cover</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {content.mustCover.map((m, i) => <Badge key={i} variant="outline" className="text-[10px]">{m}</Badge>)}
              </div>
            </div>
          )}
          {content.outOfScope && content.outOfScope.length > 0 && (
            <div className="text-xs text-muted-foreground italic">
              Out of scope: {content.outOfScope.join(', ')}
            </div>
          )}
        </div>

        <div className="h-[600px] border rounded-md overflow-hidden">
          <Excalidraw
            excalidrawAPI={(api) => { apiRef.current = api; }}
            UIOptions={{
              canvasActions: { loadScene: false, saveToActiveFile: false, export: false },
            }}
            theme="light"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Rationale (optional)</Label>
        <Textarea
          rows={4}
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
          placeholder="Walk us through your design — key tradeoffs, why you picked these components, what you'd do differently at 100x scale."
        />
      </div>

      <div className="flex justify-end pt-3 border-t">
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          Submit design
        </Button>
      </div>
    </div>
  );
}
