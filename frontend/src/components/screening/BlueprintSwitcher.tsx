import { useState } from 'react';
import { useTriageStore } from '@/store/screening-triage.store';
import { ChevronDown, Plus, FileText } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import type { InterviewBlueprint } from '@/services/screening.service';

type Props = {
  blueprints: InterviewBlueprint[];
  onCreateNew: () => void;
};

export function BlueprintSwitcher({ blueprints, onCreateNew }: Props) {
  const [open, setOpen] = useState(false);
  const blueprintFilter = useTriageStore((s) => s.blueprintFilter);
  const setBlueprintFilter = useTriageStore((s) => s.setBlueprintFilter);

  const active = blueprints.find((bp) => bp.id === blueprintFilter);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="w-full flex items-center justify-between px-3 py-2 rounded-sm text-left transition-colors"
          style={{
            border: '1px solid var(--atelier-rule-strong)',
            background: 'var(--atelier-parchment)',
            color: 'var(--atelier-ink)',
          }}
        >
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <FileText className="h-3.5 w-3.5 mt-0.5 shrink-0" strokeWidth={1.75} style={{ color: 'var(--atelier-ochre)' }} />
            <div className="min-w-0">
              <p
                className="atelier-smallcaps text-[10px]"
                style={{ color: 'var(--atelier-ink-soft)' }}
              >
                Blueprint
              </p>
              <p className="text-sm atelier-display truncate" style={{ fontWeight: 500 }}>
                {active ? active.title : 'All blueprints'}
              </p>
            </div>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} style={{ color: 'var(--atelier-ink-soft)' }} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="screening-revamp w-64"
        align="start"
        style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
      >
        <DropdownMenuLabel className="atelier-smallcaps text-[10.5px]" style={{ color: 'var(--atelier-ink-soft)' }}>
          Scope to
        </DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setBlueprintFilter(null)}>
          <span className={blueprintFilter === null ? 'atelier-display' : ''}>All blueprints</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {blueprints.length === 0 ? (
          <p className="text-xs italic px-2 py-1" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
            No blueprints yet.
          </p>
        ) : blueprints.map((bp) => (
          <DropdownMenuItem
            key={bp.id}
            onClick={() => setBlueprintFilter(bp.id)}
            className="flex flex-col items-start gap-0.5"
          >
            <span
              className={`atelier-display text-sm ${blueprintFilter === bp.id ? '' : ''}`}
              style={{ fontWeight: blueprintFilter === bp.id ? 600 : 500, color: blueprintFilter === bp.id ? 'var(--atelier-ochre)' : 'var(--atelier-ink)' }}
            >
              {bp.title}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--atelier-ink-soft)' }}>
              {bp.role} · {bp.industry}
              {bp.track?.label && (
                <>
                  {' · '}
                  <span style={{ color: 'var(--atelier-ochre)' }}>{bp.track.label}</span>
                </>
              )}
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onCreateNew} className="gap-2" style={{ color: 'var(--atelier-ochre)' }}>
          <Plus className="h-3.5 w-3.5" />
          <span className="atelier-display" style={{ fontWeight: 500 }}>New blueprint</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
