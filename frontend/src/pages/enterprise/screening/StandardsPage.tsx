import { useMemo, useState } from 'react';
import { useScreening } from './screening-context';
import { screeningService, type CompanyStandards, type TrackStandards } from '@/services/screening.service';
import { Loader2, X, Plus, Image as ImageIcon, Sparkles, Pencil, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StringListWizard, StringFieldWizard } from '@/components/screening/wizard/StringListWizard';
import type { WizardTargetType } from '@/components/screening/wizard/wizardTypes';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { tokenStorage } from '@/lib/tokenStorage';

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

type CompanyListField = 'cultureValues';
type TrackListField = 'mustHaveSkills' | 'niceToHaveSkills' | 'techStack';

const TRACK_FIELD_WIZARD_TARGETS: Record<TrackListField, WizardTargetType> = {
  mustHaveSkills: 'TRACK_MUST_HAVE_SKILLS',
  niceToHaveSkills: 'TRACK_NICE_TO_HAVE_SKILLS',
  techStack: 'TRACK_TECH_STACK',
};

const COMPANY_FIELD_WIZARD_TARGETS: Record<CompanyListField, WizardTargetType> = {
  cultureValues: 'STANDARDS_CULTURE_VALUES',
};

const COMPANY_LIST_FIELDS: { key: CompanyListField; title: string; subtitle: string }[] = [
  { key: 'cultureValues', title: 'Culture values', subtitle: 'Things you hire for beyond skills — shared across every discipline.' },
];

