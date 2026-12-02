import { useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/lib/toast';
import { useAction } from '../useAction';
import { useEditor } from './editor-context';
import { mediaUsage, removeMedia } from './doc-ops';
import { ACCEPT } from './upload';
import { MediaThumb } from './MediaPicker';
import { SectionTitle } from './fields';

/** Every picture, sound and video the quiz uses (`doc.media`). */
export function MediaLibrary() {
  const { doc, update, upload, readOnly } = useEditor();
  const { ask, dialog } = useAction();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const media = doc.media ?? [];

  const uploadAll = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    let done = 0;
    for (const file of list) {
      setProgress(`Uploading ${done + 1} of ${list.length}…`);
      try {
        await upload(file, file.name.replace(/\.[^.]+$/, '').slice(0, 200));
        done++;
      } catch (e) {
        toast.error(`${file.name}: ${(e as Error).message || 'upload failed'}`);
      }
    }
    setProgress(null);
    if (input.current) input.current.value = '';
    if (done) toast.success(`${done} file${done > 1 ? 's' : ''} added`);
  };

  const remove = (id: string) => {
    const uses = mediaUsage(doc, id);
    if (!uses) return update((d) => removeMedia(d, id));
    void ask({
      title: 'Remove this file?',
      description: `${uses} place${uses > 1 ? 's' : ''} in the quiz use it; they lose it.`,
      confirmLabel: 'Remove',
      destructive: true,
      run: async () => update((d) => removeMedia(d, id)),
    });
  };

  return (
    <Card className="gap-3 p-4">
      <SectionTitle
        actions={
          !readOnly && (
            <>
              <input
                ref={input}
                type="file"
                multiple
                accept={[ACCEPT.IMAGE, ACCEPT.AUDIO, ACCEPT.VIDEO].join(',')}
                className="hidden"
                onChange={(e) => void uploadAll(e.target.files)}
              />
              <Button type="button" size="sm" variant="outline" disabled={!!progress} onClick={() => input.current?.click()}>
                {progress ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {progress ?? 'Upload files'}
              </Button>
            </>
          )
        }
      >
        Media ({media.length} of 100)
      </SectionTitle>
      <p className="text-xs text-muted-foreground">
        Pictures (JPEG, PNG, WebP), sounds and MP4 videos. Lamma resizes them and checks pictures
        before they are shown; the alt text describes a picture for players who cannot see it.
      </p>
      {media.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
      <div className="grid gap-2 md:grid-cols-2">
        {media.map((m) => (
          <div key={m.id} className="flex items-center gap-3 rounded-md border border-border p-2">
            <MediaThumb media={m} className="h-14 w-14 rounded border border-border bg-muted object-cover" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{m.id}</span>
                <span>· {m.kind}</span>
                <span>· used {mediaUsage(doc, m.id)}×</span>
              </div>
              <Input
                dir="auto"
                className="h-7 text-xs"
                placeholder="Alt text"
                maxLength={200}
                value={m.alt ?? ''}
                disabled={readOnly}
                onChange={(e) =>
                  update((d) => ({
                    ...d,
                    media: (d.media ?? []).map((x) => {
                      if (x.id !== m.id) return x;
                      const next = { ...x };
                      if (e.target.value) next.alt = e.target.value;
                      else delete next.alt;
                      return next;
                    }),
                  }))
                }
              />
            </div>
            {!readOnly && (
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Remove the file" onClick={() => remove(m.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>
      {dialog}
    </Card>
  );
}
