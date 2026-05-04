import { useMemo, useState } from 'react';
import { useScreening } from './screening-context';
import { screeningService, type CompanyStandards, type TrackStandards } from '@/services/screening.service';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import { Loader2, X, Plus, Image as ImageIcon, Sparkles, Pencil, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StringListWizard, StringFieldWizard } from '@/components/screening/wizard/StringListWizard';
import type { WizardTargetType } from '@/components/screening/wizard/wizardTypes';
import { useConfirm } from '@/components/ui/confirm-dialog';

const EMPTY_STANDARDS: CompanyStandards = {
  id: '',
  teamId: '',
  companyName: null,
  companyDescription: null,
  logoUrl: null,
  cultureValues: [],
  experienceRange: null,
  educationPreference: null,
  workStyle: null,
  aiGenerated: false,
};

/**
 * Map a TrackStandards list field to its wizard target type. Single source
 * of truth so the wizard launchers stay in sync with the form fields.
 */
const TRACK_FIELD_WIZARD_TARGETS: Record<TrackListField, WizardTargetType> = {
  mustHaveSkills: 'TRACK_MUST_HAVE_SKILLS',
  niceToHaveSkills: 'TRACK_NICE_TO_HAVE_SKILLS',
  techStack: 'TRACK_TECH_STACK',
};

const COMPANY_FIELD_WIZARD_TARGETS: Record<CompanyListField, WizardTargetType> = {
  cultureValues: 'STANDARDS_CULTURE_VALUES',
};

type CompanyListField = 'cultureValues';
type TrackListField = 'mustHaveSkills' | 'niceToHaveSkills' | 'techStack';

const COMPANY_LIST_FIELDS: { key: CompanyListField; title: string; subtitle: string }[] = [
  { key: 'cultureValues', title: 'Culture values', subtitle: 'Things you hire for beyond skills — shared across every discipline' },
];

const TRACK_LIST_FIELDS: { key: TrackListField; title: string; subtitle: string }[] = [
  { key: 'mustHaveSkills',  title: 'Must-have skills',  subtitle: 'Non-negotiables for this discipline' },
  { key: 'niceToHaveSkills', title: 'Nice-to-have',     subtitle: 'Bonus signals for this discipline' },
  { key: 'techStack',       title: 'Tech stack',         subtitle: 'Languages, frameworks, tools used in this discipline' },
];

function friendlyUploadError(rawMsg: string): string {
  if (rawMsg.includes('S3 bucket not configured')) {
    return 'File storage (S3) is not configured. Set AWS_S3_BUCKET / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY in backend/.env.';
  }
  return rawMsg;
}

