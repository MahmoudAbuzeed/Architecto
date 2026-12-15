import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRightLeft, Check, CloudOff, ListPlus, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaQuizService, type PublishStatus } from '@/services/lamma/quiz.service';
import { TRANSFERABLE_FORMATS, type MediaRef, type QuizDoc, type QuizDraft, type TransferResult } from '@/types/lamma';
import { QuizDocView } from '../QuizDocView';
import { QuizStatusChip, Spinner, UserLink } from '../ui';
import { formatLabel } from '../format';
import { EditorContext, type EditorApi } from './editor-context';
import { normalizeDoc, starterDoc } from './doc-ops';
import { newId, takenIds } from './ids';
import { uploadToLamma } from './upload';
import { useAutosave, type SaveState } from './useAutosave';
import { QuestionsTab } from './QuestionsTab';
import { DetailsPanel, type EditableMeta } from './DetailsPanel';
import { SettingsPanel } from './SettingsPanel';
import { MediaLibrary } from './MediaLibrary';
import { ProblemsPanel } from './ProblemsPanel';
import { PublishDialog } from './PublishDialog';
import { initialPublishStatus } from './publish';
import { QuestionPickerDialog } from '../transfer/QuestionPickerDialog';
import { TransferDialog } from '../transfer/TransferDialog';
import { questionLabel, transferSummary } from '../transfer/transfer';

const JsonEditor = lazy(() => import('./JsonEditor'));

function metaOf(draft: QuizDraft): EditableMeta {
  return {
    title: draft.title,
    description: draft.description,
    lang: draft.lang,
    categoryId: draft.categoryId,
    subcategoryId: draft.subcategoryId,
    tags: draft.tags ?? [],
    difficulty: draft.difficulty,
    coverMediaId: draft.coverMediaId,
  };
}

function SaveBadge({ state, error }: { state: SaveState; error: string | null }) {
  switch (state) {
    case 'saving':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" /> Saving…
        </span>
      );
    case 'dirty':
      return <span className="text-xs text-muted-foreground">Unsaved changes</span>;
    case 'blocked':
      return <span className="text-xs text-amber-600 dark:text-amber-400">Not saved: fill in what is needed below</span>;
    case 'error':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-destructive" title={error ?? undefined}>
          <CloudOff className="h-3 w-3" /> Not saved: {error}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Check className="h-3 w-3" /> Saved
        </span>
      );
  }
}

