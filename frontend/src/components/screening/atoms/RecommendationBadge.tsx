import { ThumbsUp, ThumbsDown, Minus } from 'lucide-react';

type Props = {
  recommendation: string | null | undefined;
  size?: 'sm' | 'md';
};

const NORMALIZED: Record<string, { label: string; tone: 'sage' | 'ochre' | 'rust'; Icon: typeof ThumbsUp }> = {
  STRONG_YES:    { label: 'Strong Yes',  tone: 'sage',  Icon: ThumbsUp },
  YES_RECOMMEND: { label: 'Recommend',   tone: 'sage',  Icon: ThumbsUp },
  YES:           { label: 'Recommend',   tone: 'sage',  Icon: ThumbsUp },
  MAYBE:         { label: 'Maybe',       tone: 'ochre', Icon: Minus },
  NO_RECOMMEND:  { label: 'Not a Fit',   tone: 'rust',  Icon: ThumbsDown },
  NO:            { label: 'Not a Fit',   tone: 'rust',  Icon: ThumbsDown },
  STRONG_NO:     { label: 'Strong No',   tone: 'rust',  Icon: ThumbsDown },
};

export function RecommendationBadge({ recommendation, size = 'sm' }: Props) {
  if (!recommendation) return null;
  const cfg = NORMALIZED[recommendation] ?? { label: recommendation, tone: 'ochre' as const, Icon: Minus };
  const Icon = cfg.Icon;
  const sz = size === 'md' ? 'text-xs px-2.5 py-1' : 'text-[10.5px] px-2 py-0.5';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border atelier-tint-${cfg.tone} ${sz}`}
      style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.02em' }}
    >
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} strokeWidth={1.75} />
      <span className="font-medium uppercase">{cfg.label}</span>
    </span>
  );
}
