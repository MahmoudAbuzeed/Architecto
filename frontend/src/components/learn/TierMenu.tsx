import { motion } from 'framer-motion';
import { BookOpen, Zap, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useJuice } from '@/hooks/useJuice';
import { staggerMenu, menuItem } from '@/lib/motion';

const TIERS = [
  {
    key: 'learn',
    label: 'Learn',
    subtitle: 'Guided walkthrough',
    icon: BookOpen,
    accent: 'text-emerald-500',
  },
  {
    key: 'challenge',
    label: 'Challenge',
    subtitle: 'Less hand-holding',
    icon: Zap,
    accent: 'text-amber-500',
  },
  {
    key: 'expert',
    label: 'Expert',
    subtitle: 'No hints, open-ended',
    icon: Target,
    accent: 'text-red-500',
  },
] as const;

interface TierMenuProps {
  onSelect: (tier: string) => void;
  disabled?: boolean;
  label?: string;
  variant?: 'default' | 'outline' | 'ghost';
  className?: string;
}

export function TierMenu({
  onSelect,
  disabled,
  label = 'Start',
  variant = 'outline',
  className,
}: TierMenuProps) {
  const { reduced } = useJuice();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant={variant} disabled={disabled} className={className}>
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <motion.div variants={staggerMenu} initial={reduced ? false : 'hidden'} animate="visible">
          {TIERS.map((tier) => (
            <motion.div key={tier.key} variants={menuItem}>
              <DropdownMenuItem
                onClick={() => onSelect(tier.key)}
                className="group/tier flex items-center gap-3 py-2.5 cursor-pointer"
              >
                <tier.icon
                  className={`h-4 w-4 ${tier.accent} shrink-0 transition-transform duration-200 group-hover/tier:scale-110`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{tier.label}</p>
                  <p className="text-[11px] text-muted-foreground">{tier.subtitle}</p>
                </div>
              </DropdownMenuItem>
            </motion.div>
          ))}
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