function Editor({ draft }: { draft: QuizDraft }) {
  const navigate = useNavigate();
  const readOnly = draft.readOnly;
  const [doc, setDoc] = useState<QuizDoc>(() => normalizeDoc(starterDoc(draft)));
  /** The document as it was last taken from the server: while it is still this one, nothing in it is unsaved. */
  const taken = useRef(doc);
  const [meta, setMeta] = useState<EditableMeta>(() => metaOf(draft));
  const [tab, setTab] = useState('questions');
  const [publishing, setPublishing] = useState(false);
  /** Questions coming in from the catalogue, or going out to another pack. */
  const [transfer, setTransfer] = useState<'in' | 'out' | null>(null);
  const detail = useAsyncData((s) => lammaQuizService.detail(draft.id, s).catch(() => null), [draft.id]);

  const save = useAutosave({
    quizId: draft.id,
    meta,
    doc,
    enabled: !readOnly,
    initialProblems: draft.problems,
    initialPartyProblems: draft.partyProblems,
  });

  const update = useCallback((fn: (d: QuizDoc) => QuizDoc) => {
    if (!readOnly) setDoc((d) => fn(d));
  }, [readOnly]);

  const upload = useCallback(
    async (file: File, alt?: string): Promise<MediaRef> => {
      const asset = await uploadToLamma(file, undefined, draft.id);
      const ref: MediaRef = {
        id: newId('m', takenIds(doc)),
        assetId: asset.assetId,
        kind: asset.kind,
        ...(alt && { alt }),
      };
      setDoc((d) => ({ ...d, media: [...(d.media ?? []), ref] }));
      return ref;
    },
    [doc, draft.id],
  );

  const api: EditorApi = useMemo(
    () => ({ doc, lang: meta.lang, readOnly, quizId: draft.id, update, upload }),
    [doc, meta.lang, readOnly, draft.id, update, upload],
  );

  const blocking = save.gaps.length + save.problems.length;
  const status = detail.data?.status ?? draft.status;

  const publish = async (target: PublishStatus) => {
    const saved = await save.flush();
    if (!saved) {
      toast.error('Save the draft first: fix what the problems list says.');
      return;
    }
    try {
      await lammaQuizService.publish(draft.id, target);
      toast.success('Published');
      navigate(`/admin/lamma/quizzes/${encodeURIComponent(draft.id)}`);
    } catch {
      // the client already showed why
    }
  };

  const author = detail.data?.author;
  const source = detail.data?.source;
  // Questions go between Lamma's own packs, in the formats whose questions stand alone.
  const canTransfer = !readOnly && source === 'house' && TRANSFERABLE_FORMATS.includes(draft.format);

  /**
   * Before the server changes the draft itself, it must hold what is on
   * screen. A document nobody touched since it was opened has nothing to
   * save, even when it cannot be saved (a new pack's blank first question).
   */
  const saveFirst = async () => (await save.flush()) || doc === taken.current;

  /** The server changed the draft: its document replaces the one on screen. */
  const transferred = async (result: TransferResult, draftChanged: boolean) => {
    setTransfer(null);
    toast.success(transferSummary(result));
    if (!draftChanged) return;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const fresh = await lammaQuizService.draft(draft.id);
        const next = normalizeDoc(fresh.doc);
        taken.current = next;
        setDoc(next);
        return;
      } catch {
        // tried again below
      }
    }
    // Saving what is on screen now would undo the change: leave the editor instead.
    toast.error('The pack changed, but its draft could not be read again. Open the editor again to go on.');
    navigate(`/admin/lamma/quizzes/${encodeURIComponent(draft.id)}`);
  };

  return (
    <EditorContext.Provider value={api}>
      <div className="space-y-4">
        <Link
          to={`/admin/lamma/quizzes/${encodeURIComponent(draft.id)}`}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Quiz page
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="text-xs text-muted-foreground">
              Lamma · {formatLabel(draft.format)} · draft v{draft.draftVersion}
              {draft.publishedVersion > 0 && ` · published v${draft.publishedVersion}`}
            </div>
            <h1 className="truncate text-2xl font-bold tracking-tight" dir="auto">
              {meta.title || 'Untitled quiz'}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <QuizStatusChip status={status} />
              {source === 'house' && <span>Published as «لمّة», Lamma’s own account.</span>}
              {source && source !== 'house' && (
                <span>
                  By <UserLink user={author} />: they stay its author after your edits.
                </span>
              )}
              {!readOnly && <SaveBadge state={save.state} error={save.error} />}
            </div>
          </div>
          {!readOnly && (
            <Button onClick={() => setPublishing(true)} disabled={blocking > 0 || save.state === 'saving'} title={blocking ? 'Fix the problems first' : undefined}>
              <Send className="h-4 w-4" /> Publish…
            </Button>
          )}
        </div>

        {readOnly && (
          <Card className="border-amber-500/40 bg-amber-500/5 p-4 text-sm">
            This quiz comes from <span className="font-mono">content/catalog/{draft.catalogSlug ?? '…'}/quiz.json</span> in
            lamma-backend; edit the file — changes here would be overwritten on the next deploy.
          </Card>
        )}

        {!readOnly && (
          <ProblemsPanel
            gaps={save.gaps}
            problems={save.problems}
            partyProblems={save.partyProblems}
            party={meta.tags.includes('party')}
          />
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="questions">Questions ({doc.items.length})</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="media">Media ({doc.media?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="questions" className="pt-2 space-y-3">
            {canTransfer && (
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => setTransfer('in')}>
                  <ListPlus className="h-3.5 w-3.5" /> Add from the catalogue…
                </Button>
                <Button size="sm" variant="outline" disabled={!doc.items.length} onClick={() => setTransfer('out')}>
                  <ArrowRightLeft className="h-3.5 w-3.5" /> Send to another pack…
                </Button>
              </div>
            )}
            <QuestionsTab />
          </TabsContent>
          <TabsContent value="details" className="pt-2">
            <DetailsPanel meta={meta} onChange={readOnly ? () => undefined : setMeta} format={draft.format} />
          </TabsContent>
          <TabsContent value="settings" className="pt-2">
            <SettingsPanel />
          </TabsContent>
          <TabsContent value="media" className="pt-2">
            <MediaLibrary />
          </TabsContent>
          <TabsContent value="json" className="pt-2">
            <Suspense fallback={<Spinner />}>
              <JsonEditor />
            </Suspense>
          </TabsContent>
          <TabsContent value="preview" className="pt-2">
            <Card className="p-4">
              <QuizDocView doc={doc} lang={meta.lang} />
            </Card>
          </TabsContent>
        </Tabs>

        {transfer === 'in' && (
          <QuestionPickerDialog
            toQuizId={draft.id}
            toTitle={meta.title || 'this pack'}
            before={saveFirst}
            onClose={() => setTransfer(null)}
            onDone={(result) => transferred(result, true)}
          />
        )}
        {transfer === 'out' && (
          <TransferDialog
            choose
            questions={doc.items.map((item) => ({
              quizId: draft.id,
              itemId: item.id,
              text: questionLabel(item),
            }))}
            before={saveFirst}
            onClose={() => setTransfer(null)}
            onDone={(result) => transferred(result, result.mode === 'move')}
          />
        )}

        {publishing && (
          <PublishDialog
            open
            initial={initialPublishStatus(status)}
            onClose={() => setPublishing(false)}
            onPublish={publish}
          />
        )}
      </div>
    </EditorContext.Provider>
  );
}

/** Loads a draft and edits it: questions, details, settings, media, JSON, preview. */
export function PackEditor({ quizId }: { quizId: string }) {
  const draft = useAsyncData((s) => lammaQuizService.draft(quizId, s), [quizId]);
  if (draft.isLoading && !draft.data) return <Spinner />;
  if (!draft.data) {
    return (
      <div className="space-y-3">
        <Link to="/admin/lamma/quizzes" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Quizzes
        </Link>
        <p className="text-sm text-muted-foreground">This quiz could not be loaded.</p>
      </div>
    );
  }
  return <Editor key={draft.data.id} draft={draft.data} />;
}
