import { useMemo, useState } from 'react';
import { useScreening } from './screening-context';
import { screeningService, type CompanyStandards, type TrackStandards } from '@/services/screening.service';
import { Loader2, X, Plus, Image as ImageIcon, Sparkles, Pencil, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Badge variant="secondary" className="pl-3 pr-1 py-1 gap-1.5">
      <span>{label}</span>
      <button
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="inline-flex items-center justify-center rounded-full hover:bg-destructive/15 hover:text-destructive size-4 transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}

function ChipInput({
  value,
  onChange,
  onAdd,
  placeholder = 'Add…',
}: {
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
  placeholder?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAdd(); } }}
        placeholder={placeholder}
        className="h-8 w-36 text-sm"
      />
      {value && (
        <Button size="icon-sm" onClick={onAdd} aria-label="Add">
          <Plus className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold tracking-tight">Company standards</h1>
            {std.aiGenerated && (
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" /> AI-drafted
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            A single source of truth used to score every candidate. Skill expectations
            are scoped per discipline — one section per track.
          </p>
          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <span className="font-semibold uppercase text-xs tracking-wide pt-0.5">Error</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Identity */}
        <Card>
          <CardHeader>
            <CardTitle>Identity</CardTitle>
            <CardDescription>
              Who you are — the brief that frames every conversation with a candidate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-[112px_1fr] gap-6 max-sm:grid-cols-1">
              {/* Logo */}
              <div className="space-y-2">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                  {std.logoUrl ? (
                    <img src={std.logoUrl} alt="Company logo" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-semibold text-muted-foreground/70" aria-hidden="true">
                      {(std.companyName?.[0] ?? '·').toUpperCase()}
                    </span>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                  className="text-xs text-muted-foreground w-28 file:mr-2 file:rounded-md file:border file:bg-background file:px-2 file:py-1 file:text-xs file:text-foreground hover:file:bg-muted"
                />
                {logoFile && (
                  <Button
                    onClick={uploadLogo}
                    disabled={uploadingLogo}
                    size="sm"
                    variant="outline"
                    className="w-28 text-xs"
                  >
                    {uploadingLogo ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImageIcon className="h-3 w-3" />}
                    Save logo
                  </Button>
                )}
              </div>

              {/* Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1.5">
                    Name
                  </label>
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
                      className="group inline-flex items-center gap-2 text-base font-medium hover:text-primary transition-colors"
                    >
                      {std.companyName || (
                        <span className="text-muted-foreground italic">Add company name…</span>
                      )}
                      <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-70 transition-opacity" />
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1.5">
                    Brief
                  </label>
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
                      className="group inline-flex items-start gap-2 text-sm text-left hover:text-primary transition-colors"
                    >
                      <span className="flex-1">
                        {std.companyDescription || (
                          <span className="text-muted-foreground italic">Add a brief description of what you do…</span>
                        )}
                      </span>
                      <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-70 transition-opacity mt-1" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Culture (company-level lists) */}
        {COMPANY_LIST_FIELDS.map(({ key, title, subtitle }) => {
          const items = std[key] ?? [];
          return (
            <Card key={key}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {title}
                  {items.length > 0 && (
                    <Badge variant="outline" className="text-xs">{items.length}</Badge>
                  )}
                </CardTitle>
                <CardDescription>{subtitle}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-2">
                  {items.map((item) => (
                    <Chip key={item} label={item} onRemove={() => removeCompanyItem(key, item)} />
                  ))}
                  <ChipInput
                    value={newCompanyItem[key] ?? ''}
                    onChange={(v) => setNewCompanyItem((p) => ({ ...p, [key]: v }))}
                    onAdd={() => addCompanyItem(key)}
                    placeholder="Add a value…"
                  />
                </div>

                {ctx.teamId && (
                  <div className="mt-4">
                    <StringListWizard
                      teamId={ctx.teamId}
                      targetType={COMPANY_FIELD_WIZARD_TARGETS[key]}
                      targetId={ctx.teamId}
                      items={items}
                      onChange={(next) => saveCompany({ [key]: next } as Partial<CompanyStandards>)}
                      placeholder={`Ask AI to refine ${title.toLowerCase()}…`}
                      compact
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {/* Tracks */}
        <Card>
          <CardHeader>
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <CardTitle className="flex items-center gap-2">
                Tracks
                {tracks.length > 0 && (
                  <Badge variant="outline" className="text-xs">{tracks.length}</Badge>
                )}
              </CardTitle>
              {tracks.length === 0 && (
                <Button onClick={seedDefaults} disabled={seeding} size="sm" variant="link">
                  {seeding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                  Seed engineering presets
                </Button>
              )}
            </div>
            <CardDescription>
              One discipline at a time — Backend, Mobile, and Marketing skills don't share a list.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tracks.length > 0 && (
              <div className="flex flex-wrap items-end gap-0 border-b mb-4">
                {tracks.map((t) => {
                  const isActive = activeTrack?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTrackId(t.id)}
                      className={`relative -mb-px inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium border-b-2 transition-colors ${
                        isActive
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {t.label}
                      {t.isPreset && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono uppercase tracking-wider">
                          preset
                        </Badge>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-stretch gap-0 mb-5 rounded-md border bg-background focus-within:ring-2 focus-within:ring-ring/30 transition-shadow">
              <input
                type="text"
                value={newTrackLabel}
                onChange={(e) => setNewTrackLabel(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); createCustomTrack(); } }}
                placeholder="Add a new track — e.g. Marketing, Sales, UI/UX…"
                className="flex-1 bg-transparent px-3.5 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                onClick={createCustomTrack}
                disabled={creatingTrack || !newTrackLabel.trim()}
                className="inline-flex items-center gap-1.5 border-l px-3.5 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {creatingTrack ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
                Add
              </button>
            </div>

            {activeTrack ? (
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b mb-4">
                  <div>
                    <h3 className="text-base font-semibold">{activeTrack.label}</h3>
                    {activeTrack.description && (
                      <p className="text-sm text-muted-foreground mt-0.5">{activeTrack.description}</p>
                    )}
                  </div>
                  {!activeTrack.isPreset && (
                    <Button
                      onClick={() => deleteTrack(activeTrack.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      aria-label="Delete track"
                    >
                      <Trash2 className="h-3 w-3" /> Remove
                    </Button>
                  )}
                </div>

                {ctx.teamId && (
                  <div className="mb-4">
                    <StringFieldWizard
                      teamId={ctx.teamId}
                      targetType="TRACK_DESCRIPTION"
                      targetId={activeTrack.id}
                      value={activeTrack.description ?? ''}
                      onChange={(next) => saveTrack(activeTrack.id, { description: next })}
                      placeholder={`Ask AI to refine the ${activeTrack.label} description…`}
                      compact
                    />
                  </div>
                )}

                <div className="divide-y">
                  {TRACK_LIST_FIELDS.map(({ key, title, subtitle }) => {
                    const items = activeTrack[key] ?? [];
                    return (
                      <div key={key} className="py-4 first:pt-0 last:pb-0">
                        <h4 className="text-sm font-semibold flex items-center gap-2 mb-0.5">
                          {title}
                          {items.length > 0 && (
                            <Badge variant="outline" className="text-xs">{items.length}</Badge>
                          )}
                        </h4>
                        <p className="text-xs text-muted-foreground mb-2.5">{subtitle}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          {items.map((item) => (
                            <Chip key={item} label={item} onRemove={() => removeTrackItem(key, item)} />
                          ))}
                          <ChipInput
                            value={newTrackItem[key] ?? ''}
                            onChange={(v) => setNewTrackItem((p) => ({ ...p, [key]: v }))}
                            onAdd={() => addTrackItem(key)}
                          />
                        </div>
                        {ctx.teamId && (
                          <div className="mt-3">
                            <StringListWizard
                              teamId={ctx.teamId}
                              targetType={TRACK_FIELD_WIZARD_TARGETS[key]}
                              targetId={activeTrack.id}
                              items={items}
                              onChange={(next) => saveTrack(activeTrack.id, { [key]: next } as Partial<TrackStandards>)}
                              placeholder={`Ask AI to refine the ${title.toLowerCase()}…`}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed bg-muted/30 px-5 py-7 text-center text-sm text-muted-foreground">
                No tracks yet. Seed the engineering presets above,<br />
                or add a new track of your own.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {confirmDialog}
    </>
  );
}