const TRACK_LIST_FIELDS: { key: TrackListField; title: string; subtitle: string }[] = [
  { key: 'mustHaveSkills',  title: 'Must-have',     subtitle: 'Non-negotiables for this discipline.' },
  { key: 'niceToHaveSkills', title: 'Nice-to-have', subtitle: 'Bonus signals worth a few extra points.' },
  { key: 'techStack',       title: 'Tech stack',     subtitle: 'Languages, frameworks, and tools the role uses day-to-day.' },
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
      const token = tokenStorage.getAccessToken() ?? '';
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
    <article className="standards-folio max-w-4xl mx-auto">
      {/* MASTHEAD */}
      <header className="standards-masthead">
        <div className="standards-eyebrow">
          <span>Volume I</span>
          <span className="standards-eyebrow-rule" />
          <span>Hiring Charter</span>
        </div>
        <h1 className="standards-title">
          Company <em>standards</em>
        </h1>
        <p className="standards-subtitle">
          A single source of truth used to score every candidate. Skill expectations
          are scoped per discipline — one folio per track.
        </p>
        {std.aiGenerated && (
          <span className="standards-ai-badge">
            <Sparkles className="h-3 w-3" /> AI-drafted
          </span>
        )}
        {error && (
          <div className="standards-errata" role="alert">
            <span className="standards-errata-label">Errata</span>
            <span>{error}</span>
          </div>
        )}
      </header>

      {/* I — IDENTITY */}
      <section className="standards-chapter">
        <span className="standards-numeral" aria-hidden="true">I</span>
        <div>
          <h2 className="standards-chapter-title">Identity</h2>
          <p className="standards-chapter-sub">
            Who you are — the brief that frames every conversation with a candidate.
          </p>

          <div className="standards-identity">
            <div className="standards-mark-wrap">
              <div className="standards-mark">
                {std.logoUrl ? (
                  <img src={std.logoUrl} alt="Company logo" />
                ) : (
                  <span className="standards-mark-empty-glyph" aria-hidden="true">
                    {(std.companyName?.[0] ?? '·').toUpperCase()}
                  </span>
                )}
              </div>
              <div className="standards-mark-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                />
                {logoFile && (
                  <button
                    onClick={uploadLogo}
                    disabled={uploadingLogo}
                    className="atelier-btn-ghost px-2 py-1 rounded-sm text-[10.5px] inline-flex items-center justify-center gap-1"
                  >
                    {uploadingLogo ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImageIcon className="h-3 w-3" />}
                    Save logo
                  </button>
                )}
              </div>
            </div>

            <div className="standards-fields">
              <div className="standards-field">
                <span className="standards-field-label">Name</span>
                {editingField === 'companyName' ? (
                  <Input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') cancelEdit(); }}
                    onBlur={commitEdit}
                  />
                ) : (
                  <button
                    onClick={() => startEdit('companyName', std.companyName)}
                    className="standards-field-value"
                  >
                    {std.companyName || (
                      <span className="standards-field-empty">Add company name…</span>
                    )}
                    <Pencil className="standards-field-pencil h-3 w-3 inline" />
                  </button>
                )}
              </div>

              <div className="standards-field">
                <span className="standards-field-label">Brief</span>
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
                    className="standards-field-value-text"
                  >
                    {std.companyDescription || (
                      <span className="standards-field-empty">Add a brief description of what you do…</span>
                    )}
                    <Pencil className="standards-field-pencil h-3 w-3 inline" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* II — CULTURE (company-level lists) */}
      {COMPANY_LIST_FIELDS.map(({ key, title, subtitle }) => {
        const items = std[key] ?? [];
        return (
          <section key={key} className="standards-chapter">
            <span className="standards-numeral" aria-hidden="true">II</span>
            <div>
              <h2 className="standards-chapter-title">
                {title}
                {items.length > 0 && (
                  <span className="standards-chapter-count">{items.length}</span>
                )}
              </h2>
              <p className="standards-chapter-sub">{subtitle}</p>

              <div className="standards-chips">
                {items.map((item) => (
                  <span key={item} className="standards-chip">
                    {item}
                    <button
                      onClick={() => removeCompanyItem(key, item)}
                      aria-label={`Remove ${item}`}
                      className="standards-chip-x"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <div className="standards-chip-input">
                  <input
                    type="text"
                    value={newCompanyItem[key] ?? ''}
                    onChange={(e) => setNewCompanyItem((p) => ({ ...p, [key]: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCompanyItem(key); } }}
                    placeholder="Add a value…"
                  />
                  {newCompanyItem[key] && (
                    <button
                      onClick={() => addCompanyItem(key)}
                      aria-label={`Add ${title}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {ctx.teamId && (
                <div className="mt-4">
                  <StringListWizard
                    teamId={ctx.teamId}
                    targetType={COMPANY_FIELD_WIZARD_TARGETS[key]}
                    targetId={ctx.teamId}
                    items={items}
                    onChange={(next) => saveCompany({ [key]: next } as Partial<CompanyStandards>)}
                    placeholder={`Ask the servant to refine ${title.toLowerCase()}…`}
                    compact
                  />
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* III — TRACKS */}
      <section className="standards-chapter">
        <span className="standards-numeral" aria-hidden="true">III</span>
        <div>
          <div className="flex items-baseline justify-between gap-3 flex-wrap">
            <h2 className="standards-chapter-title">
              Tracks
              {tracks.length > 0 && (
                <span className="standards-chapter-count">{tracks.length}</span>
              )}
            </h2>
            {tracks.length === 0 && (
              <button
                onClick={seedDefaults}
                disabled={seeding}
                className="standards-seed-cta"
              >
                {seeding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Seed engineering presets
              </button>
            )}
          </div>
          <p className="standards-chapter-sub">
            One discipline at a time — Backend, Mobile, and Marketing skills don't share a list.
          </p>

          {tracks.length > 0 && (
            <div className="standards-tracks-wrap">
              {tracks.map((t) => {
                const isActive = activeTrack?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTrackId(t.id)}
                    className="standards-track-tab"
                    data-active={isActive}
                  >
                    {t.label}
                    {t.isPreset && (
                      <span className="standards-track-tab-preset">preset</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="standards-newtrack">
            <input
              type="text"
              value={newTrackLabel}
              onChange={(e) => setNewTrackLabel(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); createCustomTrack(); } }}
              placeholder="Begin a new folio — e.g. Marketing, Sales, UI/UX…"
            />
            <button
              onClick={createCustomTrack}
              disabled={creatingTrack || !newTrackLabel.trim()}
            >
              {creatingTrack ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              Add
            </button>
          </div>

          {activeTrack ? (
            <div>
              <div className="standards-track-head">
                <div>
                  <h3 className="standards-track-name">{activeTrack.label}</h3>
                  {activeTrack.description && (
                    <p className="standards-track-desc">{activeTrack.description}</p>
                  )}
                </div>
                {!activeTrack.isPreset && (
                  <button
                    onClick={() => deleteTrack(activeTrack.id)}
                    className="standards-delete-track"
                    aria-label="Delete track"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                )}
              </div>

              {ctx.teamId && (
                <div className="mb-3">
                  <StringFieldWizard
                    teamId={ctx.teamId}
                    targetType="TRACK_DESCRIPTION"
                    targetId={activeTrack.id}
                    value={activeTrack.description ?? ''}
                    onChange={(next) => saveTrack(activeTrack.id, { description: next })}
                    placeholder={`Ask the servant to refine the ${activeTrack.label} description…`}
                    compact
                  />
                </div>
              )}

              {TRACK_LIST_FIELDS.map(({ key, title, subtitle }) => {
                const items = activeTrack[key] ?? [];
                return (
                  <div key={key} className="standards-skillblock">
                    <h4 className="standards-skillblock-title">
                      {title}
                      {items.length > 0 && (
                        <span className="standards-chapter-count">{items.length}</span>
                      )}
                    </h4>
                    <p className="standards-skillblock-sub">{subtitle}</p>
                    <div className="standards-chips">
                      {items.map((item) => (
                        <span key={item} className="standards-chip">
                          {item}
                          <button
                            onClick={() => removeTrackItem(key, item)}
                            aria-label={`Remove ${item}`}
                            className="standards-chip-x"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      <div className="standards-chip-input">
                        <input
                          type="text"
                          value={newTrackItem[key] ?? ''}
                          onChange={(e) => setNewTrackItem((p) => ({ ...p, [key]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTrackItem(key); } }}
                          placeholder="Add…"
                        />
                        {newTrackItem[key] && (
                          <button
                            onClick={() => addTrackItem(key)}
                            aria-label={`Add ${title}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    {ctx.teamId && (
                      <div className="mt-3">
                        <StringListWizard
                          teamId={ctx.teamId}
                          targetType={TRACK_FIELD_WIZARD_TARGETS[key]}
                          targetId={activeTrack.id}
                          items={items}
                          onChange={(next) => saveTrack(activeTrack.id, { [key]: next } as Partial<TrackStandards>)}
                          placeholder={`Ask the servant to refine the ${title.toLowerCase()}…`}
                          compact
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="standards-empty">
              No folios yet. Seed the engineering presets above,<br />
              or begin a new track of your own.
            </div>
          )}
        </div>
      </section>
    </article>
    {confirmDialog}
    </>
  );
}
