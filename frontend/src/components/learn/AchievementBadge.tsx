import { motion } from 'framer-motion';
import type { AchievementWithStatus } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AchievementBadgeProps {
  achievement: AchievementWithStatus;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 text-xl',
  md: 'w-14 h-14 text-2xl',
  lg: 'w-20 h-20 text-4xl',
};

export function AchievementBadge({ achievement, size = 'md' }: AchievementBadgeProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div className={`${SIZE_CLASSES[size]} rounded-full border-2 flex items-center justify-center ${achievement.unlocked ? 'border-yellow-500/40 bg-yellow-500/10' : 'border-muted-foreground/20 bg-muted/30 grayscale opacity-40'}`}>
              <span>{achievement.icon}</span>
            </div>
            {size === 'lg' && (
              <p className="text-xs font-medium text-center max-w-[80px] leading-tight">{achievement.title}</p>
            )}
          </motion.div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[200px]">
          <p className="font-semibold text-sm">{achievement.icon} {achievement.title}</p>
          <p className="text-xs text-muted-foreground">{achievement.description}</p>
          {achievement.xpReward > 0 && <p className="text-xs text-yellow-500 mt-1">+{achievement.xpReward} XP on unlock</p>}
          {achievement.unlocked && achievement.unlockedAt && (
            <p className="text-xs text-green-500 mt-1">Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}</p>
          )}
          {!achievement.unlocked && <p className="text-xs text-muted-foreground/60 mt-1 italic">Not yet unlocked</p>}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function AchievementToast({ achievement, onClose }: { achievement: AchievementWithStatus; onClose?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className="fixed bottom-6 right-6 z-50 bg-card border border-yellow-500/30 rounded-xl p-4 shadow-xl flex items-center gap-3 max-w-sm"
      onClick={onClose}
    >
      <div className="w-12 h-12 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-2xl">
        {achievement.icon}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <p className="font-bold text-sm">Achievement Unlocked!</p>
          <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 text-xs">New</Badge>
        </div>
        <p className="text-sm font-semibold text-primary">{achievement.title}</p>
        <p className="text-xs text-muted-foreground">{achievement.description}</p>
        {achievement.xpReward > 0 && (
          <p className="text-xs text-yellow-500 font-medium">+{achievement.xpReward} XP</p>
        )}
      </div>
    </motion.div>
  );
}
