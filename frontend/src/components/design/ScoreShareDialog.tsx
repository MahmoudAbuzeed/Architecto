import { useCallback, useMemo, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Share2, Loader2, Linkedin, Twitter } from 'lucide-react';
import type { DesignScore } from '@/types';

const APP_URL = 'https://www.archeticto.com';

interface ScoreShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  challengeTitle: string;
  score: DesignScore;
}

function letterGrade(value: number): string {
  if (value >= 9.5) return 'A+';
  if (value >= 9) return 'A';
  if (value >= 8.5) return 'A-';
  if (value >= 8) return 'B+';
  if (value >= 7) return 'B';
  if (value >= 6.5) return 'B-';
  if (value >= 6) return 'C+';
  if (value >= 5) return 'C';
  return 'D';
}

/**
 * The loop-completion moment: a shareable card for a challenge design that
 * was graded against the rubric. The captured card uses ONLY inline hex
 * styles — html2canvas can't parse TailwindCSS 4's oklch() colors, so the
 * onclone hook strips all stylesheets (same approach as CertificateCard).
 */
export function ScoreShareDialog({
  open,
  onOpenChange,
  challengeTitle,
  score,
}: ScoreShareDialogProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const met = score.rubricResults?.filter((r) => r.status === 'met').length ?? 0;
  const total = score.rubricResults?.length ?? 0;
  const grade = letterGrade(score.overallScore);

  const shareText = useMemo(
    () =>
      `I designed "${challengeTitle}" on Architecto and scored ${score.overallScore.toFixed(
        1,
      )}/10 against the challenge rubric (${met}/${total} requirements met). Think you can beat it? ${APP_URL}`,
    [challengeTitle, score.overallScore, met, total],
  );

  const html2canvasOpts = useMemo(
    () => ({
      scale: 2,
      backgroundColor: '#0f172a',
      useCORS: true,
      logging: false,
      onclone: (doc: Document) => {
        doc
          .querySelectorAll('link[rel="stylesheet"], style')
          .forEach((s) => s.remove());
      },
    }),
    [],
  );

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, html2canvasOpts);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `architecto-${challengeTitle
          .replace(/\s+/g, '-')
          .toLowerCase()}-score.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    } finally {
      setDownloading(false);
    }
  }, [challengeTitle, html2canvasOpts]);

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      await navigator
        .share({ title: 'Architecto Design Score', text: shareText })
        .catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  }, [shareText]);

  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(APP_URL)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Loop complete — you built it 🎉</DialogTitle>
          <DialogDescription>
            You learned it, built it, and got graded. Share the proof.
          </DialogDescription>
        </DialogHeader>

        {/* Captured card — inline hex styles only (see component docstring) */}
        <div
          ref={cardRef}
          style={{
            backgroundColor: '#0f172a',
            borderRadius: 12,
            padding: '28px 24px',
            color: '#f8fafc',
            fontFamily:
              "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          }}
        >
          <p
            style={{
              fontSize: 11,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: '#94a3b8',
              margin: 0,
            }}
          >
            Architecto · System Design Challenge
          </p>
          <p
            style={{
              fontSize: 20,
              fontWeight: 700,
              margin: '10px 0 18px',
              lineHeight: 1.3,
            }}
          >
            {challengeTitle}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 14,
                border: '2px solid #10b981',
                backgroundColor: 'rgba(16,185,129,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                fontWeight: 800,
                color: '#34d399',
                flexShrink: 0,
              }}
            >
              {grade}
            </div>
            <div>
              <p style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>
                {score.overallScore.toFixed(1)}
                <span style={{ fontSize: 14, fontWeight: 500, color: '#94a3b8' }}>
                  {' '}
                  / 10
                </span>
              </p>
              {total > 0 && (
                <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>
                  {met}/{total} rubric requirements met
                </p>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid rgba(148,163,184,0.25)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 11, color: '#64748b' }}>
              Graded by AI across 6 dimensions + challenge rubric
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#a78bfa' }}>
              archeticto.com
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 justify-end">
          <Button variant="outline" size="sm" asChild>
            <a href={xUrl} target="_blank" rel="noopener noreferrer">
              <Twitter className="h-3.5 w-3.5 mr-1" /> Post
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={linkedInUrl} target="_blank" rel="noopener noreferrer">
              <Linkedin className="h-3.5 w-3.5 mr-1" /> LinkedIn
            </a>
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-3.5 w-3.5 mr-1" /> Copy / Share
          </Button>
          <Button size="sm" onClick={handleDownload} disabled={downloading}>
            {downloading ? (
              <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 mr-1" />
            )}
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
