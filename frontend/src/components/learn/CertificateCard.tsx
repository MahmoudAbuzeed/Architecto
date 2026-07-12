import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { Download, Share2, Loader2, CheckCircle2, CloudUpload, PenTool, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCategoriesStore } from '@/store/categories.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { learnService, type SuggestedChallenge } from '@/services/learn.service';
import { chatService } from '@/services/chat.service';
import { buildChallengeSeedPrompt } from '@/lib/challenge';
import { tokenStorage } from '@/lib/tokenStorage';

export interface CertificateData {
  userName: string;
  topicTitle: string;
  topicSlug: string;
  category: string;
  completedAt: string;
  xpEarned: number;
  performanceRating?: number;
  topicsCompleted?: number;
  keyTakeaways?: string[];
  strengths?: string[];
}

const CATEGORY_ACCENT: Record<string, string> = {
  SYSTEM_DESIGN: '#6366f1',
  PROBLEM_SOLVING: '#f59e0b',
  DATA_STRUCTURES: '#3b82f6',
  DESIGN_PATTERNS: '#8b5cf6',
  DEVOPS: '#10b981',
  FRONTEND: '#f97316',
  BACKEND: '#6366f1',
  MOBILE: '#ec4899',
  AI_ML: '#14b8a6',
  SECURITY: '#ef4444',
  DATA_ENGINEERING: '#22c55e',
  IOS_DEVELOPMENT: '#0ea5e9',
  ANDROID_DEVELOPMENT: '#22c55e',
  MICROSERVICES: '#6366f1',
  TESTING: '#8b5cf6',
  CROSS_PLATFORM: '#ec4899',
};

const RATING_LABELS: Record<number, string> = {
  1: 'Participant',
  2: 'Competent',
  3: 'Proficient',
  4: 'Distinguished',
  5: 'Outstanding',
};

function generateCertId(category: string, date: string): string {
  const catCode = category.replace(/_/g, '').slice(0, 3).toUpperCase();
  const ts = Math.floor(new Date(date).getTime() / 1000).toString(16).toUpperCase();
  return `ARC-${catCode}-${ts}`;
}

interface CertificateCardProps {
  data: CertificateData;
  className?: string;
  autoSave?: boolean;
}

async function uploadCertificateToS3(blob: Blob): Promise<string> {
  const token = tokenStorage.getAccessToken() ?? '';
  const res = await fetch('/api/upload/certificate', {
    method: 'POST',
    headers: {
      'Content-Type': 'image/png',
      Authorization: `Bearer ${token}`,
    },
    body: blob,
  });
  if (!res.ok) throw new Error('Upload failed');
  const json = await res.json() as { url: string };
  return json.url;
}

