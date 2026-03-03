import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { learnService } from '@/services/learn.service';
import type { DailyChallenge } from '@/types';
import { LearnChallengePanel } from '@/components/learn/LearnChallengePanel';

const DIFFICULTY_COLORS = {
  easy: 'text-green-500',
  medium: 'text-yellow-500',
  hard: 'text-red-500',
};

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

export default function DailyChallengePage() {
  const navigate = useNavigate();
  const [daily, setDaily] = useState<DailyChallenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    learnService
      .getDailyChallenge()
      .then(setDaily)
      .catch(() => setDaily(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setCountdown(getSecondsUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading daily challenge...</p>
      </div>
    );
  }

  if (!daily) {
    return (
      <div className="max-w-xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate('/learn')} className="mb-4 gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back to Learn
        </Button>
        <div className="rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-1">No daily challenge available</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Check back later or head to Learn to explore topics.
          </p>
          <Button onClick={() => navigate('/learn')}>Go to Learn</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/learn')}
        className="mb-4 gap-1.5"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Learn
      </Button>

      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-blue-500/5 p-5 mb-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
              <Calendar className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Daily Challenge</h1>
              <p className="text-sm text-muted-foreground">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <div className="flex items-center gap-2 mt-1">
                {daily.userSolvedToday && (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Solved today!
                  </Badge>
                )}
                <span className={DIFFICULTY_COLORS[daily.challenge.difficulty as keyof typeof DIFFICULTY_COLORS]}>
                  {daily.challenge.difficulty}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Resets in</p>
            <p className="text-lg font-mono font-semibold text-purple-400">{formatCountdown(countdown)}</p>
          </div>
        </div>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <LearnChallengePanel
          challenge={daily.challenge}
          onSolved={() => {
            setDaily((prev) => (prev ? { ...prev, userSolvedToday: true } : null));
          }}
        />
      </motion.div>
    </div>
  );
}
