import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { learnService } from '@/services/learn.service';
import type { AllCategoryDailyChallenges } from '@/types';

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
  const navigate = useNavigate();
  const [dailyData, setDailyData] = useState<AllCategoryDailyChallenges | null>(null);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    learnService.getAllDailyChallenges().then(setDailyData).catch(() => {});
    const interval = setInterval(() => setCountdown(getSecondsUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!dailyData || !dailyData.challenges.length) return null;

  const total = dailyData.challenges.length;
  const solved = dailyData.challenges.filter((c) => c.userSolvedToday).length;
  const allSolved = solved === total;

  return (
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
            <p className="font-semibold text-sm">Daily Challenges</p>
            <Badge variant="outline" className="text-xs">
              {solved}/{total} done
            </Badge>
            {allSolved && (
              <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                <CheckCircle2 className="h-3 w-3 mr-1" /> All complete!
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {allSolved
              ? 'Great work across all your categories!'
              : `${total - solved} remaining across your enrolled categories`}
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
          variant={allSolved ? 'outline' : 'default'}
          onClick={() => navigate('/learn/daily')}
          className="gap-1.5 whitespace-nowrap"
        >
          {allSolved ? 'Review' : 'Go!'} <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
