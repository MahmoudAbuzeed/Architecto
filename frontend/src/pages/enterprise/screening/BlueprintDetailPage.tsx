import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useScreening } from './screening-context';
import {
  screeningService, type BlueprintStep, type StepType, type PipelineConfig,
} from '@/services/screening.service';
import { JobDescriptionEditor } from '@/components/screening/JobDescriptionEditor';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import { useConfirm } from '@/components/ui/confirm-dialog';
import {
  Loader2, ChevronLeft, Trash2, Plus, Save, GripVertical, ChevronRight,
  ChevronDown, X, ListChecks, MessagesSquare, Code2, Wrench, Network,
  FileText, Sparkles,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const STEP_TYPES: StepType[] = ['QUIZ', 'CHAT', 'CODING', 'REFACTORING', 'SYSTEM_DESIGN', 'DOCUMENT_REVIEW', 'CUSTOM'];

type StepDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
const DIFFICULTIES: StepDifficulty[] = ['EASY', 'MEDIUM', 'HARD'];

const STEP_TYPE_META: Record<StepType, {
  icon: typeof ListChecks; label: string; description: string; placeholder: string;
}> = {
  QUIZ: { icon: ListChecks, label: 'Quiz', description: 'Multiple choice & short answer', placeholder: 'Engineering fundamentals quiz' },
  CHAT: { icon: MessagesSquare, label: 'Chat', description: 'Live AI conversation', placeholder: 'Behavioral interview' },
  CODING: { icon: Code2, label: 'Coding', description: 'Algorithmic challenge with tests', placeholder: 'Two-pointer coding challenge' },
  REFACTORING: { icon: Wrench, label: 'Refactoring', description: 'Improve existing code', placeholder: 'Legacy module refactor' },
  SYSTEM_DESIGN: { icon: Network, label: 'System design', description: 'Whiteboard architecture', placeholder: 'Design a URL shortener' },
  DOCUMENT_REVIEW: { icon: FileText, label: 'Doc review', description: 'Critique a written artifact', placeholder: 'RFC critique' },
  CUSTOM: { icon: Sparkles, label: 'Custom', description: 'Free-form prompt', placeholder: 'Custom step' },
};

const DURATION_PRESETS = [15, 30, 45, 60];

export default function BlueprintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ctx = useScreening();
  const bp = ctx.blueprints.find((b) => b.id === id) ?? null;

  const [steps, setSteps] = useState<BlueprintStep[]>([]);
  const [stepsLoading, setStepsLoading] = useState(false);
  const [reorderError, setReorderError] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [stepDraft, setStepDraft] = useState({
    name: '', type: 'CUSTOM' as StepType, durationMinutes: 30, companyRequirements: '',
    difficulty: 'MEDIUM' as StepDifficulty,
  });
  const [jdCollapsed, setJdCollapsed] = useState<boolean>(!!bp?.jobDescription);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const [config, setConfig] = useState<Partial<PipelineConfig>>({
    cvScoreThreshold: 60, interviewScoreThreshold: 70,
    autoInvite: false, autoScore: false, autoRejectBelowCv: false,
    autoRejectBelowQuiz: false, autoRejectBelowInterview: false, autoNotifyOnPass: false,
  });
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);
  const [configStatus, setConfigStatus] = useState<{ kind: 'saved' | 'error'; message: string } | null>(null);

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

  function resetComposer() {
    setComposerOpen(false);
    setStepDraft({
      name: '', type: 'CUSTOM', durationMinutes: 30, companyRequirements: '',
      difficulty: 'MEDIUM',
    });
  }

  async function handleCreateStep() {
    if (!ctx.teamId || !id || !stepDraft.name) return;
    const created = await screeningService.createStep(ctx.teamId, id, {
      name: stepDraft.name, type: stepDraft.type, order: steps.length,
      durationMinutes: stepDraft.durationMinutes,
      companyRequirements: stepDraft.companyRequirements || undefined,
      difficulty: stepDraft.difficulty,
    });
    setSteps((prev) => [...prev, created]);
    resetComposer();
  }

  async function handleDeleteStep(stepId: string) {
    if (!ctx.teamId || !id) return;
    const ok = await confirm({
      title: 'Delete this step?',
      description: 'The step and any generated content will be permanently removed from this blueprint.',
      confirmLabel: 'Delete step',
      variant: 'destructive',
    });
    if (!ok) return;
    await screeningService.deleteStep(ctx.teamId, id, stepId);
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    if (!ctx.teamId || !id) return;
    const oldIndex = steps.findIndex((s) => s.id === active.id);
    const newIndex = steps.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const previous = steps;
    const next = arrayMove(steps, oldIndex, newIndex);
    setSteps(next);
    setReorderError(null);
    try {
      const orderedIds = next.map((s) => s.id);
      const saved = await screeningService.reorderSteps(ctx.teamId, id, orderedIds);
      setSteps(saved);
    } catch (err) {
      setSteps(previous);
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error)?.message || 'Reorder failed';
      setReorderError(Array.isArray(msg) ? msg.join(', ') : String(msg));
    }
  }

  async function handleSaveConfig() {
    if (!ctx.teamId || !id) return;
    setConfigSaving(true);
    setConfigStatus(null);
    try {
      const payload: Partial<PipelineConfig> = {
        cvScoreThreshold: config.cvScoreThreshold,
        quizScoreThreshold: config.quizScoreThreshold,
        interviewScoreThreshold: config.interviewScoreThreshold,
        autoInvite: config.autoInvite,
        autoScore: config.autoScore,
        autoRejectBelowCv: config.autoRejectBelowCv,
        autoRejectBelowQuiz: config.autoRejectBelowQuiz,
        autoRejectBelowInterview: config.autoRejectBelowInterview,
        autoNotifyOnPass: config.autoNotifyOnPass,
        reminderEnabled: config.reminderEnabled,
      };
      const saved = await screeningService.updateConfig(ctx.teamId, id, payload);
      setConfig(saved);
      setConfigStatus({ kind: 'saved', message: 'Automation saved' });
      window.setTimeout(() => {
        setConfigStatus((s) => (s?.kind === 'saved' ? null : s));
      }, 2500);
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error)?.message
        || 'Save failed';
      setConfigStatus({ kind: 'error', message: Array.isArray(message) ? message.join(', ') : String(message) });
    } finally {
      setConfigSaving(false);
    }
  }

  return (
    <>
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
          {bp.track?.label && (
            <>
              {' '}
              <span
                className="inline-block ml-1 px-1.5 py-0.5 rounded-sm text-[10px] uppercase tracking-wider"
                style={{ background: 'var(--atelier-ochre-soft)', color: 'var(--atelier-ochre)' }}
              >
                {bp.track.label}
              </span>
            </>
          )}
        </p>
      </header>

      <HairlineRule />

      {/* Job Description */}
      <section className="atelier-rise" style={{ animationDelay: '60ms' }}>
        <button
          type="button"
          onClick={() => setJdCollapsed((c) => !c)}
          className="w-full flex items-center justify-between gap-3 mb-4 text-left group"
          aria-expanded={!jdCollapsed}
        >
          <h2 className="text-lg font-semibold flex items-center gap-2 shrink-0">
            <ChevronDown
              className="h-4 w-4 transition-transform"
              style={{
                color: 'var(--atelier-ink-soft)',
                transform: jdCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
              }}
            />
            Job description
          </h2>
          {jdCollapsed && (
            <span
              className="text-[12px] truncate italic min-w-0"
              style={{ color: 'var(--atelier-ink-soft)' }}
            >
              {bp.jobDescription
                ? `${bp.jobDescription.replace(/[#*_`>-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 110)}…`
                : 'Not yet written — click to add.'}
            </span>
          )}
        </button>
        {!jdCollapsed && (
          <JobDescriptionEditor
            jobDescription={bp.jobDescription}
            onGenerate={handleGenerateJD}
            onSave={handleSaveJD}
            teamId={ctx.teamId}
            blueprintId={id}
          />
        )}
      </section>

      <HairlineRule />

      {/* Steps */}
      <section className="atelier-rise" style={{ animationDelay: '120ms' }}>
        <h2 className="text-lg font-semibold mb-4">
          Interview steps
        </h2>
        {stepsLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />
        ) : steps.length === 0 ? (
          <p className="text-[12.5px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
            No steps yet. Add the first one below.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <ol className="rounded-sm overflow-hidden" style={{ border: '1px solid var(--atelier-rule)' }}>
                {steps.map((step, i) => (
                  <SortableStepRow
                    key={step.id}
                    step={step}
                    index={i}
                    onOpen={() => navigate(`/enterprise/screening/blueprints/${id}/steps/${step.id}`)}
                    onDelete={() => handleDeleteStep(step.id)}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
        {reorderError && (
          <p className="text-[11.5px] mt-2" style={{ color: 'var(--atelier-rust)' }}>{reorderError}</p>
        )}

        {/* Add step composer */}
        {!composerOpen ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="w-full px-4 py-3 rounded-sm text-[12.5px] inline-flex items-center justify-center gap-2 transition-colors"
              style={{
                background: 'transparent',
                border: '1px dashed var(--atelier-rule-strong)',
                color: 'var(--atelier-ink-soft)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--atelier-parchment-2)';
                e.currentTarget.style.borderColor = 'var(--atelier-ochre)';
                e.currentTarget.style.color = 'var(--atelier-ochre)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = 'var(--atelier-rule-strong)';
                e.currentTarget.style.color = 'var(--atelier-ink-soft)';
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add interview step
            </button>
          </div>
        ) : (
          <div
            className="mt-4 rounded-sm overflow-hidden atelier-rise"
            style={{ background: 'var(--atelier-parchment-2)', border: '1px solid var(--atelier-rule)' }}
          >
            <div
              className="px-4 py-2.5 flex items-center justify-between"
              style={{ borderBottom: '1px solid var(--atelier-rule)' }}
            >
              <p className="atelier-smallcaps text-[10.5px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                New step
              </p>
              <button
                type="button"
                onClick={resetComposer}
                className="atelier-btn-ghost p-1 rounded-sm"
                aria-label="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Type cards */}
              <div>
                <Label className="atelier-smallcaps text-[10px] mb-2 block">Step type</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {STEP_TYPES.map((t) => {
                    const meta = STEP_TYPE_META[t];
                    const Icon = meta.icon;
                    const selected = stepDraft.type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setStepDraft({ ...stepDraft, type: t })}
                        className="text-left p-3 rounded-sm transition-all"
                        style={{
                          background: selected ? 'var(--atelier-ochre-soft)' : 'var(--atelier-parchment)',
                          border: selected
                            ? '1px solid var(--atelier-ochre)'
                            : '1px solid var(--atelier-rule)',
                          color: selected ? 'var(--atelier-ochre)' : 'var(--atelier-ink)',
                        }}
                      >
                        <Icon className="h-4 w-4 mb-1.5" />
                        <div className="text-[12.5px] font-medium">{meta.label}</div>
                        <div
                          className="text-[10.5px] mt-0.5 leading-snug"
                          style={{
                            color: selected ? 'var(--atelier-ochre)' : 'var(--atelier-ink-soft)',
                            opacity: selected ? 0.85 : 1,
                          }}
                        >
                          {meta.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name + Duration */}
              <div className="grid sm:grid-cols-5 gap-3">
                <div className="sm:col-span-3">
                  <Label className="atelier-smallcaps text-[10px]">Name</Label>
                  <Input
                    value={stepDraft.name}
                    onChange={(e) => setStepDraft({ ...stepDraft, name: e.target.value })}
                    placeholder={STEP_TYPE_META[stepDraft.type].placeholder}
                    autoFocus
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="atelier-smallcaps text-[10px]">Duration</Label>
                  <div className="flex items-center gap-1">
                    {DURATION_PRESETS.map((m) => {
                      const active = stepDraft.durationMinutes === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setStepDraft({ ...stepDraft, durationMinutes: m })}
                          className="flex-1 h-10 rounded-sm text-[11.5px] transition-colors atelier-numeric"
                          style={{
                            background: active ? 'var(--atelier-ochre-soft)' : 'var(--atelier-parchment)',
                            border: active
                              ? '1px solid var(--atelier-ochre)'
                              : '1px solid var(--atelier-rule)',
                            color: active ? 'var(--atelier-ochre)' : 'var(--atelier-ink)',
                            fontWeight: active ? 600 : 400,
                          }}
                        >
                          {m}m
                        </button>
                      );
                    })}
                    <Input
                      type="number"
                      value={
                        DURATION_PRESETS.includes(stepDraft.durationMinutes)
                          ? ''
                          : stepDraft.durationMinutes
                      }
                      onChange={(e) =>
                        setStepDraft({ ...stepDraft, durationMinutes: Number(e.target.value) || 0 })
                      }
                      placeholder="Custom"
                      min={1}
                      max={240}
                      className="w-20 h-10 atelier-numeric"
                    />
                  </div>
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <Label className="atelier-smallcaps text-[10px] mb-1.5 block">Difficulty</Label>
                <div className="flex items-center gap-1">
                  {DIFFICULTIES.map((d) => {
                    const active = stepDraft.difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setStepDraft({ ...stepDraft, difficulty: d })}
                        className="flex-1 h-10 rounded-sm text-[11.5px] uppercase tracking-wider transition-colors"
                        style={{
                          background: active ? 'var(--atelier-ochre-soft)' : 'var(--atelier-parchment)',
                          border: active
                            ? '1px solid var(--atelier-ochre)'
                            : '1px solid var(--atelier-rule)',
                          color: active ? 'var(--atelier-ochre)' : 'var(--atelier-ink)',
                          fontWeight: active ? 600 : 400,
                          letterSpacing: '0.12em',
                        }}
                      >
                        {d.toLowerCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Requirements */}
              <div>
                <Label className="atelier-smallcaps text-[10px]">
                  Requirements <span className="lowercase opacity-60 normal-case tracking-normal">(optional)</span>
                </Label>
                <Textarea
                  value={stepDraft.companyRequirements}
                  onChange={(e) =>
                    setStepDraft({ ...stepDraft, companyRequirements: e.target.value })
                  }
                  rows={2}
                  placeholder="What should this step assess? AI can refine the prompt later."
                />
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetComposer}
                  className="atelier-btn-ghost px-3 py-1.5 rounded-sm text-[12px]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateStep}
                  disabled={!stepDraft.name || !stepDraft.durationMinutes}
                  className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" /> Add step
                </button>
              </div>
            </div>
          </div>
        )}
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
            <div className="sm:col-span-2 flex items-center gap-3">
              <button
                onClick={handleSaveConfig}
                disabled={configSaving}
                className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5"
              >
                {configSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save automation
              </button>
              {configStatus && (
                <span
                  role="status"
                  aria-live="polite"
                  className="text-[12px] inline-flex items-center gap-1.5"
                  style={{
                    color: configStatus.kind === 'saved' ? 'var(--atelier-ochre)' : 'var(--atelier-rust)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {configStatus.message}
                </span>
              )}
            </div>
          </div>
        )}
      </section>
    </article>
    {confirmDialog}
    </>
  );
}

function SortableStepRow({
  step, index, onOpen, onDelete,
}: {
  step: BlueprintStep;
  index: number;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id: step.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    background: 'var(--atelier-parchment)',
    borderBottom: '1px solid var(--atelier-rule)',
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="group flex items-center gap-3 px-3 py-2.5 last:border-b-0 hover:bg-[var(--atelier-parchment-2)] cursor-pointer"
      onClick={onOpen}
    >
      <button
        type="button"
        aria-label="Drag to reorder"
        className="shrink-0 cursor-grab active:cursor-grabbing touch-none p-1 -ml-1 text-[var(--atelier-ink-soft)] hover:text-[var(--atelier-ink)]"
        onClick={(e) => e.stopPropagation()}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span
        className="atelier-numeric text-sm shrink-0 w-6"
        style={{ color: 'var(--atelier-ochre)', fontWeight: 600 }}
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
        <span className="atelier-display text-[15px] truncate" style={{ fontWeight: 500 }}>
          {step.name}
        </span>
        <span
          className="px-2 py-0.5 rounded-sm text-[10px] uppercase tracking-wider shrink-0"
          style={{
            background: 'var(--atelier-parchment-3)',
            color: 'var(--atelier-ink-soft)',
            fontFamily: 'var(--font-sans)',
            letterSpacing: '0.12em',
          }}
        >
          {step.type.toLowerCase().replace(/_/g, ' ')}
        </span>
        <span className="text-[11px] atelier-numeric shrink-0" style={{ color: 'var(--atelier-ink-soft)' }}>
          {step.durationMinutes}m
        </span>
        {step.aiRefinedRequirements && (
          <span
            className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm shrink-0"
            style={{
              background: 'var(--atelier-ochre-soft)',
              color: 'var(--atelier-ochre)',
              fontFamily: 'var(--font-sans)',
              letterSpacing: '0.12em',
            }}
          >
            AI
          </span>
        )}
        {!step.generatedContent && (
          <span
            className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm shrink-0"
            style={{
              background: 'var(--atelier-parchment-3)',
              color: 'var(--atelier-ink-soft)',
              fontFamily: 'var(--font-sans)',
              letterSpacing: '0.12em',
            }}
          >
            Empty
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="atelier-btn-ghost px-1.5 py-1 rounded-sm text-[11px] inline-flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: 'var(--atelier-rust)' }}
          aria-label="Delete step"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <ChevronRight className="h-4 w-4" style={{ color: 'var(--atelier-ink-soft)' }} />
      </div>
    </li>
  );
}
