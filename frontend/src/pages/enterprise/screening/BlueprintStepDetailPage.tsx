import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useScreening } from './screening-context';
import {
  screeningService, type BlueprintStep, type StepType,
} from '@/services/screening.service';
import { StepPreview } from '@/components/screening/StepPreview';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import { Loader2, ChevronLeft, Wand2, Trash2, RefreshCw, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StringFieldWizard } from '@/components/screening/wizard/StringListWizard';
import { useConfirm } from '@/components/ui/confirm-dialog';

const STEP_TYPES: StepType[] = ['QUIZ', 'CHAT', 'CODING', 'REFACTORING', 'SYSTEM_DESIGN', 'DOCUMENT_REVIEW', 'CUSTOM'];

export default function BlueprintStepDetailPage() {
  const { id, stepId } = useParams<{ id: string; stepId: string }>();
  const ctx = useScreening();
  const navigate = useNavigate();
  const bp = ctx.blueprints.find((b) => b.id === id) ?? null;

  const [step, setStep] = useState<BlueprintStep | null>(null);
  const [loading, setLoading] = useState(true);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [metaStatus, setMetaStatus] = useState<{ kind: 'saved' | 'error'; message: string } | null>(null);

  // Local editable copies of mutable header fields
  const [name, setName] = useState('');
  const [type, setType] = useState<StepType>('CUSTOM');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [companyRequirements, setCompanyRequirements] = useState('');
  const { confirm, dialog: confirmDialog } = useConfirm();

  useEffect(() => {
    if (!ctx.teamId || !id || !stepId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await screeningService.listSteps(ctx.teamId!, id);
        if (cancelled) return;
        const found = list.find((s) => s.id === stepId) ?? null;
        setStep(found);
        if (found) {
          setName(found.name);
          setType(found.type);
          setDurationMinutes(found.durationMinutes);
          setCompanyRequirements(found.companyRequirements ?? '');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [ctx.teamId, id, stepId]);

  async function handleSaveMeta() {
    if (!ctx.teamId || !id || !stepId) return;
    setSavingMeta(true);
    setMetaStatus(null);
    try {
      const updated = await screeningService.updateStep(ctx.teamId, id, stepId, {
        name, type, durationMinutes, companyRequirements,
      });
      setStep(updated);
      setMetaStatus({ kind: 'saved', message: 'Saved' });
      window.setTimeout(() => {
        setMetaStatus((s) => (s?.kind === 'saved' ? null : s));
      }, 2000);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error)?.message || 'Save failed';
      setMetaStatus({ kind: 'error', message: Array.isArray(msg) ? msg.join(', ') : String(msg) });
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleRefine() {
    if (!ctx.teamId || !id || !stepId) return;
    setRefining(true);
    setRefineError(null);
    try {
      const updated = await screeningService.refineStep(ctx.teamId, id, stepId);
      setStep(updated);
    } catch (err) {
      const raw = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
        || (err as Error)?.message || 'Refine failed';
      setRefineError(Array.isArray(raw) ? raw.join(', ') : String(raw));
    } finally {
      setRefining(false);
    }
  }

  async function handleDelete() {
    if (!ctx.teamId || !id || !stepId) return;
    const ok = await confirm({
      title: 'Delete this step?',
      description: 'The step and any generated content will be permanently removed from this blueprint.',
      confirmLabel: 'Delete step',
      variant: 'destructive',
    });
    if (!ok) return;
    await screeningService.deleteStep(ctx.teamId, id, stepId);
    navigate(`/enterprise/screening/blueprints/${id}`);
  }

  async function handleSaveContent(patch: { generatedContent: unknown }) {
    if (!ctx.teamId || !id || !stepId) return;
    const updated = await screeningService.updateStepContent(ctx.teamId, id, stepId, patch);
    setStep(updated);
  }

  async function handleAiEdit(instruction: string) {
    if (!ctx.teamId || !id || !stepId) {
      throw new Error('Missing context');
    }
    return screeningService.aiEditStep(ctx.teamId, id, stepId, instruction);
  }

  function handleWizardStream(
    messages: { role: 'user' | 'assistant'; content: string }[],
    callbacks: {
      onChunk: (text: string) => void;
      onDone: (data: { suggestedInstruction: string | null }) => void;
      onError: (error: string) => void;
    },
  ) {
    if (!ctx.teamId || !id || !stepId) {
      callbacks.onError('Missing context');
      return new AbortController();
    }
    return screeningService.streamWizardChat(
      ctx.teamId,
      id,
      stepId,
      messages,
      callbacks.onChunk,
      callbacks.onDone,
      callbacks.onError,
    );
  }

  if (!bp) {
    return (
      <div className="text-center py-16">
        <p className="atelier-display italic text-xl" style={{ color: 'var(--atelier-ink-soft)' }}>
          Blueprint not found.
        </p>
        <Link to="/enterprise/screening/blueprints" className="atelier-link text-sm mt-3 inline-block" style={{ color: 'var(--atelier-ochre)' }}>
          Back to blueprints
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />
      </div>
    );
  }

  if (!step) {
    return (
      <div className="text-center py-16">
        <p className="atelier-display italic text-xl" style={{ color: 'var(--atelier-ink-soft)' }}>
          Step not found.
        </p>
        <Link to={`/enterprise/screening/blueprints/${id}`} className="atelier-link text-sm mt-3 inline-block" style={{ color: 'var(--atelier-ochre)' }}>
          Back to blueprint
        </Link>
      </div>
    );
  }

  const dirty = name !== step.name
    || type !== step.type
    || durationMinutes !== step.durationMinutes
    || companyRequirements !== (step.companyRequirements ?? '');

  return (
    <>
    <article className="space-y-10">
      <Link
        to={`/enterprise/screening/blueprints/${id}`}
        className="atelier-link inline-flex items-center gap-1 text-[12px]"
        style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-sans)' }}
      >
        <ChevronLeft className="h-3 w-3" /> Back to {bp.title}
      </Link>

      {/* Header */}
      <header className="atelier-rise">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Step · {bp.title}
        </p>
        <h1 className="text-2xl font-bold tracking-tight mt-1">{step.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {step.type.toLowerCase().replace(/_/g, ' ')} · {step.durationMinutes}m
        </p>
      </header>

      <HairlineRule />

      {/* Meta editor */}
      <section className="atelier-rise" style={{ animationDelay: '60ms' }}>
        <h2 className="text-lg font-semibold mb-4">Step details</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Label className="atelier-smallcaps text-[10px]">Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label className="atelier-smallcaps text-[10px]">Duration (min)</Label>
            <Input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              min={1}
              max={120}
            />
          </div>
          <div>
            <Label className="atelier-smallcaps text-[10px]">Type</Label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as StepType)}
              className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
            >
              {STEP_TYPES.map((t) => <option key={t} value={t}>{t.toLowerCase().replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="sm:col-span-3">
            <div className="flex items-baseline justify-between">
              <Label className="atelier-smallcaps text-[10px]">Your requirements</Label>
              {ctx.teamId && id && stepId && (
                <StringFieldWizard
                  teamId={ctx.teamId}
                  targetType="STEP_COMPANY_REQUIREMENTS"
                  targetId={`${id}:${stepId}`}
                  value={companyRequirements}
                  onChange={(next) => { setCompanyRequirements(next); }}
                  title="Refine the step requirements brief"
                  compact
                />
              )}
            </div>
            <Textarea
              value={companyRequirements}
              onChange={(e) => setCompanyRequirements(e.target.value)}
              rows={4}
              placeholder="e.g., Test their depth on distributed systems and Postgres internals."
              className="mt-1.5"
            />
          </div>
          <div className="sm:col-span-3 flex items-center gap-3">
            <button
              onClick={handleSaveMeta}
              disabled={!dirty || savingMeta || !name}
              className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {savingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save details
            </button>
            <button
              onClick={handleDelete}
              className="atelier-btn-ghost px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5"
              style={{ color: 'var(--atelier-rust)' }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete step
            </button>
            {metaStatus && (
              <span
                role="status"
                aria-live="polite"
                className="text-[12px]"
                style={{
                  color: metaStatus.kind === 'saved' ? 'var(--atelier-ochre)' : 'var(--atelier-rust)',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {metaStatus.message}
              </span>
            )}
          </div>
        </div>
      </section>

      <HairlineRule />

      {/* AI refine */}
      <section className="atelier-rise" style={{ animationDelay: '120ms' }}>
        <div className="flex items-baseline justify-between gap-3 flex-wrap mb-4">
          <h2 className="text-lg font-semibold">AI-refined description</h2>
          <button
            onClick={handleRefine}
            disabled={refining}
            className="atelier-btn-ghost px-2 py-1 rounded-sm text-[11px] inline-flex items-center gap-1.5"
          >
            {refining ? <Loader2 className="h-3 w-3 animate-spin" /> : step.aiRefinedRequirements ? <RefreshCw className="h-3 w-3" /> : <Wand2 className="h-3 w-3" />}
            {step.aiRefinedRequirements ? 'Regenerate' : 'Generate with AI'}
          </button>
        </div>
        {step.aiRefinedRequirements ? (
          <p
            className="text-[13px] italic px-3 py-2 rounded-sm"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--atelier-ink-soft)',
              background: 'var(--atelier-parchment-3)',
              borderLeft: '2px solid var(--atelier-ochre)',
            }}
          >
            {step.aiRefinedRequirements}
          </p>
        ) : (
          <p className="text-[12px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
            No AI-refined description yet. Click <strong>Generate with AI</strong> to draft one from your requirements.
          </p>
        )}
        {refineError && (
          <div
            role="alert"
            className="mt-3 px-3 py-2.5 rounded-sm text-[12.5px] flex items-start gap-2"
            style={{
              background: 'color-mix(in srgb, var(--atelier-rust) 8%, transparent)',
              borderLeft: '2px solid var(--atelier-rust)',
              color: 'var(--atelier-ink)',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <span style={{ color: 'var(--atelier-rust)' }} className="font-medium">Refine failed.</span>
            <span style={{ color: 'var(--atelier-ink-soft)' }} className="flex-1">{refineError}</span>
            <button
              type="button"
              onClick={() => setRefineError(null)}
              className="atelier-link text-[11px]"
              style={{ color: 'var(--atelier-ink-soft)' }}
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      <HairlineRule />

      {/* Stage content */}
      <section className="atelier-rise" style={{ animationDelay: '180ms' }}>
        <h2 className="text-lg font-semibold mb-4">Stage content</h2>
        <StepPreview
          step={step}
          onSave={handleSaveContent}
          onAiEdit={handleAiEdit}
          onWizardStream={handleWizardStream}
          teamId={ctx.teamId}
          blueprintId={id}
        />
      </section>
    </article>
    {confirmDialog}
    </>
  );
}
