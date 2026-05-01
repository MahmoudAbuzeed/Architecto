import type { LucideIcon } from 'lucide-react';

type Props = {
  Icon: LucideIcon;
  value: number | string;
  label: string;
  tone?: 'ink' | 'ochre' | 'sage' | 'rust';
};

export function IconStat({ Icon, value, label, tone = 'ink' }: Props) {
  return (
    <div
      className="flex flex-col items-start gap-1 px-3 py-2.5"
      style={{
        background: 'var(--atelier-parchment-2)',
        border: '1px solid var(--atelier-rule)',
        borderRadius: 2,
      }}
    >
      <div className="flex items-center gap-1.5">
        <Icon
          className="h-3.5 w-3.5"
          strokeWidth={1.5}
          style={{ color: `var(--atelier-${tone})` }}
        />
        <span
          className="atelier-smallcaps text-[10px]"
          style={{ color: 'var(--atelier-ink-soft)' }}
        >
          {label}
        </span>
      </div>
      <span
        className="atelier-numeric text-base"
        style={{ color: `var(--atelier-${tone})`, fontWeight: 500 }}
      >
        {value}
      </span>
    </div>
  );
}
