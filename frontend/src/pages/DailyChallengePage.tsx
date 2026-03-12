import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowLeft, CheckCircle2, Loader2, Code2, HelpCircle, Lightbulb, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { learnService } from '@/services/learn.service';
import { useCategoriesStore } from '@/store/categories.store';
import type { AllCategoryDailyChallenges, CategoryDailyChallenge } from '@/types';

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'text-green-500 bg-green-500/10 border-green-500/20',
  medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
  hard: 'text-red-500 bg-red-500/10 border-red-500/20',
};

const CHALLENGE_TYPE_CONFIG: Record<string, { icon: typeof Code2; label: string; color: string }> = {
  CODING: { icon: Code2, label: 'Coding', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
  QUIZ: { icon: HelpCircle, label: 'Quiz', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
  SCENARIO: { icon: Lightbulb, label: 'Scenario', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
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

function getChallengeTitle(c: CategoryDailyChallenge): string {
  if (c.challengeType === 'CODING' && c.challenge) return c.challenge.title;
  if (c.quizContent) return c.quizContent.title;
  return 'Daily Challenge';
}

function getChallengeDifficulty(c: CategoryDailyChallenge): string {
  if (c.challengeType === 'CODING' && c.challenge) return c.challenge.difficulty;
  if (c.quizContent) return c.quizContent.difficulty;
  return 'medium';
}

export default function DailyChallengePage() {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const navigate = useNavigate();
  const [dailyData, setDailyData] = useState<AllCategoryDailyChallenges | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    learnService
      .getAllDailyChallenges()
      .then(setDailyData)
      .catch(() => setDailyData(null))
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
        <p className="text-sm text-muted-foreground">Loading daily challenges...</p>
      </div>
    );
  }

  if (!dailyData || !dailyData.challenges.length) {
    return (
      <div className="max-w-xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate('/learn')} className="mb-4 gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back to Learn
        </Button>
        <div className="rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-1">No daily challenges available</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Enroll in a learning category first to get daily challenges.
          </p>
          <Button onClick={() => navigate('/learn')}>Go to Learn</Button>
        </div>
      </div>
    );
  }

  const total = dailyData.challenges.length;
  const solved = dailyData.challenges.filter((c) => c.userSolvedToday).length;

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/learn')} className="mb-4 gap-1.5">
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
              <h1 className="text-xl font-bold">Daily Challenges</h1>
              <p className="text-sm text-muted-foreground">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {solved}/{total} completed
                </Badge>
                {solved === total && (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> All done!
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Resets in</p>
            <p className="text-lg font-mono font-semibold text-purple-400">{formatCountdown(countdown)}</p>
          </div>
        </div>
      </motion.header>

      <div className="grid gap-3 sm:grid-cols-2">
        {dailyData.challenges.map((challenge, i) => {
          const typeConfig = CHALLENGE_TYPE_CONFIG[challenge.challengeType] ?? CHALLENGE_TYPE_CONFIG.QUIZ;
          const TypeIcon = typeConfig.icon;
          const difficulty = getChallengeDifficulty(challenge);
          const title = getChallengeTitle(challenge);

          return (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(`/learn/daily/${challenge.category}`)}
              className="group cursor-pointer rounded-xl border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-sm truncate">
                      {categoryLabels[challenge.category] ?? challenge.category.replace(/_/g, ' ')}
                    </p>
                    {challenge.userSolvedToday && (
                      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate mb-2">{title}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] ${typeConfig.color}`}>
                      <TypeIcon className="h-3 w-3 mr-1" />
                      {typeConfig.label}
                    </Badge>
                    <Badge variant="outline" className={`text-[10px] ${DIFFICULTY_COLORS[difficulty] ?? ''}`}>
                      {difficulty}
                    </Badge>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1 transition-colors" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
