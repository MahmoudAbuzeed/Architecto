import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useScreening } from './screening-context';
import {
  screeningService, type BlueprintStep, type StepType, type PipelineConfig,
} from '@/services/screening.service';
import { JobDescriptionEditor } from '@/components/screening/JobDescriptionEditor';
import { StepPreview } from '@/components/screening/StepPreview';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import {
  Loader2, ChevronLeft, Wand2, Trash2, Plus, Save, RefreshCw,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const STEP_TYPES: StepType[] = ['QUIZ', 'CHAT', 'CODING', 'DOCUMENT_REVIEW', 'CUSTOM'];

export default function BlueprintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ctx = useScreening();
  const bp = ctx.blueprints.find((b) => b.id === id) ?? null;

  const [steps, setSteps] = useState<BlueprintStep[]>([]);
  const [stepsLoading, setStepsLoading] = useState(false);
  const [refiningStepId, setRefiningStepId] = useState<string | null>(null);
  const [stepDraft, setStepDraft] = useState({
    name: '', type: 'CUSTOM' as StepType, durationMinutes: 10, companyRequirements: '',
  });

  const [config, setConfig] = useState<Partial<PipelineConfig>>({
    cvScoreThreshold: 60, interviewScoreThreshold: 70,
    autoInvite: false, autoScore: false, autoRejectBelowCv: false,
    autoRejectBelowQuiz: false, autoRejectBelowInterview: false, autoNotifyOnPass: false,
  });
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);

  useEffect(() => {
    if (!ctx.teamId || !id) return;
    let cancelled = false;
    (async () => {
      setStepsLoading(true);
      setConfigLoading(true);
      try {
        const [stepList, cfg] = await Promise.all([
          screeningService.listSteps(ctx.teamId!, id),
          screeningService.getConfig(ctx.teamId!, id).catch(() => null),
        ]);
        if (cancelled) return;
        setSteps(stepList);
        if (cfg) setConfig(cfg);
      } finally {
        if (!cancelled) {
          setStepsLoading(false);
          setConfigLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [ctx.teamId, id]);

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

  async function handleGenerateJD() {
    if (!ctx.teamId || !id) return;
    const updated = await screeningService.generateJobDescription(ctx.teamId, id);
    ctx.setBlueprints((prev) => prev.map((b) => (b.id === id ? { ...b, jobDescription: updated.jobDescription } : b)));
  }

  async function handleSaveJD(markdown: string) {
    if (!ctx.teamId || !id) return;
    const updated = await screeningService.updateJobDescription(ctx.teamId, id, markdown);
    ctx.setBlueprints((prev) => prev.map((b) => (b.id === id ? { ...b, jobDescription: updated.jobDescription } : b)));
  }

  async function handleCreateStep() {
    if (!ctx.teamId || !id || !stepDraft.name) return;
    const created = await screeningService.createStep(ctx.teamId, id, {
      name: stepDraft.name, type: stepDraft.type, order: steps.length,
      durationMinutes: stepDraft.durationMinutes,
      companyRequirements: stepDraft.companyRequirements || undefined,
    });
    setSteps((prev) => [...prev, created]);
    setStepDraft({ name: '', type: 'CUSTOM', durationMinutes: 10, companyRequirements: '' });
  }

  async function handleUpdateStepRequirements(stepId: string, companyRequirements: string) {
    if (!ctx.teamId || !id) return;
    const updated = await screeningService.updateStep(ctx.teamId, id, stepId, { companyRequirements });
    setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
  }

  async function handleRefineStep(stepId: string) {
    if (!ctx.teamId || !id) return;
    setRefiningStepId(stepId);
    try {
      const updated = await screeningService.refineStep(ctx.teamId, id, stepId);
      setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Refine failed';
      alert(msg);
    } finally {
      setRefiningStepId(null);
    }
  }

  async function handleDeleteStep(stepId: string) {
    if (!ctx.teamId || !id) return;
    if (!window.confirm('Delete this step?')) return;
    await screeningService.deleteStep(ctx.teamId, id, stepId);
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }

  async function handleSaveStepContent(stepId: string, patch: { generatedContent: unknown }) {
    if (!ctx.teamId || !id) return;
    const updated = await screeningService.updateStepContent(ctx.teamId, id, stepId, patch);
    setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
  }

  async function handleSaveConfig() {
    if (!ctx.teamId || !id) return;
    setConfigSaving(true);
    try {
      await screeningService.updateConfig(ctx.teamId, id, config);
    } finally {
      setConfigSaving(false);
    }
  }

  return (
    <article className="space-y-10">
      <Link
        to="/enterprise/screening/blueprints"
        className="atelier-link inline-flex items-center gap-1 text-[12px]"
        style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-sans)' }}
      >
        <ChevronLeft className="h-3 w-3" /> Back to blueprints
      </Link>

      {/* Header */}
      <header className="atelier-rise">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Blueprint</p>
        <h1 className="text-2xl font-bold tracking-tight mt-1">{bp.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {bp.role} · {bp.industry} · {bp.level}
        </p>
      </header>

      <HairlineRule />

      {/* Job Description */}
      <section className="atelier-rise" style={{ animationDelay: '60ms' }}>
        <h2 className="text-lg font-semibold mb-4">
          Job description
        </h2>
        <JobDescriptionEditor
          jobDescription={bp.jobDescription}
          onGenerate={handleGenerateJD}
          onSave={handleSaveJD}
        />
      </section>

      <HairlineRule />

      {/* Steps */}
      <section className="atelier-rise" style={{ animationDelay: '120ms' }}>
        <h2 className="text-lg font-semibold mb-4">
          Screening steps
        </h2>
        {stepsLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />
        ) : (
          <ol className="space-y-6">
            {steps.map((step, i) => (
              <li key={step.id} className="relative pl-6">
                <span
                  className="absolute left-0 top-1 atelier-numeric text-sm"
                  style={{ color: 'var(--atelier-ochre)', fontWeight: 600 }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="space-y-3 pb-6" style={{ borderBottom: '1px solid var(--atelier-rule)' }}>
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="atelier-display text-lg" style={{ fontWeight: 500 }}>
                        {step.name}
                      </h3>
                      <span
                        className="px-2 py-0.5 rounded-sm text-[10px] uppercase tracking-wider"
                        style={{
                          background: 'var(--atelier-parchment-3)',
                          color: 'var(--atelier-ink-soft)',
                          fontFamily: 'var(--font-sans)',
                          letterSpacing: '0.12em',
                        }}
                      >
                        {step.type.toLowerCase().replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] atelier-numeric" style={{ color: 'var(--atelier-ink-soft)' }}>
                        {step.durationMinutes}m
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleRefineStep(step.id)}
                        disabled={refiningStepId === step.id}
                        className="atelier-btn-ghost px-2 py-1 rounded-sm text-[11px] inline-flex items-center gap-1.5"
                      >
                        {refiningStepId === step.id ? <Loader2 className="h-3 w-3 animate-spin" /> : step.aiRefinedRequirements ? <RefreshCw className="h-3 w-3" /> : <Wand2 className="h-3 w-3" />}
                        {step.aiRefinedRequirements ? 'Regenerate' : 'Generate with AI'}
                      </button>
                      <button
                        onClick={() => handleDeleteStep(step.id)}
                        className="atelier-btn-ghost px-2 py-1 rounded-sm text-[11px] inline-flex items-center gap-1"
                        style={{ color: 'var(--atelier-rust)' }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label className="atelier-smallcaps text-[10px]">Your requirements</Label>
                    <Textarea
                      value={step.companyRequirements ?? ''}
                      onChange={(e) => setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, companyRequirements: e.target.value } : s)))}
                      onBlur={(e) => handleUpdateStepRequirements(step.id, e.target.value)}
                      rows={3}
                      placeholder="e.g., Test their depth on distributed systems and Postgres internals."
                      className="mt-1.5"
                    />
                  </div>

                  {step.aiRefinedRequirements && (
                    <div>
                      <Label className="atelier-smallcaps text-[10px]">AI-refined description</Label>
                      <p
                        className="text-[13px] italic mt-1.5 px-3 py-2 rounded-sm"
                        style={{
                          fontFamily: 'var(--font-display)',
                          color: 'var(--atelier-ink-soft)',
                          background: 'var(--atelier-parchment-3)',
                          borderLeft: '2px solid var(--atelier-ochre)',
                        }}
                      >
                        {step.aiRefinedRequirements}
                      </p>
                    </div>
                  )}

                  <StepPreview
                    step={step}
                    onSave={(content) => handleSaveStepContent(step.id, { generatedContent: content })}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}

        {/* New step form */}
        <div className="mt-6 p-4 rounded-sm" style={{ background: 'var(--atelier-parchment-2)', border: '1px solid var(--atelier-rule)' }}>
          <p className="atelier-smallcaps text-[10.5px] mb-3" style={{ color: 'var(--atelier-ink-soft)' }}>
            Add a step
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Label className="atelier-smallcaps text-[10px]">Name</Label>
              <Input
                value={stepDraft.name}
                onChange={(e) => setStepDraft({ ...stepDraft, name: e.target.value })}
                placeholder="System Design Discussion"
              />
            </div>
            <div>
              <Label className="atelier-smallcaps text-[10px]">Duration (min)</Label>
              <Input
                type="number"
                value={stepDraft.durationMinutes}
                onChange={(e) => setStepDraft({ ...stepDraft, durationMinutes: Number(e.target.value) })}
                min={1}
                max={120}
              />
            </div>
            <div className="sm:col-span-1">
              <Label className="atelier-smallcaps text-[10px]">Type</Label>
              <select
                value={stepDraft.type}
                onChange={(e) => setStepDraft({ ...stepDraft, type: e.target.value as StepType })}
                className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
                style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
              >
                {STEP_TYPES.map((t) => <option key={t} value={t}>{t.toLowerCase().replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="sm:col-span-3">
              <Label className="atelier-smallcaps text-[10px]">Requirements</Label>
              <Textarea
                value={stepDraft.companyRequirements}
                onChange={(e) => setStepDraft({ ...stepDraft, companyRequirements: e.target.value })}
                rows={2}
                placeholder="What you want this step to assess (optional — AI can refine)"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                onClick={handleCreateStep}
                disabled={!stepDraft.name}
                className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add step
              </button>
            </div>
          </div>
        </div>
      </section>

      <HairlineRule />

      {/* Automation */}
      <section className="atelier-rise" style={{ animationDelay: '180ms' }}>
        <h2 className="text-lg font-semibold mb-4">
          Pipeline automation
        </h2>
        {configLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />
        ) : (
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
            {[
              { key: 'cvScoreThreshold' as const, label: 'CV score threshold' },
              { key: 'interviewScoreThreshold' as const, label: 'Interview score threshold' },
            ].map(({ key, label }) => (
              <div key={key}>
                <div className="flex items-baseline justify-between mb-1">
                  <Label className="atelier-smallcaps text-[10px]">{label}</Label>
                  <span className="atelier-numeric text-sm" style={{ color: 'var(--atelier-ochre)' }}>
                    {(config[key] as number) ?? 60}
                  </span>
                </div>
                <input
                  type="range" min={0} max={100}
                  value={(config[key] as number) ?? 60}
                  onChange={(e) => setConfig((p) => ({ ...p, [key]: Number(e.target.value) }))}
                  className="w-full cursor-pointer"
                  style={{ accentColor: 'var(--atelier-ochre)' }}
                />
              </div>
            ))}
            <div className="sm:col-span-2 grid sm:grid-cols-2 gap-3 pt-2">
              {[
                { key: 'autoInvite' as const, label: 'Auto-invite if CV passes' },
                { key: 'autoScore' as const, label: 'Auto-score interviews' },
                { key: 'autoRejectBelowCv' as const, label: 'Auto-reject low CVs (sends email)' },
                { key: 'autoRejectBelowQuiz' as const, label: 'Auto-reject failed quizzes' },
                { key: 'autoRejectBelowInterview' as const, label: 'Auto-reject low scores (sends email)' },
                { key: 'autoNotifyOnPass' as const, label: 'Auto-send acceptance on pass' },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-3 cursor-pointer px-3 py-2 rounded-sm transition-colors"
                  style={{ border: '1px solid var(--atelier-rule)', background: 'var(--atelier-parchment-2)' }}
                >
                  <input
                    type="checkbox"
                    checked={!!config[key]}
                    onChange={(e) => setConfig((p) => ({ ...p, [key]: e.target.checked }))}
                    style={{ accentColor: 'var(--atelier-ochre)' }}
                  />
                  <span className="text-[12.5px]" style={{ color: 'var(--atelier-ink)', fontFamily: 'var(--font-sans)' }}>
                    {label}
                  </span>
                </label>
              ))}
            </div>
            <p
              className="sm:col-span-2 text-[11px] italic pt-1"
              style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}
            >
              Manual by default — emails are only sent when you explicitly click. Toggle the auto flags above to opt in.
            </p>
            <div className="sm:col-span-2">
              <button
                onClick={handleSaveConfig}
                disabled={configSaving}
                className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5"
              >
                {configSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save automation
              </button>
            </div>
          </div>
        )}
      </section>
    </article>
  );
}
