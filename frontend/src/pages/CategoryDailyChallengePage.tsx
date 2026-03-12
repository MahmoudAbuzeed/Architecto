import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowLeft, CheckCircle2, Loader2, Code2, HelpCircle, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { learnService } from '@/services/learn.service';
import { useCategoriesStore } from '@/store/categories.store';
import { LearnChallengePanel } from '@/components/learn/LearnChallengePanel';
import { DailyQuizPanel } from '@/components/learn/DailyQuizPanel';
import type { CategoryDailyChallenge } from '@/types';

const DIFFICULTY_COLORS: Record<string, string> = {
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

const TYPE_ICONS: Record<string, typeof Code2> = {
  CODING: Code2,
  QUIZ: HelpCircle,
  SCENARIO: Lightbulb,
};

export function CategoryDailyChallengePage() {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const [daily, setDaily] = useState<CategoryDailyChallenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    if (!category) return;
    learnService
      .getDailyChallengeForCategory(category)
      .then(setDaily)
      .catch(() => setDaily(null))
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    const interval = setInterval(() => setCountdown(getSecondsUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading challenge...</p>
      </div>
    );
  }

  if (!daily) {
    return (
      <div className="max-w-xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate('/learn/daily')} className="mb-4 gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back to Daily Challenges
        </Button>
        <div className="rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-1">Challenge not available</h2>
          <p className="text-sm text-muted-foreground mb-4">
            No challenge available for this category today.
          </p>
          <Button onClick={() => navigate('/learn/daily')}>Back to Hub</Button>
        </div>
      </div>
    );
  }

  const categoryLabel = categoryLabels[daily.category] ?? daily.category.replace(/_/g, ' ');
  const TypeIcon = TYPE_ICONS[daily.challengeType] ?? HelpCircle;
  const difficulty = daily.challengeType === 'CODING' && daily.challenge
    ? daily.challenge.difficulty
    : daily.quizContent?.difficulty ?? 'medium';
  const title = daily.challengeType === 'CODING' && daily.challenge
    ? daily.challenge.title
    : daily.quizContent?.title ?? 'Daily Challenge';

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/learn/daily')} className="mb-4 gap-1.5">
        <ArrowLeft className="h-4 w-4" /> Back to Daily Challenges
      </Button>

      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-blue-500/5 p-5 mb-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
              <TypeIcon className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{categoryLabel}</h1>
              <p className="text-sm text-muted-foreground">{title}</p>
              <div className="flex items-center gap-2 mt-1">
                {daily.userSolvedToday && (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Completed!
                  </Badge>
                )}
                <span className={DIFFICULTY_COLORS[difficulty] ?? ''}>
                  {difficulty}
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {daily.challengeType}
                </Badge>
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
        {daily.challengeType === 'CODING' && daily.challenge ? (
          <LearnChallengePanel
            challenge={daily.challenge}
            onSolved={() => {
              setDaily((prev) => (prev ? { ...prev, userSolvedToday: true } : null));
            }}
          />
        ) : (
          <DailyQuizPanel
            daily={daily}
            onCompleted={() => {
              setDaily((prev) => (prev ? { ...prev, userSolvedToday: true } : null));
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
