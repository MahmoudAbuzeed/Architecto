import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { careerPathService } from '@/services/career-path.service';
import { learnService, getTopicLockedMessage } from '@/services/learn.service';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { StarBorder } from '@/components/animations/StarBorder';
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Loader2,
  Trophy,
  ChevronRight,
  Sparkles,
  Lock,
  Globe,
  RotateCcw,
} from 'lucide-react';
import type { CareerPath, CareerPathAssignment } from '@/types';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { toast } from '@/lib/toast';
import { getApiErrorMessage } from '@/lib/api-error';

export function LearnPathPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [path, setPath] = useState<CareerPath | null>(null);
  const [progress, setProgress] = useState<CareerPathAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingSlug, setStartingSlug] = useState<string | null>(null);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);

  // Language selection (persisted in localStorage)
  const [lang, setLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [dialect, setDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');
  const effectiveLang = isArabic(lang) ? dialect : lang;

  const handleLangChange = (code: string) => {
    setLang(code);
    localStorage.setItem('preferred-learn-language', code);
    if (!isArabic(code)) {
      setDialect('ar');
      localStorage.setItem('preferred-learn-dialect', 'ar');
    }
  };

  const handleDialectChange = (code: string) => {
    setDialect(code);
    localStorage.setItem('preferred-learn-dialect', code);
  };

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const [pathData, progressData] = await Promise.all([
        careerPathService.getCareerPathById(id),
        careerPathService.getProgress(id),
      ]);
      setPath(pathData);
      setProgress(progressData);
    } catch {
      navigate('/career-paths');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const completedTopics = progress?.progress?.completedTopics ?? [];
  const sortedTopics = path?.topics?.slice().sort((a, b) => a.order - b.order) ?? [];
  const totalTopics = sortedTopics.length;
  const completedCount = completedTopics.length;
  const progressPercent = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
  const isComplete = completedCount >= totalTopics && totalTopics > 0;

  // Find the next topic index (first incomplete one)
  const nextTopicIdx = sortedTopics.findIndex((t) => !completedTopics.includes(t.topicSlug));

  const handleStartTopic = async (topicSlug: string, category: string) => {
    setStartingSlug(topicSlug);
    try {
      // Pass the path id so the backend treats this as a career-path start and
      // applies the path's own ordering instead of the per-category assessment gate.
      const { sessionId } = await learnService.startTopic(topicSlug, category, effectiveLang !== 'en' ? effectiveLang : undefined, undefined, undefined, undefined, id, { suppressErrorToast: true });
      navigate(`/session/${sessionId}`, { state: { fromPathId: id, fromPathName: path?.name } });
    } catch (error) {
      setStartingSlug(null);
      // Locked → calm AlertDialog; paywall → the global interceptor already
      // opened the upgrade modal; anything else → surface it (toast suppressed
      // above so this is the single source of truth for this call).
      const lockedMsg = getTopicLockedMessage(error);
      const { code, message } = getApiErrorMessage(error);
      if (lockedMsg) {
        setLockedMessage(lockedMsg);
      } else if (code !== 'UPGRADE_REQUIRED') {
        toast.error(message);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!path) return null;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      {/* Locked topic dialog — shown when a path topic is still curriculum-locked */}
      <AlertDialog open={!!lockedMessage} onOpenChange={(open) => { if (!open) setLockedMessage(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Topic Locked</AlertDialogTitle>
            <AlertDialogDescription>{lockedMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setLockedMessage(null)}>Got it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/career-paths')}
        className="mb-6 gap-1.5 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Career Paths
      </Button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{path.name}</h1>
            {path.description && (
              <p className="text-muted-foreground mt-1.5 text-sm sm:text-base">{path.description}</p>
            )}
          </div>
          {path.teamId && (
            <Badge variant="outline" className="shrink-0">Team Path</Badge>
          )}
        </div>

        {/* Language selector + Progress */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={lang}
              onChange={(e) => handleLangChange(e.target.value)}
              className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName}</option>
              ))}
            </select>
            {isArabic(lang) && (
              <select
                value={dialect}
                onChange={(e) => handleDialectChange(e.target.value)}
                className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
              >
                {ARABIC_DIALECTS.map((d) => (
                  <option key={d.code} value={d.code}>{d.nativeName}</option>
                ))}
              </select>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {completedCount} of {totalTopics} topics
              </span>
              <span className="text-xs font-semibold text-primary">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary via-violet-500 to-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Completion card */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-background to-teal-500/10 p-6 text-center"
        >
          <Trophy className="h-10 w-10 text-yellow-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-1">Path Completed!</h2>
          <p className="text-sm text-muted-foreground mb-4">
            You've finished all {totalTopics} topics in this path. Great work!
          </p>
          <Button onClick={() => navigate('/career-paths')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Career Paths
          </Button>
        </motion.div>
      )}

      {/* Topic list */}
      <div className="space-y-2">
        {sortedTopics.map((topic, idx) => {
          const isDone = completedTopics.includes(topic.topicSlug);
          const isCurrent = idx === nextTopicIdx;
          // Can start: current topic or any completed topic (for review)
          const canStart = isCurrent || isDone;
          const isLocked = !canStart;
          const isStarting = startingSlug === topic.topicSlug;

          return (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
            >
              {(() => {
              const btn = (
              <button
                onClick={() => canStart && handleStartTopic(topic.topicSlug, topic.topicCategory)}
                disabled={isLocked || isStarting}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all',
                  isDone && !isCurrent && 'border bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10 cursor-pointer',
                  isCurrent && 'bg-card hover:bg-primary/5 cursor-pointer',
                  isLocked && 'border opacity-40 cursor-not-allowed',
                )}
              >
                {/* Step number */}
                <div className={cn(
                  'h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold',
                  isDone && 'bg-emerald-500/10 text-emerald-600',
                  isCurrent && 'bg-primary/10 text-primary',
                  isLocked && 'bg-muted text-muted-foreground/40',
                )}>
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : isCurrent ? (
                    <Play className="h-4 w-4 text-primary" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/50 font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    <span className={cn(
                      'text-sm font-medium',
                      isDone && 'text-emerald-700 dark:text-emerald-400',
                      isCurrent && 'text-foreground',
                      isLocked && 'text-muted-foreground',
                    )}>
                      {topic.topicTitle}
                    </span>
                    {topic.isGenerated && (
                      <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground ml-7">
                    {topic.topicCategory.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Action */}
                <div className="shrink-0">
                  {isCurrent && (
                    isStarting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    ) : (
                      <div className="flex items-center gap-1 text-xs font-medium text-primary">
                        Start <ChevronRight className="h-3.5 w-3.5" />
                      </div>
                    )
                  )}
                  {isDone && !isCurrent && (
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <RotateCcw className="h-3 w-3" /> Review
                    </div>
                  )}
                </div>
              </button>
              );
              return isCurrent ? (
                <StarBorder rounded="rounded-xl" color="var(--primary)">{btn}</StarBorder>
              ) : (
                btn
              );
              })()}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
