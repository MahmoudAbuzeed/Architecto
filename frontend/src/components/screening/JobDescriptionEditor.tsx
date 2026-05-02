import { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Save, Eye, Pencil } from 'lucide-react';
import { useAiWizard } from '@/components/screening/wizard/useAiWizard';
import { AiWizardSheet } from '@/components/screening/wizard/AiWizardSheet';
import { WizardLauncher } from '@/components/screening/wizard/WizardLauncher';
import { DraftFieldRing } from '@/components/screening/wizard/DraftPill';

interface Props {
  jobDescription: string | null | undefined;
  onGenerate: () => Promise<void>;
  onSave: (markdown: string) => Promise<void>;
  busy?: boolean;
  /** Active team id — required for the live AI wizard. */
  teamId?: string | null;
  /** Blueprint id — the wizard scopes the JD under it. */
  blueprintId?: string;
}

interface JdDraft {
  markdown: string;
}

/**
 * Markdown job description editor.
 * - "Generate with AI" button calls onGenerate (uses blueprint + standards).
 * - Toggle between edit (textarea) and preview (rendered markdown).
 * - Live wizard: chat with the servant; it streams markdown edits into the form.
 * - Saves on demand via onSave.
 */
export function JobDescriptionEditor({ jobDescription, onGenerate, onSave, busy, teamId, blueprintId }: Props) {
  const [draft, setDraft] = useState(jobDescription ?? '');
  const [mode, setMode] = useState<'preview' | 'edit'>(jobDescription ? 'preview' : 'edit');
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setDraft(jobDescription ?? '');
    setMode(jobDescription ? 'preview' : 'edit');
  }, [jobDescription]);

  const dirty = draft !== (jobDescription ?? '');

  const wizardEnabled = Boolean(teamId && blueprintId);
  const wizardCurrent = useMemo<JdDraft>(() => ({ markdown: draft }), [draft]);
  const wizard = useAiWizard<JdDraft>({
    teamId,
    targetType: 'BLUEPRINT_JOB_DESCRIPTION',
    targetId: blueprintId ?? '',
    currentValue: wizardCurrent,
    onDraftChange: (next) => {
      setDraft(next.markdown ?? '');
      setMode('edit');
    },
  });

  async function handleGenerate() {
    setGenerating(true);
    try { await onGenerate(); } finally { setGenerating(false); }
  }

  async function handleSave() {
    setSaving(true);
    try { await onSave(draft); setMode('preview'); } finally { setSaving(false); }
  }

  return (
    <div className="rounded-md border bg-background">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <div className="text-xs font-semibold">Job description</div>
        <div className="flex gap-1">
          {wizardEnabled && (
            <WizardLauncher
              onClick={() => wizard.setOpen(true)}
              label="Wizard"
              title="Chat with the servant — it edits the job description for you in real time"
              active={wizard.open || wizard.draftDirty}
            />
          )}
          <Button size="sm" variant="outline" className="h-7 text-xs" disabled={generating || busy} onClick={handleGenerate}>
            {generating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Sparkles className="h-3 w-3 mr-1" />}
            {jobDescription ? 'Regenerate' : 'Generate with AI'}
          </Button>
          {jobDescription && (
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setMode((m) => (m === 'preview' ? 'edit' : 'preview'))}>
              {mode === 'preview' ? <><Pencil className="h-3 w-3 mr-1" /> Edit</> : <><Eye className="h-3 w-3 mr-1" /> Preview</>}
            </Button>
          )}
        </div>
      </div>

      <div className="p-3">
        {wizardEnabled && <AiWizardSheet wizard={wizard} title="Refine the job description" />}
        {!jobDescription && !generating && (
          <p className="text-xs text-muted-foreground italic">No job description yet. Generate one from the blueprint and company standards, or chat with the wizard to draft one from scratch.</p>
        )}

        {mode === 'edit' ? (
          <div className="space-y-2">
            <DraftFieldRing
              active={wizard.draftDirty}
              streamingPatch={wizard.streamingPatch}
            >
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={14}
                placeholder={'## About the role\n\nWhat the person will do...\n\n## Responsibilities\n\n- ...\n\n## What you\'ll bring\n\n- ...'}
                className="font-mono text-[11px]"
              />
            </DraftFieldRing>
            <div className="flex justify-end gap-2">
              {dirty && <Button size="sm" variant="ghost" onClick={() => { setDraft(jobDescription ?? ''); setMode(jobDescription ? 'preview' : 'edit'); }}>Discard</Button>}
              <Button size="sm" disabled={!dirty || saving} onClick={handleSave}>
                {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />} Save
              </Button>
            </div>
          </div>
        ) : (
          <DraftFieldRing active={wizard.draftDirty} streamingPatch={wizard.streamingPatch}>
            <div className="prose prose-sm dark:prose-invert max-w-none text-xs">
              <ReactMarkdown>{jobDescription ?? ''}</ReactMarkdown>
            </div>
          </DraftFieldRing>
        )}
      </div>
    </div>
  );
}
