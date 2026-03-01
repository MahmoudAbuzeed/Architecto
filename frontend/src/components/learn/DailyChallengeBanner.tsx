import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Code2, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { learnService } from '@/services/learn.service';
import type { DailyChallenge } from '@/types';
import { LearnChallengePanel } from './LearnChallengePanel';

const DIFFICULTY_COLORS = {
  easy: 'text-green-500',
  medium: 'text-yellow-500',
  hard: 'text-red-500',
};

// How many seconds until midnight
function getSecondsUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.floor((midnight.getTime() - now.getTime()) / 1000);
}

function formatCountdown(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function DailyChallengeBanner() {
  const [daily, setDaily] = useState<DailyChallenge | null>(null);
  const [open, setOpen] = useState(false);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    learnService.getDailyChallenge().then(setDaily).catch(() => {});
    const interval = setInterval(() => setCountdown(getSecondsUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!daily) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-blue-500/5 p-4 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
            <Calendar className="h-5 w-5 text-purple-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">Daily Challenge</p>
              {daily.userSolvedToday && (
                <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Solved!
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {daily.challenge.title} •{' '}
              <span className={DIFFICULTY_COLORS[daily.challenge.difficulty as keyof typeof DIFFICULTY_COLORS]}>
                {daily.challenge.difficulty}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">Resets in</p>
            <p className="text-xs font-mono font-semibold text-purple-400">{formatCountdown(countdown)}</p>
          </div>
          <Button
            size="sm"
            variant={daily.userSolvedToday ? 'outline' : 'default'}
            onClick={() => setOpen(true)}
            className="gap-1.5 whitespace-nowrap"
          >
            <Code2 className="h-3.5 w-3.5" />
            {daily.userSolvedToday ? 'View' : 'Solve'} <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </motion.div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-500" />
              Daily Challenge — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </DialogTitle>
          </DialogHeader>
          <LearnChallengePanel
            challenge={daily.challenge}
            onSolved={() => {
              setDaily((prev) => prev ? { ...prev, userSolvedToday: true } : null);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
