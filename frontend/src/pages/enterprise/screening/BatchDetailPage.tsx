import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useScreening } from './screening-context';
import { CandidateDossierCard } from '@/components/screening/CandidateDossierCard';
import { CandidateDossierDrawer } from '@/components/screening/CandidateDossierDrawer';
import { HairlineRule } from '@/components/screening/atoms/HairlineRule';
import { screeningService, type ScreeningBatch } from '@/services/screening.service';
import { tokenStorage } from '@/lib/tokenStorage';
import { ChevronLeft, Upload, Loader2, Play, Sparkles, Calendar } from 'lucide-react';

export default function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ctx = useScreening();
  const { setCandidates: setCtxCandidates, candidates: ctxCandidates } = ctx;
  const [batch, setBatch] = useState<ScreeningBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!ctx.teamId || !id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const b = await screeningService.getBatch(ctx.teamId!, id);
        if (!cancelled) setBatch(b);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [ctx.teamId, id]);

  // Mirror batch candidates into the workspace ctx so the dossier drawer
  // (which resolves candidates from ctx.candidates) can find them.
  useEffect(() => {
    const list = batch?.candidates;
    if (!list) return;
    const ids = new Set(list.map((c) => c.id));
    setCtxCandidates((prev) => [...prev.filter((c) => !ids.has(c.id)), ...list]);
  }, [batch?.candidates, setCtxCandidates]);

  // Reflect drawer-induced updates (which only touch ctx.candidates) back
  // into local batch state so the card list stays in sync.
  useEffect(() => {
    setBatch((b) => {
      if (!b?.candidates) return b;
      let changed = false;
      const next = b.candidates.map((c) => {
        const fromCtx = ctxCandidates.find((x) => x.id === c.id);
        if (fromCtx && fromCtx !== c) { changed = true; return fromCtx; }
        return c;
      });
      return changed ? { ...b, candidates: next } : b;
    });
  }, [ctxCandidates]);

  async function handleUpload() {
    if (!ctx.teamId || !batch || !files) return;
    setUploading(true);
    try {
      const token = tokenStorage.getAccessToken() ?? '';
      const data: Array<{ candidateName: string; candidateEmail: string; cvUrl: string }> = [];
      for (const f of Array.from(files)) {
        const res = await fetch('/api/upload/cv', {
          method: 'POST',
          headers: { 'Content-Type': f.type, Authorization: `Bearer ${token}` },
          body: f,
        });
        if (res.ok) {
          const { url } = (await res.json()) as { url: string };
          const name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
          data.push({ candidateName: name, candidateEmail: '', cvUrl: url });
        }
      }
      if (data.length > 0) {
        await screeningService.addBatchCandidates(ctx.teamId, batch.id, data);
        const updated = await screeningService.getBatch(ctx.teamId, batch.id);
        setBatch(updated);
        ctx.setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, _count: { candidates: updated.candidates?.length ?? 0 } } : b)));
      }
      setFiles(null);
    } finally {
      setUploading(false);
    }
  }

  async function handleStart() {
    if (!ctx.teamId || !batch) return;
    setSubmitting(true);
    try {
      const updated = await screeningService.startBatch(ctx.teamId, batch.id);
      setBatch(updated);
      ctx.setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b)));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEvaluate() {
    if (!ctx.teamId || !batch) return;
    setSubmitting(true);
    try {
      const updated = await screeningService.evaluateBatch(ctx.teamId, batch.id);
      setBatch(updated);
      ctx.setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b)));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />;
  }

  if (!batch) {
    return (
      <div className="text-center py-16">
        <p className="atelier-display italic text-xl" style={{ color: 'var(--atelier-ink-soft)' }}>
          Batch not found.
        </p>
        <Link to="/enterprise/screening/batches" className="atelier-link text-sm mt-3 inline-block" style={{ color: 'var(--atelier-ochre)' }}>
          Back to batches
        </Link>
      </div>
    );
  }

  const isDraftOrCvReview = batch.status === 'DRAFT' || batch.status === 'CV_REVIEW';

  return (
    <article className="space-y-8">
      <Link
        to="/enterprise/screening/batches"
        className="atelier-link inline-flex items-center gap-1 text-[12px]"
        style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-sans)' }}
      >
        <ChevronLeft className="h-3 w-3" /> Back to batches
      </Link>

      <header className="atelier-rise">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Batch · {batch.status}
        </p>
        <h1 className="text-2xl font-bold tracking-tight mt-1">{batch.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {batch.blueprint?.role} · {batch.blueprint?.industry}
          {batch.deadline && (
            <>
              <span className="mx-2">·</span>
              <Calendar className="inline h-3 w-3 mr-1" />
              {new Date(batch.deadline).toLocaleDateString()}
            </>
          )}
        </p>

        <div className="flex items-center gap-2 mt-4">
          {batch.status === 'CV_REVIEW' && (
            <button
              onClick={handleStart}
              disabled={submitting}
              className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5"
            >
              {submitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
              Start interviews
            </button>
          )}
          {batch.status === 'INTERVIEWING' && (
            <button
              onClick={handleEvaluate}
              disabled={submitting}
              className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5"
            >
              {submitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              Evaluate batch
            </button>
          )}
        </div>
      </header>

      <HairlineRule />

      {/* Bulk upload */}
      {isDraftOrCvReview && (
        <section className="atelier-rise" style={{ animationDelay: '60ms' }}>
          <h2 className="text-lg font-semibold mb-3">
            Bulk CV upload
          </h2>
          <div className="flex items-center gap-3 flex-wrap">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="text-sm"
            />
            <button
              onClick={handleUpload}
              disabled={uploading || !files || files.length === 0}
              className="atelier-btn-ochre px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
              Upload {files ? `${files.length} CV${files.length === 1 ? '' : 's'}` : ''}
            </button>
          </div>
        </section>
      )}

      {/* Candidate list */}
      <section className="atelier-rise" style={{ animationDelay: '120ms' }}>
        <h2 className="text-lg font-semibold mb-3">
          Candidates ({batch.candidates?.length ?? 0})
        </h2>
        {!batch.candidates || batch.candidates.length === 0 ? (
          <p className="italic text-sm" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
            No candidates in this batch yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {batch.candidates.map((cand, idx) => (
              <li key={cand.id}>
                <CandidateDossierCard
                  candidate={cand}
                  index={idx}
                  variant="compact"
                  onUpdate={(updated) => setBatch((b) => b ? { ...b, candidates: b.candidates?.map((c) => c.id === updated.id ? { ...c, ...updated } : c) } : b)}
                  onDelete={(id) => setBatch((b) => b ? { ...b, candidates: b.candidates?.filter((c) => c.id !== id) } : b)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <CandidateDossierDrawer />
    </article>
  );
}
