import { useEffect, useRef, useState } from 'react';
import { ImageIcon, Loader2, Music, Upload, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/lib/toast';
import type { MediaRef } from '@/types/lamma';
import { coverUrl } from '../format';
import { useEditor } from './editor-context';
import { ACCEPT } from './upload';
import { NativeSelect } from './fields';

type Kind = MediaRef['kind'];

const ACCEPT_BY_KIND: Record<Kind, string> = {
  image: ACCEPT.IMAGE,
  audio: ACCEPT.AUDIO,
  video: ACCEPT.VIDEO,
};

export function MediaThumb({ media, className }: { media: MediaRef | undefined; className?: string }) {
  if (!media) return null;
  if (media.kind === 'image') {
    return (
      <img
        src={coverUrl(media.assetId)}
        alt={media.alt ?? ''}
        className={className ?? 'h-12 w-12 rounded border border-border object-cover bg-muted'}
        loading="lazy"
      />
    );
  }
  const Icon = media.kind === 'audio' ? Music : Video;
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded border border-border bg-muted">
      <Icon className="h-5 w-5 text-muted-foreground" />
    </span>
  );
}

/**
 * Picks a file the quiz already has (of one kind) or uploads a new one into
 * `doc.media`; hands back the media entry id.
 */
export function MediaPicker({
  kind,
  value,
  onChange,
  allowClear = true,
  label,
}: {
  kind: Kind;
  value: string | undefined;
  /** `ref` is the chosen entry itself, which a fresh upload's caller cannot find in `doc` yet. */
  onChange: (mediaId: string | undefined, ref?: MediaRef) => void;
  allowClear?: boolean;
  label?: string;
}) {
  const { doc, upload, readOnly } = useEditor();
  const input = useRef<HTMLInputElement>(null);
  // An upload ends after the admin may have typed more: hand the file to the
  // handler of the latest render, which holds what they typed.
  const latestOnChange = useRef(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  });
  const [busy, setBusy] = useState<string | null>(null);
  const options = (doc.media ?? []).filter((m) => m.kind === kind);
  const current = (doc.media ?? []).find((m) => m.id === value);
  const noun = kind === 'image' ? 'picture' : kind;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    try {
      setBusy('Uploading…');
      const ref = await upload(file);
      latestOnChange.current(ref.id, ref);
    } catch (e) {
      toast.error((e as Error).message || 'Upload failed');
    } finally {
      setBusy(null);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {current ? <MediaThumb media={current} /> : (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded border border-dashed border-border">
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
        </span>
      )}
      {options.length > 0 && (
        <NativeSelect
          aria-label={label ?? `Choose a ${noun}`}
          value={value ?? ''}
          disabled={readOnly}
          onChange={(v) => onChange(v || undefined, options.find((m) => m.id === v))}
          className="w-44"
        >
          <option value="">{`No ${noun}`}</option>
          {options.map((m) => (
            <option key={m.id} value={m.id}>
              {m.alt ? `${m.alt} (${m.id})` : m.id}
            </option>
          ))}
        </NativeSelect>
      )}
      {!readOnly && (
        <>
          <input
            ref={input}
            type="file"
            accept={ACCEPT_BY_KIND[kind]}
            className="hidden"
            onChange={(e) => void pick(e.target.files?.[0])}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!!busy}
            onClick={() => input.current?.click()}
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {busy ?? `Upload ${noun}`}
          </Button>
          {allowClear && value && (
            <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove the ${noun}`} onClick={() => onChange(undefined)}>
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </>
      )}
    </div>
  );
}
