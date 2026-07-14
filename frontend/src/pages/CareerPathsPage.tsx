import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerPathService } from '@/services/career-path.service';
import { SEO } from '@/components/SEO';
import type { CareerPath } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Loader2,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Play,
  Trash2,
  Users,
  Target,
  GraduationCap,
  Sparkles,
  Pencil,
  CheckCircle2,
  Trophy,
  Flame,
  ArrowLeft,
} from 'lucide-react';
import { useCategoriesStore } from '@/store/categories.store';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { getUserTier } from '@/hooks/useSubscription';
import { motion } from 'framer-motion';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { CountUp } from '@/components/animations/CountUp';

function getProgressStats(path: CareerPath) {
  const myAssignment = path.assignments?.[0];
  const completedTopics = new Set(myAssignment?.progress?.completedTopics ?? []);
  const currentTopicSlug = myAssignment?.progress?.currentTopicSlug;
  const total = path.topics.length;
  const completed = path.topics.filter((t) => completedTopics.has(t.topicSlug)).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completedTopics, currentTopicSlug, total, completed, pct };
}

// ── Progress Summary Card ───────────────────────────────────────────────
function ProgressSummary({ completed, total, pct }: { completed: number; total: number; pct: number }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-3 ml-0 sm:ml-6">
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <Trophy className="h-4 w-4 text-yellow-500 shrink-0" />
        <div>
          <p className="text-sm font-bold"><CountUp value={pct} suffix="%" /></p>
          <p className="text-[10px] text-muted-foreground">Progress</p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
        <div>
          <p className="text-sm font-bold"><CountUp value={completed} /></p>
          <p className="text-[10px] text-muted-foreground">Done</p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <Flame className="h-4 w-4 text-orange-500 shrink-0" />
        <div>
          <p className="text-sm font-bold"><CountUp value={total - completed} /></p>
          <p className="text-[10px] text-muted-foreground">Remaining</p>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────
export function CareerPathsPage() {
  const { fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const user = useAuthStore((s) => s.user);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const isFreeUser = getUserTier(user) === 'free';
  const careerPathLocked = user?.freeCareerPathLocked ?? false;

  const navigate = useNavigate();
  const [paths, setPaths] = useState<CareerPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // Delete
  const [deleteTarget, setDeleteTarget] = useState<CareerPath | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadPaths();
  }, []);

  const loadPaths = async () => {
    try {
      setIsLoading(true);
      const data = await careerPathService.getMyCareerPaths();
      setPaths(data);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  };

  const openCreateDialog = () => {
    // Manual path creation stays Pro+ — free users get the upgrade prompt.
    if (isFreeUser) {
      setShowUpgradeToPro(true, 'career');
      return;
    }
    navigate('/career-paths/new');
  };

  const handleAiGenerate = () => {
    // Free tier gets one free AI path; once spent, prompt the upgrade instead.
    if (careerPathLocked) {
      setShowUpgradeToPro(true, 'career');
      return;
    }
    navigate('/learn/paths/generate');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await careerPathService.deleteCareerPath(deleteTarget.id);
      setPaths((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch { /* ignore */ }
    finally { setIsDeleting(false); }
  };



  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <SEO title="Career Paths" description="Structured learning journeys across multiple topics and categories." path="/career-paths" />
      <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="mb-2 gap-1.5 -ml-2">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Button>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <GraduationCap className="h-6 sm:h-8 w-6 sm:w-8 text-primary" />
            Career Paths
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Structured learning journeys across multiple topics and categories
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={handleAiGenerate} className="flex-1 sm:flex-none">
            <Sparkles className="h-4 w-4 mr-2" />
            AI Generate
          </Button>
          <Button onClick={openCreateDialog} className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 mr-2" />
            New Path
          </Button>
        </div>
      </div>

      {paths.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Career Paths Yet</h3>
            <p className="text-muted-foreground mb-6">
              Create a personalized learning path by combining topics from any category.
            </p>
            {isFreeUser ? (
              <Button onClick={handleAiGenerate}>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Your First Path
              </Button>
            ) : (
              <Button onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Path
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {paths.map((path, idx) => {
            const { completedTopics, currentTopicSlug, total, completed, pct } = getProgressStats(path);
            const isExpanded = expandedId === path.id;

            return (
              <motion.div
                key={path.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
              >
              <Card className="overflow-hidden">
                {/* ── Card Header ── */}
                <div
                  className="group relative overflow-hidden p-5 cursor-pointer hover:bg-muted/30 transition-colors select-none"
                  onClick={() => setExpandedId(isExpanded ? null : path.id)}
                >
                  <SpotlightOverlay color="color-mix(in oklab, var(--primary) 14%, transparent)" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {isExpanded
                          ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                          : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                        <h3 className="font-semibold truncate">{path.name}</h3>
                        {path.teamId && (
                          <Badge variant="secondary" className="shrink-0 text-xs">
                            <Users className="h-3 w-3 mr-1" />Team
                          </Badge>
                        )}
                        {path.isPersonal && (
                          <Badge variant="outline" className="shrink-0 text-xs">Personal</Badge>
                        )}
                        {pct === 100 && total > 0 && (
                          <Badge className="shrink-0 text-xs bg-green-500/10 text-green-600 border-green-500/20">
                            <Trophy className="h-3 w-3 mr-1" />Complete!
                          </Badge>
                        )}
                      </div>
                      {path.description && (
                        <p className="text-sm text-muted-foreground ml-6 mb-1 line-clamp-1">{path.description}</p>
                      )}
                      <div className="ml-0 sm:ml-6 flex items-center gap-3 sm:gap-4 flex-wrap">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />{total} topics
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Target className="h-3.5 w-3.5" />{completed}/{total} done
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="default" className="h-8 gap-1.5 text-xs" onClick={() => navigate(`/career-paths/${path.id}/learn`)}>
                        <BookOpen className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{pct > 0 && pct < 100 ? 'Continue' : 'Start'}</span>
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => navigate(`/career-paths/${path.id}/edit`)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteTarget(path)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Overall progress bar */}
                  {total > 0 && (
                    <div className="mt-3 ml-6">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">{pct}% complete</span>
                        <span className="text-xs text-muted-foreground">{completed} / {total}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`rounded-full h-2 transition-all duration-500 ${pct === 100 ? 'bg-green-500' : 'bg-primary'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Progress summary stats (only when there's progress) */}
                  {completed > 0 && (
                    <ProgressSummary completed={completed} total={total} pct={pct} />
                  )}
                </div>

                {/* ── Expanded Topic List (read-only preview) ── */}
                {isExpanded && (
                  <div className="border-t">
                    {total === 0 ? (
                      <div className="px-5 py-4 text-sm text-muted-foreground text-center">
                        No topics yet.{' '}
                        <button
                          className="text-primary hover:underline underline-offset-2"
                          onClick={() => navigate(`/career-paths/${path.id}/edit`)}
                        >
                          Edit path
                        </button>{' '}
                        to add topics.
                      </div>
                    ) : (
                      <div className="px-5 py-4">
                        <div className="space-y-1.5 mb-4">
                          {path.topics.slice().sort((a, b) => a.order - b.order).map((topic, idx) => {
                            const isDone = completedTopics.has(topic.topicSlug);
                            const isCurrent = topic.topicSlug === currentTopicSlug;

                            return (
                              <div
                                key={topic.id || topic.topicSlug}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
                                  isDone
                                    ? 'bg-green-500/5'
                                    : isCurrent
                                      ? 'bg-primary/5'
                                      : 'bg-muted/20'
                                }`}
                              >
                                <div className="shrink-0">
                                  {isDone ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  ) : isCurrent ? (
                                    <Flame className="h-4 w-4 text-primary" />
                                  ) : (
                                    <span className="text-[10px] font-mono text-muted-foreground/50 w-4 text-center">{idx + 1}</span>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0 flex items-center gap-1.5">
                                  {topic.isGenerated && <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />}
                                  <span className="text-sm truncate">{topic.topicTitle}</span>
                                </div>
                                {isDone && <span className="text-[10px] text-green-600 shrink-0">Done</span>}
                                {isCurrent && !isDone && <span className="text-[10px] text-primary shrink-0">Next</span>}
                              </div>
                            );
                          })}
                        </div>
                        <Button
                          className="w-full"
                          onClick={() => navigate(`/career-paths/${path.id}/learn`)}
                        >
                          <Play className="h-4 w-4 mr-2" />
                          {pct > 0 && pct < 100 ? 'Continue Learning' : pct === 100 ? 'Review Path' : 'Start Learning'}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Delete Confirmation ────────────────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open: boolean) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Career Path?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>"{deleteTarget?.name}"</strong> and all its topic assignments.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              Delete Path
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
