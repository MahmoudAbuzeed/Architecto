import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Download, Share2, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CATEGORY_LABELS } from '@/lib/learn-categories';

export interface CertificateData {
  userName: string;
  topicTitle: string;
  category: string;
  completedAt: string;
  xpEarned: number;
  performanceRating?: number;
  topicsCompleted?: number;
}

const CATEGORY_COLORS: Record<string, { from: string; to: string; accent: string }> = {
  SYSTEM_DESIGN:    { from: '#6366f1', to: '#8b5cf6', accent: '#a78bfa' },
  PROBLEM_SOLVING:  { from: '#f59e0b', to: '#ef4444', accent: '#fcd34d' },
  DATA_STRUCTURES:  { from: '#3b82f6', to: '#06b6d4', accent: '#93c5fd' },
  DESIGN_PATTERNS:  { from: '#8b5cf6', to: '#ec4899', accent: '#d8b4fe' },
  DEVOPS:           { from: '#10b981', to: '#0ea5e9', accent: '#6ee7b7' },
  FRONTEND:         { from: '#f97316', to: '#f59e0b', accent: '#fed7aa' },
  BACKEND:          { from: '#6366f1', to: '#3b82f6', accent: '#a5b4fc' },
  MOBILE:           { from: '#ec4899', to: '#8b5cf6', accent: '#f9a8d4' },
  AI_ML:            { from: '#14b8a6', to: '#6366f1', accent: '#99f6e4' },
  SECURITY:         { from: '#ef4444', to: '#f97316', accent: '#fca5a5' },
  DATA_ENGINEERING: { from: '#22c55e', to: '#0ea5e9', accent: '#86efac' },
};

const STARS = ['☆', '★', '★★', '★★★', '★★★★', '★★★★★'];

interface CertificateCardProps {
  data: CertificateData;
  className?: string;
}

export function CertificateCard({ data, className }: CertificateCardProps) {
  const colors = CATEGORY_COLORS[data.category] ?? CATEGORY_COLORS.SYSTEM_DESIGN;
  const categoryLabel = CATEGORY_LABELS[data.category] ?? data.category;
  const dateStr = new Date(data.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const stars = STARS[data.performanceRating ?? 4] ?? '★★★★';

  const handleDownload = useCallback(() => {
    // Generate a simple text certificate as a downloadable markdown file
    const text = [
      `# Architecto Certificate of Completion`,
      ``,
      `**Awarded to:** ${data.userName}`,
      `**Topic:** ${data.topicTitle}`,
      `**Track:** ${categoryLabel}`,
      `**XP Earned:** +${data.xpEarned}`,
      `**Completed:** ${dateStr}`,
      data.performanceRating ? `**Performance:** ${stars}` : '',
      ``,
      `Verified at architecto.com`,
    ].filter((l) => l !== undefined).join('\n');
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `architecto-certificate-${data.topicTitle.replace(/\s+/g, '-').toLowerCase()}.md`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [data, categoryLabel, dateStr, stars]);

  const handleShare = useCallback(async () => {
    const shareText = `🏆 I just completed "${data.topicTitle}" on Architecto! +${data.xpEarned} XP earned. Join me and level up your engineering skills! 🚀 https://architecto.com`;
    if (navigator.share) {
      await navigator.share({ title: 'Architecto Certificate', text: shareText }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
  }, [data]);

  return (
    <div className={cn('space-y-3', className)}>
      {/* Certificate Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
        style={{
          background: `linear-gradient(135deg, ${colors.from}dd 0%, ${colors.to}dd 100%)`,
          minHeight: 200,
        }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-10" style={{ background: colors.accent }} />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full opacity-10" style={{ background: colors.accent }} />

        {/* Border glow */}
        <div className="absolute inset-0 rounded-2xl ring-1 ring-white/20" />

        <div className="relative z-10 p-6 text-white">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Award className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">Architecto</p>
                <p className="text-xs font-bold text-white/90">Certificate of Completion</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/60">{dateStr}</p>
              {data.performanceRating && (
                <p className="text-xs text-yellow-300 font-medium">{stars}</p>
              )}
            </div>
          </div>

          {/* Main content */}
          <div className="mb-4">
            <p className="text-xs text-white/70 mb-1">This certifies that</p>
            <p className="text-2xl font-bold text-white drop-shadow mb-1">{data.userName}</p>
            <p className="text-xs text-white/70">has successfully completed</p>
            <p className="text-lg font-bold text-white mt-1 leading-tight">{data.topicTitle}</p>
          </div>

          {/* Footer stats */}
          <div className="flex items-end justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white/15 backdrop-blur-sm px-3 py-1.5">
                <p className="text-[10px] text-white/60 uppercase tracking-wide">Track</p>
                <p className="text-xs font-bold text-white">{categoryLabel}</p>
              </div>
              <div className="rounded-lg bg-white/15 backdrop-blur-sm px-3 py-1.5">
                <p className="text-[10px] text-white/60 uppercase tracking-wide">XP Earned</p>
                <p className="text-xs font-bold text-yellow-300">+{data.xpEarned}</p>
              </div>
              {data.topicsCompleted !== undefined && (
                <div className="rounded-lg bg-white/15 backdrop-blur-sm px-3 py-1.5">
                  <p className="text-[10px] text-white/60 uppercase tracking-wide">Topics</p>
                  <p className="text-xs font-bold text-white">{data.topicsCompleted}</p>
                </div>
              )}
            </div>
            <div className="text-right opacity-60">
              <p className="text-[9px] text-white/50 font-mono">architecto.com</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-2 text-xs h-8"
          onClick={handleDownload}
        >
          <Download className="h-3.5 w-3.5" />
          Download PNG
        </Button>
        <Button
          size="sm"
          className="flex-1 gap-2 text-xs h-8"
          onClick={handleShare}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      </div>
    </div>
  );
}