async function saveCertificateMetadata(data: {
  topicSlug: string;
  topicTitle: string;
  category: string;
  imageUrl: string;
  certId: string;
  xpEarned: number;
  performanceRating?: number;
}): Promise<void> {
  const token = tokenStorage.getAccessToken() ?? '';
  const res = await fetch('/api/learn/certificates', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save certificate');
}

export function CertificateCard({ data, className, autoSave = true }: CertificateCardProps) {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const navigate = useNavigate();
  const learnEnabled = useFeatureFlagStore((s) => s.isEnabled('learn'));
  const certRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [suggestedChallenge, setSuggestedChallenge] = useState<SuggestedChallenge | null>(null);
  const [launching, setLaunching] = useState(false);
  const hasSavedRef = useRef(false);

  // Scale certificate to fit container width
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const updateScale = () => {
      const scale = Math.min(1, wrapper.clientWidth / 960);
      wrapper.style.setProperty('--cert-scale', String(scale));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);
  const accent = CATEGORY_ACCENT[data.category] ?? '#6366f1';
  const categoryLabel = categoryLabels[data.category] ?? data.category;
  // AI-supplied ratings can be fractional or out of range (seen: 8.4).
  // Clamp to an integer 1–5 so the star row's String.repeat(5 - rating)
  // never receives a negative count (RangeError crashes the card).
  const rating = Math.min(5, Math.max(1, Math.round(data.performanceRating ?? 4)));
  const ratingLabel = RATING_LABELS[rating] ?? 'Proficient';
  const certId = generateCertId(data.category, data.completedAt);
  const dateStr = new Date(data.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // html2canvas options — strip oklch() stylesheets from TailwindCSS 4
  // since the certificate uses only inline hex styles
  // Memoized to avoid dependency churn in useEffect/useCallback
  const html2canvasOpts = useMemo(() => ({
    scale: 2,
    backgroundColor: '#fdfbf7',
    useCORS: true,
    logging: false,
    onclone: (doc: Document) => {
      doc.querySelectorAll('link[rel="stylesheet"], style').forEach((s) => s.remove());
    },
  }), []);

  // Auto-save certificate to S3 when component mounts
  useEffect(() => {
    if (!autoSave || hasSavedRef.current || !certRef.current) return;
    hasSavedRef.current = true;

    const timer = setTimeout(async () => {
      if (!certRef.current) return;
      setSaveStatus('saving');
      try {
        const canvas = await html2canvas(certRef.current, html2canvasOpts);
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No blob'))), 'image/png');
        });
        const imageUrl = await uploadCertificateToS3(blob);
        await saveCertificateMetadata({
          topicSlug: data.topicSlug,
          topicTitle: data.topicTitle,
          category: data.category,
          imageUrl,
          certId,
          xpEarned: data.xpEarned,
          performanceRating: rating,
        });
        // Mark topic complete so LearnerProfile + career path progress update.
        // The response carries a matching design challenge (Learn → Design bridge).
        const result = await learnService
          .completeTopic(data.topicSlug, data.xpEarned, data.category)
          .catch(() => null);
        if (result?.suggestedChallenge) {
          setSuggestedChallenge(result.suggestedChallenge);
        }
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 500); // Small delay to ensure DOM is fully painted

    return () => clearTimeout(timer);
  }, [autoSave, data, certId, html2canvasOpts, rating]);

  const handleDownload = useCallback(async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, html2canvasOpts);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `architecto-certificate-${data.topicTitle.replace(/\s+/g, '-').toLowerCase()}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    } finally {
      setDownloading(false);
    }
  }, [data.topicTitle, html2canvasOpts]);

  // Learn → Design bridge: launch a Design session pre-seeded with the
  // suggested challenge so the learner immediately builds what they learned.
  const handlePracticeChallenge = useCallback(async () => {
    if (!suggestedChallenge || launching) return;
    setLaunching(true);
    try {
      // Fold the rubric into the seed message so the AI architect explicitly
      // covers every requirement the learner will be evaluated on.
      const seedMessage = buildChallengeSeedPrompt(suggestedChallenge);
      const { sessionId } = await chatService.createSession(
        suggestedChallenge.title,
        seedMessage,
        undefined,
        'DESIGN',
        undefined,
        { topicSlug: data.topicSlug, difficultyTier: suggestedChallenge.difficultyTier },
      );
      navigate(`/session/${sessionId}`);
    } catch {
      setLaunching(false);
    }
  }, [suggestedChallenge, launching, data.topicSlug, navigate]);

  const handleShare = useCallback(async () => {
    const shareText = `🏆 I earned a Certificate of Completion for "${data.topicTitle}" in ${categoryLabel} on Architecto!\n\n⭐ Performance: ${ratingLabel}\n⚡ +${data.xpEarned} XP earned\n📜 Certificate ID: ${certId}\n\nLevel up your engineering skills at archeticto.com`;
    if (navigator.share) {
      await navigator.share({ title: 'Architecto Certificate', text: shareText }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  }, [data, categoryLabel, ratingLabel, certId]);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Scaled wrapper — shrinks 960px certificate to fit container without horizontal scroll.
          The inner div stays 960×680 for crisp html2canvas capture at 2x. */}
      <div ref={wrapperRef} style={{ width: '100%', maxWidth: 960, aspectRatio: '960/680', position: 'relative' }}>
        <div
          ref={certRef}
          style={{
            width: 960,
            height: 680,
            background: '#fdfbf7',
            position: 'absolute',
            top: 0,
            left: 0,
            transformOrigin: 'top left',
            transform: 'scale(var(--cert-scale, 1))',
            overflow: 'hidden',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
        {/* Outer gold border */}
        <div
          style={{
            position: 'absolute',
            inset: 12,
            border: '3px solid #c9a84c',
            borderRadius: 4,
          }}
        />
        {/* Inner border */}
        <div
          style={{
            position: 'absolute',
            inset: 20,
            border: '1px solid #d4b966',
            borderRadius: 2,
          }}
        />

        {/* Corner ornaments */}
        {[
          { top: 16, left: 16 },
          { top: 16, right: 16 },
          { bottom: 16, left: 16 },
          { bottom: 16, right: 16 },
        ].map((pos, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              ...pos,
              width: 28,
              height: 28,
              border: '2px solid #c9a84c',
              borderRadius: '50%',
              opacity: 0.6,
            } as React.CSSProperties}
          />
        ))}

        {/* Subtle watermark */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 180,
            fontWeight: 700,
            color: 'rgba(0,0,0,0.02)',
            letterSpacing: 20,
            fontFamily: 'Georgia, serif',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        >
          A
        </div>

        {/* Content */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '40px 60px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            height: '100%',
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 6,
                textTransform: 'uppercase',
                color: accent,
                fontFamily: 'system-ui, sans-serif',
                marginBottom: 4,
              }}
            >
              Architecto
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 400,
                letterSpacing: 8,
                textTransform: 'uppercase',
                color: '#1a1a1a',
                marginBottom: 2,
              }}
            >
              Certificate
            </div>
            <div
              style={{
                fontSize: 13,
                letterSpacing: 5,
                textTransform: 'uppercase',
                color: '#666',
              }}
            >
              of Completion
            </div>
            {/* Decorative line */}
            <div
              style={{
                width: 120,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                margin: '12px auto 0',
              }}
            />
          </div>

          {/* Body */}
          <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, marginTop: -8 }}>
            <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>
              This is to certify that
            </div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 700,
                color: '#1a1a1a',
                lineHeight: 1.2,
                borderBottom: `2px solid ${accent}`,
                display: 'inline-block',
                paddingBottom: 4,
                margin: '0 auto',
                maxWidth: 700,
              }}
            >
              {data.userName}
            </div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 12 }}>
              has successfully completed the course
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: accent,
                lineHeight: 1.3,
                marginTop: 4,
                maxWidth: 700,
              }}
            >
              {data.topicTitle}
            </div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 6 }}>
              in the <strong style={{ color: '#444' }}>{categoryLabel}</strong> learning track
            </div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>
              demonstrating proficiency at the{' '}
              <strong style={{ color: accent }}>{ratingLabel}</strong> level
            </div>

            {/* Stars */}
            <div style={{ marginTop: 12, fontSize: 20, letterSpacing: 4, color: '#c9a84c' }}>
              {'★'.repeat(rating)}
              {'☆'.repeat(5 - rating)}
            </div>

          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              width: '100%',
              borderTop: '1px solid #e5e0d5',
              paddingTop: 16,
              marginTop: 8,
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  color: '#aaa',
                  fontFamily: 'system-ui, sans-serif',
                  marginBottom: 2,
                }}
              >
                Date of Completion
              </div>
              <div style={{ fontSize: 13, color: '#444' }}>{dateStr}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  color: '#aaa',
                  fontFamily: 'system-ui, sans-serif',
                  marginBottom: 2,
                }}
              >
                Certificate ID
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: '#666',
                  fontFamily: '"Courier New", monospace',
                  letterSpacing: 1,
                }}
              >
                {certId}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  color: '#aaa',
                  fontFamily: 'system-ui, sans-serif',
                  marginBottom: 2,
                }}
              >
                XP Earned
              </div>
              <div style={{ fontSize: 13, color: accent, fontWeight: 700 }}>+{data.xpEarned} XP</div>
            </div>
          </div>

          {/* Bottom branding */}
          <div
            style={{
              textAlign: 'center',
              marginTop: 10,
              fontSize: 9,
              color: '#bbb',
              fontFamily: 'system-ui, sans-serif',
              letterSpacing: 2,
            }}
          >
            archeticto.com · Verified Digital Certificate
          </div>
        </div>
        </div>
      </div>

      {/* Save status */}
      {saveStatus !== 'idle' && (
        <div className={cn(
          'flex items-center gap-1.5 text-xs px-2 py-1 rounded',
          saveStatus === 'saving' && 'text-muted-foreground',
          saveStatus === 'saved' && 'text-emerald-600',
          saveStatus === 'error' && 'text-destructive',
        )}>
          {saveStatus === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /> Saving to profile...</>}
          {saveStatus === 'saved' && <><CheckCircle2 className="h-3 w-3" /> Saved to your profile</>}
          {saveStatus === 'error' && <><CloudUpload className="h-3 w-3" /> Could not save — download manually</>}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-2 text-xs h-9"
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          {downloading ? 'Generating...' : 'Download PNG'}
        </Button>
        <Button size="sm" className="flex-1 gap-2 text-xs h-9" onClick={handleShare}>
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      </div>

      {/* Learn → Design bridge: practice what you just learned by designing a real system */}
      {learnEnabled && suggestedChallenge && (
        <div className="rounded-xl border bg-gradient-to-br from-primary/5 to-violet-500/5 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <PenTool className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Practice this — design a real system</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Put it to work: {suggestedChallenge.title}.
              </p>
            </div>
          </div>
          {suggestedChallenge.rubric?.length > 0 && (
            <div className="mt-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                You'll be evaluated on
              </p>
              <ul className="mt-1.5 space-y-1">
                {suggestedChallenge.rubric.slice(0, 3).map((req) => (
                  <li key={req} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-primary/70" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button
            size="sm"
            className="mt-3 w-full gap-2 text-xs h-9"
            onClick={handlePracticeChallenge}
            disabled={launching}
          >
            {launching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5" />
            )}
            {launching ? 'Opening designer…' : 'Start the design challenge'}
          </Button>
        </div>
      )}
    </div>
  );
}