export default function StandardsPage() {
  const ctx = useScreening();
  const std = ctx.standards ?? EMPTY_STANDARDS;
  const tracks = ctx.tracks;
  const [editingField, setEditingField] = useState<keyof CompanyStandards | null>(null);
  const [draft, setDraft] = useState('');
  const [newCompanyItem, setNewCompanyItem] = useState<Record<string, string>>({});
  const [newTrackItem, setNewTrackItem] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [newTrackLabel, setNewTrackLabel] = useState('');
  const [creatingTrack, setCreatingTrack] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) ?? tracks[0] ?? null,
    [tracks, activeTrackId],
  );

  async function saveCompany(patch: Partial<CompanyStandards>) {
    if (!ctx.teamId) return;
    setError(null);
    try {
      const updated = await screeningService.updateStandards(ctx.teamId, patch);
      ctx.setStandards(updated);
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Failed to save');
    }
  }

  async function saveTrack(trackId: string, patch: Partial<TrackStandards>) {
    if (!ctx.teamId) return;
    setError(null);
    try {
      const updated = await screeningService.updateTrack(ctx.teamId, trackId, patch);
      ctx.setTracks((prev) => prev.map((t) => (t.id === trackId ? updated : t)));
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Failed to save');
    }
  }

  function startEdit(field: keyof CompanyStandards, current: string | null | undefined) {
    setEditingField(field);
    setDraft(current ?? '');
  }

  function cancelEdit() {
    setEditingField(null);
    setDraft('');
  }

  async function commitEdit() {
    if (!editingField) return;
    const current = (std as unknown as Record<string, unknown>)[editingField];
    if ((current ?? '') === draft) {
      cancelEdit();
      return;
    }
    await saveCompany({ [editingField]: draft } as Partial<CompanyStandards>);
    cancelEdit();
  }

  async function addCompanyItem(field: CompanyListField) {
    const value = (newCompanyItem[field] ?? '').trim();
    if (!value) return;
    const current = std[field] ?? [];
    if (current.includes(value)) {
      setNewCompanyItem((p) => ({ ...p, [field]: '' }));
      return;
    }
    await saveCompany({ [field]: [...current, value] } as Partial<CompanyStandards>);
    setNewCompanyItem((p) => ({ ...p, [field]: '' }));
  }

  async function removeCompanyItem(field: CompanyListField, value: string) {
    const current = std[field] ?? [];
    await saveCompany({ [field]: current.filter((s) => s !== value) } as Partial<CompanyStandards>);
  }

  async function addTrackItem(field: TrackListField) {
    if (!activeTrack) return;
    const value = (newTrackItem[field] ?? '').trim();
    if (!value) return;
    const current = activeTrack[field] ?? [];
    if (current.includes(value)) {
      setNewTrackItem((p) => ({ ...p, [field]: '' }));
      return;
    }
    await saveTrack(activeTrack.id, { [field]: [...current, value] } as Partial<TrackStandards>);
    setNewTrackItem((p) => ({ ...p, [field]: '' }));
  }

  async function removeTrackItem(field: TrackListField, value: string) {
    if (!activeTrack) return;
    const current = activeTrack[field] ?? [];
    await saveTrack(activeTrack.id, { [field]: current.filter((s) => s !== value) } as Partial<TrackStandards>);
  }

  async function uploadLogo() {
    if (!ctx.teamId || !logoFile) return;
    setUploadingLogo(true);
    setError(null);
    try {
      const token = localStorage.getItem('accessToken') ?? '';
      const res = await fetch('/api/upload/logo', {
        method: 'POST',
        headers: { 'Content-Type': logoFile.type, Authorization: `Bearer ${token}` },
        body: logoFile,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null) as { message?: string } | null;
        throw new Error(friendlyUploadError(body?.message ?? 'Logo upload failed'));
      }
      const { url } = (await res.json()) as { url: string };
      const updated = await screeningService.updateStandards(ctx.teamId, { logoUrl: url });
      ctx.setStandards(updated);
      setLogoFile(null);
    } catch (err) {
      setError((err as Error).message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  }

  async function createCustomTrack() {
    if (!ctx.teamId) return;
    const label = newTrackLabel.trim();
    if (!label) return;
    const key = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!key) return;
    setCreatingTrack(true);
    setError(null);
    try {
      const created = await screeningService.createTrack(ctx.teamId, { key, label });
      ctx.setTracks((prev) => [...prev, created]);
      setActiveTrackId(created.id);
      setNewTrackLabel('');
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Failed to create track');
    } finally {
      setCreatingTrack(false);
    }
  }

  async function seedDefaults() {
    if (!ctx.teamId) return;
    setSeeding(true);
    setError(null);
    try {
      const next = await screeningService.seedDefaultTracks(ctx.teamId);
      ctx.setTracks(next);
    } catch (err) {
      setError((err as Error).message || 'Failed to seed engineering tracks');
    } finally {
      setSeeding(false);
    }
  }

  async function deleteTrack(trackId: string) {
    if (!ctx.teamId) return;
    const ok = await confirm({
      title: 'Delete this track?',
      description: 'Blueprints linked to this track will lose their track scoping. This cannot be undone.',
      confirmLabel: 'Delete track',
      variant: 'destructive',
    });
    if (!ok) return;
    setError(null);
    try {
      await screeningService.deleteTrack(ctx.teamId, trackId);
      ctx.setTracks((prev) => prev.filter((t) => t.id !== trackId));
      if (activeTrackId === trackId) setActiveTrackId(null);
    } catch (err) {
      setError((err as Error).message || 'Failed to delete track');
    }
  }

  return (
    <>
    <article className="max-w-3xl mx-auto space-y-10 atelier-rise">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Company standards</h1>
        <p className="text-sm text-muted-foreground mt-1">
          A single source of truth used to score every candidate. Skill expectations are scoped per discipline below.
        </p>
        {std.aiGenerated && (
          <span
            className="inline-flex items-center gap-1 mt-3 atelier-tint-ochre border px-2 py-0.5 text-[10.5px] rounded-sm"
          >
            <Sparkles className="h-3 w-3" /> AI-generated
          </span>
        )}
      </header>

      {error && (
        <div
          className="px-4 py-3 rounded-sm text-sm"
          style={{ background: 'var(--atelier-rust-soft)', borderLeft: '2px solid var(--atelier-rust)', color: 'var(--atelier-rust)' }}
        >
          {error}
        </div>
      )}

      <HairlineRule />

      {/* Logo + name */}
      <section className="flex items-start gap-6">
        <div className="shrink-0">
          {std.logoUrl ? (
            <img
              src={std.logoUrl}
              alt="Company logo"
              className="h-20 w-20 object-cover rounded-sm"
              style={{ border: '1px solid var(--atelier-rule-strong)' }}
            />
          ) : (
            <div
              className="h-20 w-20 flex items-center justify-center rounded-sm"
              style={{ background: 'var(--atelier-parchment-3)', border: '1px solid var(--atelier-rule-strong)' }}
            >
              <ImageIcon className="h-6 w-6" style={{ color: 'var(--atelier-ink-soft)' }} />
            </div>
          )}
          <div className="mt-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              className="text-[10px] block w-full"
            />
            {logoFile && (
              <button
                onClick={uploadLogo}
                disabled={uploadingLogo}
                className="atelier-btn-ghost mt-1.5 px-2 py-1 rounded-sm text-[10.5px] w-full inline-flex items-center justify-center gap-1"
              >
                {uploadingLogo ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImageIcon className="h-3 w-3" />}
                Save logo
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="atelier-smallcaps text-[10.5px] mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
            Company name
          </p>
          {editingField === 'companyName' ? (
            <div className="flex items-center gap-2">
              <Input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') cancelEdit(); }}
                onBlur={commitEdit}
              />
            </div>
          ) : (
            <button
              onClick={() => startEdit('companyName', std.companyName)}
              className="atelier-display text-2xl text-left"
              style={{ fontWeight: 500, color: 'var(--atelier-ink)', fontVariationSettings: '"opsz" 144' }}
            >
              {std.companyName || <span style={{ color: 'var(--atelier-ink-soft)', fontStyle: 'italic' }}>Add company name…</span>}
              <Pencil className="inline h-3 w-3 ml-1.5 align-baseline" style={{ color: 'var(--atelier-ink-soft)' }} />
            </button>
          )}

          <p className="atelier-smallcaps text-[10.5px] mt-4 mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
            Description
          </p>
          {editingField === 'companyDescription' ? (
            <Textarea
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); }}
              onBlur={commitEdit}
              rows={3}
            />
          ) : (
            <button
              onClick={() => startEdit('companyDescription', std.companyDescription)}
              className="text-left text-sm italic w-full"
              style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)', lineHeight: 1.6 }}
            >
              {std.companyDescription || 'Add a brief description of what you do…'}
              <Pencil className="inline h-3 w-3 ml-1.5 align-baseline" />
            </button>
          )}
        </div>
      </section>

      <HairlineRule />

      {/* Company-level list fields */}
      {COMPANY_LIST_FIELDS.map(({ key, title, subtitle }) => {
        const items = std[key] ?? [];
        return (
        <section key={key}>
          <div className="flex items-baseline justify-between mb-1">
            <h3 className="atelier-display text-xl" style={{ fontWeight: 500, color: 'var(--atelier-ink)' }}>
              {title}
            </h3>
            {ctx.teamId && (
              <StringListWizard
                teamId={ctx.teamId}
                targetType={COMPANY_FIELD_WIZARD_TARGETS[key]}
                targetId={ctx.teamId}
                items={items}
                onChange={(next) => saveCompany({ [key]: next } as Partial<CompanyStandards>)}
                title={`Refine ${title.toLowerCase()}`}
                compact
              />
            )}
          </div>
          <p className="text-[12px] italic mb-3" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
            {subtitle}
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {items.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 atelier-tint-ink rounded-sm text-[11.5px]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {item}
                <button
                  onClick={() => removeCompanyItem(key, item)}
                  aria-label={`Remove ${item}`}
                >
                  <X className="h-3 w-3" style={{ color: 'var(--atelier-ink-soft)' }} />
                </button>
              </span>
            ))}
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                value={newCompanyItem[key] ?? ''}
                onChange={(e) => setNewCompanyItem((p) => ({ ...p, [key]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCompanyItem(key); } }}
                placeholder="Add…"
                className="text-[11.5px] px-2 py-1 rounded-sm w-32"
                style={{ background: 'transparent', border: '1px dashed var(--atelier-rule-strong)' }}
              />
              {newCompanyItem[key] && (
                <button
                  onClick={() => addCompanyItem(key)}
                  className="p-1 rounded-sm"
                  style={{ background: 'var(--atelier-ochre-soft)', color: 'var(--atelier-ochre)' }}
                  aria-label={`Add ${title}`}
                >
                  <Plus className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </section>
        );
      })}

      <HairlineRule />

      {/* Tracks */}
      <section>
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="atelier-display text-xl" style={{ fontWeight: 500, color: 'var(--atelier-ink)' }}>
            Tracks
          </h2>
          {tracks.length === 0 && (
            <button
              onClick={seedDefaults}
              disabled={seeding}
              className="atelier-btn-ghost text-[11px] px-2 py-1 rounded-sm inline-flex items-center gap-1"
            >
              {seeding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              Seed engineering presets
            </button>
          )}
        </div>
        <p className="text-[12px] italic mb-4" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
          One discipline at a time — Backend skills, Mobile skills, Marketing skills don't share a list.
        </p>

        {tracks.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mb-5">
            {tracks.map((t) => {
              const isActive = activeTrack?.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTrackId(t.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11.5px]"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    background: isActive ? 'var(--atelier-ink)' : 'transparent',
                    color: isActive ? 'var(--atelier-parchment)' : 'var(--atelier-ink)',
                    border: '1px solid var(--atelier-rule-strong)',
                  }}
                >
                  {t.label}
                  {t.isPreset && (
                    <span className="text-[9px] uppercase tracking-wider opacity-60">preset</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Add custom track */}
        <div className="flex items-center gap-2 mb-6">
          <input
            type="text"
            value={newTrackLabel}
            onChange={(e) => setNewTrackLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); createCustomTrack(); } }}
            placeholder="Add a custom track (e.g. Marketing, Sales, UI/UX)…"
            className="text-[12px] px-2.5 py-1.5 rounded-sm flex-1"
            style={{ background: 'transparent', border: '1px dashed var(--atelier-rule-strong)' }}
          />
          <button
            onClick={createCustomTrack}
            disabled={creatingTrack || !newTrackLabel.trim()}
            className="atelier-btn-ghost text-[11px] px-2.5 py-1.5 rounded-sm inline-flex items-center gap-1 disabled:opacity-40"
          >
            {creatingTrack ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            Add track
          </button>
        </div>

        {/* Per-track editor */}
        {activeTrack ? (
          <div className="space-y-7">
            <div className="flex items-baseline justify-between">
              <div>
                <h3 className="atelier-display text-lg" style={{ fontWeight: 500, color: 'var(--atelier-ink)' }}>
                  {activeTrack.label}
                </h3>
                {activeTrack.description && (
                  <p className="text-[12px] italic mt-0.5" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
                    {activeTrack.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {ctx.teamId && (
                  <StringFieldWizard
                    teamId={ctx.teamId}
                    targetType="TRACK_DESCRIPTION"
                    targetId={activeTrack.id}
                    value={activeTrack.description ?? ''}
                    onChange={(next) => saveTrack(activeTrack.id, { description: next })}
                    title={`Refine ${activeTrack.label} description`}
                    compact
                  />
                )}
                {!activeTrack.isPreset && (
                  <button
                    onClick={() => deleteTrack(activeTrack.id)}
                    className="text-[11px] px-2 py-1 rounded-sm inline-flex items-center gap-1"
                    style={{ color: 'var(--atelier-rust)' }}
                    aria-label="Delete track"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                )}
              </div>
            </div>

            {TRACK_LIST_FIELDS.map(({ key, title, subtitle }) => {
              const items = activeTrack[key] ?? [];
              return (
              <div key={key}>
                <div className="flex items-baseline justify-between mb-1">
                  <h4 className="atelier-display text-base" style={{ fontWeight: 500, color: 'var(--atelier-ink)' }}>
                    {title}
                  </h4>
                  {ctx.teamId && (
                    <StringListWizard
                      teamId={ctx.teamId}
                      targetType={TRACK_FIELD_WIZARD_TARGETS[key]}
                      targetId={activeTrack.id}
                      items={items}
                      onChange={(next) => saveTrack(activeTrack.id, { [key]: next } as Partial<TrackStandards>)}
                      title={`Refine ${activeTrack.label} ${title.toLowerCase()}`}
                      compact
                    />
                  )}
                </div>
                <p className="text-[12px] italic mb-3" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
                  {subtitle}
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  {items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 atelier-tint-ink rounded-sm text-[11.5px]"
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {item}
                      <button
                        onClick={() => removeTrackItem(key, item)}
                        aria-label={`Remove ${item}`}
                      >
                        <X className="h-3 w-3" style={{ color: 'var(--atelier-ink-soft)' }} />
                      </button>
                    </span>
                  ))}
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      value={newTrackItem[key] ?? ''}
                      onChange={(e) => setNewTrackItem((p) => ({ ...p, [key]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTrackItem(key); } }}
                      placeholder="Add…"
                      className="text-[11.5px] px-2 py-1 rounded-sm w-32"
                      style={{ background: 'transparent', border: '1px dashed var(--atelier-rule-strong)' }}
                    />
                    {newTrackItem[key] && (
                      <button
                        onClick={() => addTrackItem(key)}
                        className="p-1 rounded-sm"
                        style={{ background: 'var(--atelier-ochre-soft)', color: 'var(--atelier-ochre)' }}
                        aria-label={`Add ${title}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm italic" style={{ color: 'var(--atelier-ink-soft)' }}>
            No tracks yet. Seed the engineering presets above, or add a custom track to start.
          </p>
        )}
      </section>
    </article>
    {confirmDialog}
    </>
  );
}
