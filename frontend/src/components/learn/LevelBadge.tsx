import { Badge } from '@/components/ui/badge';

const LEVEL_CONFIG: Record<string, { label: string; className: string }> = {
  BEGINNER: { label: 'Beginner', className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  INTERMEDIATE: { label: 'Intermediate', className: 'bg-sky-500/10 text-sky-500 border-sky-500/20' },
  ADVANCED: { label: 'Advanced', className: 'bg-violet-500/10 text-violet-500 border-violet-500/20' },
};

export function LevelBadge({
  level,
  size = 'default',
}: {
  level: string;
  size?: 'sm' | 'default';
}) {
  const config = LEVEL_CONFIG[level] ?? { label: level, className: '' };

  return (
    <Badge className={`${config.className} font-medium ${size === 'sm' ? 'text-[10px] px-1.5 py-0' : 'text-xs'}`}>
      {config.label}
    </Badge>
  );
}
