import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/admin/primitives';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import { LANGS, QUIZ_FORMATS, type QuizFormat } from '@/types/lamma';
import { cn } from '@/lib/utils';
import { defaultDoc, FORMAT_INFO } from './formats';
import { schemaGaps } from './schema-gaps';
import { Field, NativeSelect } from './fields';

const LANG_LABEL: Record<string, string> = { 'ar-EG': 'Egyptian Arabic', ar: 'Arabic (MSA)', en: 'English' };

/** Step one of a new pack: its format, title and language. */
export function NewPackForm() {
  const navigate = useNavigate();
  const [format, setFormat] = useState<QuizFormat>('CLASSIC');
  const [title, setTitle] = useState('');
  const [lang, setLang] = useState('ar-EG');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (!title.trim()) return;
    setBusy(true);
    try {
      const doc = defaultDoc(format);
      // A picture-click or map quiz cannot pass the schema before its picture
      // or map is chosen, so the server starts it from its own empty document.
      const draft = await lammaQuizService.create({
        title: title.trim(),
        format,
        lang,
        ...(schemaGaps(doc).length === 0 && { doc }),
      });
      navigate(`/admin/lamma/quizzes/${encodeURIComponent(draft.id)}/edit`, { replace: true });
    } catch {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/lamma/quizzes" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> Quizzes
      </Link>
      <PageHeader
        eyebrow="Lamma"
        title="New pack"
        description="Packs made here are published by «لمّة», Lamma’s own account, like the launch catalogue. The format cannot change later."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {QUIZ_FORMATS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormat(f)}
            className={cn(
              'rounded-lg border p-3 text-start transition-colors',
              format === f ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted',
            )}
            aria-pressed={format === f}
          >
            <div className="text-sm font-semibold">{FORMAT_INFO[f].label}</div>
            <div className="mt-1 text-xs text-muted-foreground">{FORMAT_INFO[f].description}</div>
          </button>
        ))}
      </div>
      <Card className="max-w-xl gap-4 p-4">
        <Field label="Title">
          {(id) => (
            <Input
              id={id}
              dir="auto"
              value={title}
              maxLength={120}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void create()}
            />
          )}
        </Field>
        <Field label="Language" className="max-w-xs">
          {(id) => (
            <NativeSelect id={id} value={lang} onChange={setLang}>
              {LANGS.map((l) => (
                <option key={l} value={l}>
                  {LANG_LABEL[l] ?? l}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <div>
          <Button onClick={() => void create()} disabled={busy || !title.trim()}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Create the {FORMAT_INFO[format].label.toLowerCase()} pack
          </Button>
        </div>
      </Card>
    </div>
  );
}
