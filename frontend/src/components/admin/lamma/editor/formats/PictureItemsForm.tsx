import { Textarea } from '@/components/ui/textarea';
import type { DocItem, InputKind } from '@/types/lamma';
import { useEditor } from '../editor-context';
import { setItemKind, updateItem } from '../doc-ops';
import { INPUT_LABEL, ITEM_KINDS } from '../formats';
import { InputEditor } from '../InputEditor';
import { ItemCard, ItemExtras, PromptEditor } from '../ItemEditor';
import { MediaPicker } from '../MediaPicker';
import { Field, NativeSelect } from '../fields';
import { AddQuestion } from './ListForms';

function AnswerType({ item }: { item: DocItem }) {
  const { doc, update, readOnly } = useEditor();
  const kinds = ITEM_KINDS[doc.format];
  if (kinds.length < 2) return null;
  return (
    <Field label="Answer type" className="w-52">
      {(id) => (
        <NativeSelect id={id} value={item.input.kind} disabled={readOnly} onChange={(v) => update((d) => setItemKind(d, item.id, v as InputKind))}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {INPUT_LABEL[k]}
            </option>
          ))}
        </NativeSelect>
      )}
    </Field>
  );
}

/** SLIDESHOW: a slide (picture or video) shown with the question. */
function Slide({ item }: { item: DocItem }) {
  const { update, readOnly } = useEditor();
  const onChange = (next: DocItem) => update((d) => updateItem(d, item.id, () => next));
  const kind: 'image' | 'video' = item.prompt.kind === 'video' ? 'video' : 'image';
  const setSlide = (slideKind: 'image' | 'video', mediaId: string | undefined) => {
    const next: DocItem = { ...item };
    if (mediaId) {
      next.prompt = { kind: slideKind, mediaId, text: item.prompt.text ?? '' };
      if (slideKind === 'image') next.mediaId = mediaId;
      else delete next.mediaId;
    } else {
      next.prompt = { kind: 'text', text: item.prompt.text ?? '' };
      delete next.mediaId;
    }
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Slide" className="w-32">
          {(id) => (
            <NativeSelect
              id={id}
              value={kind}
              disabled={readOnly}
              onChange={(v) => setSlide(v as 'image' | 'video', undefined)}
            >
              <option value="image">Picture</option>
              <option value="video">Video</option>
            </NativeSelect>
          )}
        </Field>
        <MediaPicker kind={kind} value={item.prompt.mediaId} onChange={(mediaId) => setSlide(kind, mediaId)} />
      </div>
      <Field label="Question" hint='What players are asked about the slide, e.g. "Which film is this?"'>
        {(id) => (
          <Textarea
            id={id}
            dir="auto"
            rows={1}
            className="min-h-9"
            maxLength={500}
            value={item.prompt.text ?? ''}
            disabled={readOnly}
            onChange={(e) => onChange({ ...item, prompt: { ...item.prompt, text: e.target.value } })}
          />
        )}
      </Field>
    </div>
  );
}

/** PICTURE_BOX: a clue whose right answer reveals the hidden picture. */
function Box({ item }: { item: DocItem }) {
  const { update } = useEditor();
  const onChange = (next: DocItem) => update((d) => updateItem(d, item.id, () => next));
  return (
    <div className="space-y-3">
      <Field label="Hidden picture" hint="Revealed when the clue is answered.">
        {() => (
          <MediaPicker
            kind="image"
            value={item.mediaId}
            onChange={(mediaId) => {
              const next = { ...item };
              if (mediaId) next.mediaId = mediaId;
              else delete next.mediaId;
              onChange(next);
            }}
          />
        )}
      </Field>
      <PromptEditor label="Clue" kinds={['text', 'emoji', 'tts']} prompt={item.prompt} onChange={(prompt) => onChange({ ...item, prompt })} />
    </div>
  );
}

/** SLIDESHOW and PICTURE_BOX: every question carries a picture. */
export function PictureItemsForm() {
  const { doc, update } = useEditor();
  const slideshow = doc.format === 'SLIDESHOW';
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        {slideshow
          ? 'Each slide is a picture or a short video; players answer what it shows.'
          : 'Pictures stay covered until their clue is answered. Every question needs its picture.'}
      </p>
      <div className="space-y-2">
        {doc.items.map((item, i) => (
          <ItemCard
            key={item.id}
            index={i}
            count={doc.items.length}
            itemId={item.id}
            defaultOpen={doc.items.length <= 3}
            summary={
              <>
                {item.prompt.text?.trim() || (item.mediaId || item.prompt.mediaId ? '[picture]' : 'Untitled')}
                {item.answer?.canonical && <span className="text-muted-foreground"> → {item.answer.canonical}</span>}
                {!item.mediaId && !item.prompt.mediaId && <span className="text-destructive"> · no picture</span>}
              </>
            }
          >
            <AnswerType item={item} />
            {slideshow ? <Slide item={item} /> : <Box item={item} />}
            <InputEditor item={item} onChange={(next) => update((d) => updateItem(d, item.id, () => next))} />
            <details className="rounded-md border border-border px-3 py-2">
              <summary className="cursor-pointer text-xs font-medium text-muted-foreground">Hint, explanation, difficulty</summary>
              <div className="pt-3">
                <ItemExtras item={item} onChange={(next) => update((d) => updateItem(d, item.id, () => next))} />
              </div>
            </details>
          </ItemCard>
        ))}
      </div>
      <AddQuestion label={slideshow ? 'Add a slide' : 'Add a picture'} />
    </div>
  );
}
