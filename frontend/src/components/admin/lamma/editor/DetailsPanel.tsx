import { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import { DIFFICULTIES, LANGS, type Difficulty, type QuizFormat, type QuizMeta } from '@/types/lamma';
import { coverUrl } from '../format';
import { useEditor } from './editor-context';
import { ACCEPT, uploadToLamma } from './upload';
import { Check, Field, NativeSelect } from './fields';

export interface EditableMeta extends QuizMeta {
  title: string;
  lang: string;
  tags: string[];
}

const PARTY_TAG = 'party';
const PARTY_FORMATS: ReadonlySet<QuizFormat> = new Set(['CLASSIC', 'MULTIPLE_CHOICE']);
const LANG_LABEL: Record<string, string> = { 'ar-EG': 'Egyptian Arabic', ar: 'Arabic (MSA)', en: 'English' };

/** Title, language, category, tags (with the party switch), difficulty and cover. */
export function DetailsPanel({
  meta,
  onChange,
  format,
}: {
  meta: EditableMeta;
  /** Takes an update of the latest details, so an upload that ends later keeps what was typed meanwhile. */
  onChange: (update: (meta: EditableMeta) => EditableMeta) => void;
  format: QuizFormat;
}) {
  const { readOnly, doc, quizId } = useEditor();
  const categories = useAsyncData((s) => lammaQuizService.categories(s), []);
  const category = categories.data?.find((c) => c.id === meta.categoryId);
  const [tag, setTag] = useState('');
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<EditableMeta>) => onChange((current) => ({ ...current, ...patch }));
  const party = meta.tags.includes(PARTY_TAG);
  const images = (doc.media ?? []).filter((m) => m.kind === 'image');

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t || meta.tags.includes(t) || t.startsWith('catalog:')) return;
    set({ tags: [...meta.tags, t] });
  };

  const uploadCover = async (f: File | undefined) => {
    if (!f) return;
    setUploading(true);
    try {
      const asset = await uploadToLamma(f, undefined, quizId);
      set({ coverMediaId: asset.assetId });
    } catch (e) {
      toast.error((e as Error).message || 'Upload failed');
    } finally {
      setUploading(false);
      if (file.current) file.current.value = '';
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card className="gap-4 p-4">
        <Field label="Title">
          {(id) => <Input id={id} dir="auto" value={meta.title} maxLength={120} disabled={readOnly} onChange={(e) => set({ title: e.target.value })} />}
        </Field>
        <Field label="Description">
          {(id) => (
            <Textarea
              id={id}
              dir="auto"
              rows={3}
              maxLength={500}
              value={meta.description ?? ''}
              disabled={readOnly}
              onChange={(e) => set({ description: e.target.value || null })}
            />
          )}
        </Field>
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Language">
            {(id) => (
              <NativeSelect id={id} value={meta.lang} disabled={readOnly} onChange={(v) => set({ lang: v })}>
                {LANGS.map((l) => (
                  <option key={l} value={l}>
                    {LANG_LABEL[l] ?? l}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Category">
            {(id) => (
              <NativeSelect
                id={id}
                value={meta.categoryId ?? ''}
                disabled={readOnly}
                onChange={(v) => set({ categoryId: v || null, subcategoryId: null })}
              >
                <option value="">None</option>
                {(categories.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} · {c.nameAr}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Subcategory">
            {(id) => (
              <NativeSelect
                id={id}
                value={meta.subcategoryId ?? ''}
                disabled={readOnly || !category?.subcategories?.length}
                onChange={(v) => set({ subcategoryId: v || null })}
              >
                <option value="">None</option>
                {(category?.subcategories ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn} · {s.nameAr}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
        </div>
        <Field label="Difficulty" className="max-w-xs">
          {(id) => (
            <NativeSelect id={id} value={meta.difficulty ?? ''} disabled={readOnly} onChange={(v) => set({ difficulty: (v || null) as Difficulty | null })}>
              <option value="">Not set</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d.toLowerCase()}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Tags</div>
          <div className="flex flex-wrap items-center gap-1.5">
            {meta.tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs" dir="auto">
                {t}
                {!readOnly && !t.startsWith('catalog:') && (
                  <button type="button" aria-label={`Remove ${t}`} onClick={() => set({ tags: meta.tags.filter((x) => x !== t) })}>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
            {!readOnly && (
              <Input
                dir="auto"
                className="h-7 w-40 text-xs"
                placeholder="Add a tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag(tag);
                    setTag('');
                  }
                }}
              />
            )}
          </div>
          {PARTY_FORMATS.has(format) ? (
            <Check
              checked={party}
              disabled={readOnly}
              onChange={(on) => set({ tags: on ? [...meta.tags, PARTY_TAG] : meta.tags.filter((t) => t !== PARTY_TAG) })}
              label="Party starter pack"
              hint="Offered first when a party picks its questions: Classic or Multiple choice, mixed difficulty, at least half the questions without a picture."
            />
          ) : (
            <p className="text-xs text-muted-foreground">Only Classic and Multiple choice quizzes can be party starter packs.</p>
          )}
        </div>
      </Card>

      <Card className="gap-3 p-4">
        <div className="text-xs font-medium text-muted-foreground">Cover</div>
        {meta.coverMediaId ? (
          <img src={coverUrl(meta.coverMediaId)} alt="Cover" className="aspect-square w-full rounded-md border border-border object-cover" />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
            No cover
          </div>
        )}
        {!readOnly && (
          <div className="flex flex-wrap gap-2">
            <input ref={file} type="file" accept={ACCEPT.IMAGE} className="hidden" onChange={(e) => void uploadCover(e.target.files?.[0])} />
            <Button type="button" size="sm" variant="outline" disabled={uploading} onClick={() => file.current?.click()}>
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Upload a cover
            </Button>
            {meta.coverMediaId && (
              <Button type="button" size="sm" variant="ghost" onClick={() => set({ coverMediaId: null })}>
                Remove
              </Button>
            )}
          </div>
        )}
        {!readOnly && images.length > 0 && (
          <Field label="…or use a picture from the quiz">
            {(id) => (
              <NativeSelect id={id} value="" onChange={(v) => v && set({ coverMediaId: v })}>
                <option value="">Choose…</option>
                {images.map((m) => (
                  <option key={m.id} value={m.assetId}>
                    {m.alt || m.id}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
        )}
      </Card>
    </div>
  );
}
