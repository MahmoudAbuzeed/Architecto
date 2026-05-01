import { useState } from 'react';
import { useScreening } from './screening-context';
import { screeningService, type CompanyStandards } from '@/services/screening.service';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import { Loader2, X, Plus, Image as ImageIcon, Sparkles, Pencil } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type ListField = 'mustHaveSkills' | 'niceToHaveSkills' | 'techStack' | 'cultureValues';

const LIST_FIELDS: { key: ListField; title: string; subtitle: string }[] = [
  { key: 'mustHaveSkills',  title: 'Must-have skills',  subtitle: 'Non-negotiables for any candidate' },
  { key: 'niceToHaveSkills', title: 'Nice-to-have',     subtitle: 'Bonus signals to look for' },
  { key: 'techStack',       title: 'Tech stack',         subtitle: 'Languages, frameworks, infra' },
  { key: 'cultureValues',   title: 'Culture values',     subtitle: 'Things you hire for beyond skills' },
];

function friendlyUploadError(rawMsg: string): string {
  if (rawMsg.includes('S3 bucket not configured')) {
    return 'File storage (S3) is not configured. Set AWS_S3_BUCKET / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY in backend/.env.';
  }
  return rawMsg;
}

export default function StandardsPage() {
  const ctx = useScreening();
  const std = ctx.standards;
  const [editingField, setEditingField] = useState<keyof CompanyStandards | null>(null);
  const [draft, setDraft] = useState('');
  const [newItem, setNewItem] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  async function save(patch: Partial<CompanyStandards>) {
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

  function startEdit(field: keyof CompanyStandards, current: string | null | undefined) {
    setEditingField(field);
    setDraft(current ?? '');
  }

  function cancelEdit() {
    setEditingField(null);
    setDraft('');
  }

  async function commitEdit() {
    if (!editingField || !std) return;
    const current = (std as unknown as Record<string, unknown>)[editingField];
    if ((current ?? '') === draft) {
      cancelEdit();
      return;
    }
    await save({ [editingField]: draft } as Partial<CompanyStandards>);
    cancelEdit();
  }

  async function addItem(field: ListField) {
    const value = (newItem[field] ?? '').trim();
    if (!value || !std) return;
    if (std[field].includes(value)) {
      setNewItem((p) => ({ ...p, [field]: '' }));
      return;
    }
    await save({ [field]: [...std[field], value] } as Partial<CompanyStandards>);
    setNewItem((p) => ({ ...p, [field]: '' }));
  }

  async function removeItem(field: ListField, value: string) {
    if (!std) return;
    await save({ [field]: std[field].filter((s) => s !== value) } as Partial<CompanyStandards>);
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

  if (!std) {
    return (
      <div className="text-center py-16">
        <Loader2 className="h-5 w-5 animate-spin mx-auto" style={{ color: 'var(--atelier-ochre)' }} />
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto space-y-10 atelier-rise">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Company standards</h1>
        <p className="text-sm text-muted-foreground mt-1">
          A single source of truth used to score every candidate.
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

      {/* List fields */}
      {LIST_FIELDS.map(({ key, title, subtitle }) => (
        <section key={key}>
          <h3 className="atelier-display text-xl mb-1" style={{ fontWeight: 500, color: 'var(--atelier-ink)' }}>
            {title}
          </h3>
          <p className="text-[12px] italic mb-3" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
            {subtitle}
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {std[key].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 atelier-tint-ink rounded-sm text-[11.5px]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {item}
                <button
                  onClick={() => removeItem(key, item)}
                  aria-label={`Remove ${item}`}
                >
                  <X className="h-3 w-3" style={{ color: 'var(--atelier-ink-soft)' }} />
                </button>
              </span>
            ))}
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                value={newItem[key] ?? ''}
                onChange={(e) => setNewItem((p) => ({ ...p, [key]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addItem(key); } }}
                placeholder="Add…"
                className="text-[11.5px] px-2 py-1 rounded-sm w-32"
                style={{ background: 'transparent', border: '1px dashed var(--atelier-rule-strong)' }}
              />
              {newItem[key] && (
                <button
                  onClick={() => addItem(key)}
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
      ))}
    </article>
  );
}
