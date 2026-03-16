import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerPathService } from '@/services/career-path.service';
import { learnService } from '@/services/learn.service';
import type { CareerPath, CareerPathTopic, LearningTopic } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  X,
  CheckCircle2,
  Trophy,
  Flame,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import { CATEGORY_BADGE_COLORS } from '@/lib/learn-categories';
import { useCategoriesStore } from '@/store/categories.store';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic as isArabicLang } from '@/lib/languages';

function getProgressStats(path: CareerPath) {
  const myAssignment = path.assignments?.[0];
  const completedTopics = new Set(myAssignment?.progress?.completedTopics ?? []);
  const currentTopicSlug = myAssignment?.progress?.currentTopicSlug;
  const total = path.topics.length;
  const completed = path.topics.filter((t) => completedTopics.has(t.topicSlug)).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completedTopics, currentTopicSlug, total, completed, pct };
}

// Load topics sequentially to avoid 429 rate limit (3 req/s)
async function loadAllTopicsSequential(): Promise<LearningTopic[]> {
  const categories = ['SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];
  const all: LearningTopic[] = [];
  for (const cat of categories) {
    try {
      const topics = await learnService.getTopics(cat);
      all.push(...topics);
      await new Promise((r) => setTimeout(r, 350));
    } catch { /* skip */ }
  }
  return all;
}

// ── Topic Picker ────────────────────────────────────────────────────────
interface TopicPickerProps {
  allTopics: LearningTopic[];
  selected: CareerPathTopic[];
  onToggle: (topic: LearningTopic) => void;
  onRemove: (slug: string) => void;
}

function TopicPicker({ allTopics, selected, onToggle, onRemove }: TopicPickerProps) {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const filtered = allTopics.filter((t) => {
    const q = search.toLowerCase();
    const matchCat = category === 'ALL' || t.category === category;
    return matchCat && (!q || t.title.toLowerCase().includes(q));
  });

  const selectedSet = new Set(selected.map((s) => s.topicSlug));

  return (
    <div className="space-y-2 min-w-0">
      {/* Search + Category dropdown in one row */}
      <div className="flex gap-2 min-w-0">
        <Input
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 h-8 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="shrink-0 w-28 sm:w-36 text-xs border rounded-md px-2 py-1 h-8 bg-background"
        >
          {Object.entries(categoryLabels).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {/* Topic list */}
      <div className="border rounded-lg max-h-52 overflow-y-auto overflow-x-hidden divide-y min-w-0">
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No topics found</p>
        ) : (
          filtered.map((t) => {
            const isSelected = selectedSet.has(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => onToggle(t)}
                className={`w-full min-w-0 flex items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/50 transition-colors text-sm ${
                  isSelected ? 'bg-primary/5' : ''
                }`}
              >
                <div
                  className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                </div>
                <div className="flex-1 min-w-0 overflow-hidden">
                  <span className="font-medium truncate block">{t.title}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded inline-block truncate max-w-full ${CATEGORY_BADGE_COLORS[t.category] ?? ''}`}>
                    {categoryLabels[t.category] ?? t.category}
                  </span>
                </div>
                <Badge variant="outline" className="text-xs py-0 shrink-0">{t.level}</Badge>
              </button>
            );
          })
        )}
      </div>

      {/* Selected order list */}
      {selected.length > 0 && (
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground mb-1.5">{selected.length} selected (in order):</p>
          <div className="space-y-1 max-h-36 overflow-y-auto overflow-x-hidden min-w-0">
            {selected.map((t, i) => (
              <div key={t.topicSlug} className="flex items-center gap-2 min-w-0 text-xs p-2 rounded border bg-muted/30">
                <span className="font-mono text-muted-foreground w-4 shrink-0 text-center">{i + 1}</span>
                <span className="flex-1 min-w-0 truncate">{t.topicTitle}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${CATEGORY_BADGE_COLORS[t.topicCategory] ?? ''}`}>
                  {categoryLabels[t.topicCategory]?.split(' ')[0] ?? t.topicCategory}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(t.topicSlug)}
                  className="text-muted-foreground hover:text-destructive transition-colors shrink-0 p-0.5"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Progress Summary Card ───────────────────────────────────────────────
function ProgressSummary({ completed, total, pct }: { completed: number; total: number; pct: number }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-3 ml-0 sm:ml-6">
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <Trophy className="h-4 w-4 text-yellow-500 shrink-0" />
        <div>
          <p className="text-sm font-bold">{pct}%</p>
          <p className="text-[10px] text-muted-foreground">Progress</p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
        <div>
          <p className="text-sm font-bold">{completed}</p>
          <p className="text-[10px] text-muted-foreground">Done</p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
        <Flame className="h-4 w-4 text-orange-500 shrink-0" />
        <div>
          <p className="text-sm font-bold">{total - completed}</p>
          <p className="text-[10px] text-muted-foreground">Remaining</p>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────
export function CareerPathsPage() {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const navigate = useNavigate();
  const [paths, setPaths] = useState<CareerPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<string | null>(null);

  // Topics for picker
  const [allTopics, setAllTopics] = useState<LearningTopic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(false);

  // Per-topic language selection
  const defaultLang = localStorage.getItem('preferred-learn-language') || 'en';
  const defaultDialect = localStorage.getItem('preferred-learn-dialect') || 'ar';
  const [topicLanguages, setTopicLanguages] = useState<Record<string, string>>({});
  const [topicDialects, setTopicDialects] = useState<Record<string, string>>({});

  // Create
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<CareerPathTopic[]>([]);

  // Edit
  const [editingPath, setEditingPath] = useState<CareerPath | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTopics, setEditTopics] = useState<CareerPathTopic[]>([]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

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

  const ensureTopicsLoaded = async () => {
    if (allTopics.length > 0 || topicsLoading) return;
    setTopicsLoading(true);
    try {
      const topics = await loadAllTopicsSequential();
      setAllTopics(topics);
    } finally {
      setTopicsLoading(false);
    }
  };

  const openCreateDialog = async () => {
    setShowCreateDialog(true);
    await ensureTopicsLoaded();
  };

  const openEditDialog = async (path: CareerPath) => {
    setEditingPath(path);
    setEditName(path.name);
    setEditDescription(path.description ?? '');
    setEditTopics([...path.topics]);
    await ensureTopicsLoaded();
  };

  const toggleTopicInList = (
    topic: LearningTopic,
    list: CareerPathTopic[],
    setter: React.Dispatch<React.SetStateAction<CareerPathTopic[]>>
  ) => {
    const exists = list.find((t) => t.topicSlug === topic.slug);
    if (exists) {
      setter((prev) => prev.filter((t) => t.topicSlug !== topic.slug));
    } else {
      setter((prev) => [
        ...prev,
        {
          id: '',
          careerPathId: '',
          topicSlug: topic.slug,
          topicTitle: topic.title,
          topicCategory: topic.category,
          order: prev.length,
          isGenerated: false,
          createdAt: '',
        },
      ]);
    }
  };

  const handleCreate = async () => {
    if (!createName.trim()) return;
    try {
      setIsCreating(true);
      const path = await careerPathService.createCareerPath({
        name: createName.trim(),
        description: createDescription.trim() || undefined,
        topics: selectedTopics.map((t, i) => ({ ...t, order: i })),
      });
      setPaths((prev) => [path, ...prev]);
      setShowCreateDialog(false);
      setCreateName('');
      setCreateDescription('');
      setSelectedTopics([]);
    } catch { /* ignore */ }
    finally { setIsCreating(false); }
  };

  const handleSaveEdit = async () => {
    if (!editingPath || !editName.trim()) return;
    try {
      setIsSavingEdit(true);
      await careerPathService.updateCareerPath(editingPath.id, {
        name: editName.trim(),
        description: editDescription.trim() || undefined,
      });
      await careerPathService.updateTopics(
        editingPath.id,
        editTopics.map((t, i) => ({ ...t, order: i }))
      );
      setPaths((prev) =>
        prev.map((p) =>
          p.id === editingPath.id
            ? { ...p, name: editName.trim(), description: editDescription.trim() || null, topics: editTopics }
            : p
        )
      );
      setEditingPath(null);
    } catch { /* ignore */ }
    finally { setIsSavingEdit(false); }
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

  const handleStartTopic = useCallback(async (topicSlug: string, isGenerated: boolean, pathTopicId: string, lang: string, dia: string) => {
    const effectiveLang = isArabicLang(lang) ? dia : lang;
    try {
      setIsStarting(pathTopicId);
      if (isGenerated) {
        const result = await learnService.startGeneratedTopic(topicSlug, effectiveLang);
        navigate(`/session/${result.sessionId}`);
      } else {
        const result = await learnService.startTopic(topicSlug, undefined, effectiveLang);
        navigate(`/session/${result.sessionId}`);
      }
    } catch { /* ignore */ }
    finally { setIsStarting(null); }
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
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
          <Button variant="outline" onClick={() => navigate('/learn/paths/generate')} className="flex-1 sm:flex-none">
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
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Path
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {paths.map((path) => {
            const { completedTopics, currentTopicSlug, total, completed, pct } = getProgressStats(path);
            const isExpanded = expandedId === path.id;

            return (
              <Card key={path.id} className="overflow-hidden">
                {/* ── Card Header ── */}
                <div
                  className="p-5 cursor-pointer hover:bg-muted/30 transition-colors select-none"
                  onClick={() => setExpandedId(isExpanded ? null : path.id)}
                >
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
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditDialog(path)}>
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

                {/* ── Expanded Topic List ── */}
                {isExpanded && (
                  <div className="border-t">
                    {total === 0 ? (
                      <div className="px-5 py-4 text-sm text-muted-foreground text-center">
                        No topics yet.{' '}
                        <button
                          className="text-primary hover:underline underline-offset-2"
                          onClick={() => openEditDialog(path)}
                        >
                          Edit path
                        </button>{' '}
                        to add topics.
                      </div>
                    ) : (
                      <div className="px-5 py-4 space-y-2">
                        {path.topics.map((topic, idx) => {
                          const isDone = completedTopics.has(topic.topicSlug);
                          const isCurrent = topic.topicSlug === currentTopicSlug;
                          const topicId = topic.id || topic.topicSlug;

                          return (
                            <div
                              key={topicId}
                              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                                isDone
                                  ? 'bg-green-500/5 border-green-500/20'
                                  : isCurrent
                                    ? 'bg-primary/5 border-primary/30'
                                    : 'bg-muted/30 border-transparent hover:bg-muted/50'
                              }`}
                            >
                              {/* Status icon */}
                              <div className="shrink-0">
                                {isDone ? (
                                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                                ) : isCurrent ? (
                                  <Flame className="h-5 w-5 text-primary animate-pulse" />
                                ) : (
                                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center">
                                    <span className="text-[9px] font-mono text-muted-foreground">{idx + 1}</span>
                                  </div>
                                )}
                              </div>

                              {/* Topic info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {topic.isGenerated && <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />}
                                  <p className="font-medium text-sm truncate">{topic.topicTitle}</p>
                                  {isDone && (
                                    <Badge variant="outline" className="text-xs py-0 text-green-600 border-green-500/30 shrink-0">
                                      Done
                                    </Badge>
                                  )}
                                  {isCurrent && !isDone && (
                                    <Badge variant="outline" className="text-xs py-0 text-primary border-primary/30 shrink-0">
                                      In Progress
                                    </Badge>
                                  )}
                                </div>
                                <span className={`text-xs px-1.5 py-0.5 rounded ${CATEGORY_BADGE_COLORS[topic.topicCategory] ?? 'bg-muted text-muted-foreground'}`}>
                                  {categoryLabels[topic.topicCategory] ?? topic.topicCategory}
                                </span>
                              </div>

                              {/* Language selector + Action button */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <select
                                  value={topicLanguages[topicId] ?? defaultLang}
                                  onChange={(e) => {
                                    setTopicLanguages((prev) => ({ ...prev, [topicId]: e.target.value }));
                                    if (!isArabicLang(e.target.value)) {
                                      setTopicDialects((prev) => ({ ...prev, [topicId]: 'ar' }));
                                    }
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="h-8 w-20 sm:w-24 text-xs border rounded-md px-1.5 bg-background"
                                >
                                  {SUPPORTED_LANGUAGES.map((lang) => (
                                    <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
                                  ))}
                                </select>
                                {isArabicLang(topicLanguages[topicId] ?? defaultLang) && (
                                  <select
                                    value={topicDialects[topicId] ?? defaultDialect}
                                    onChange={(e) => {
                                      setTopicDialects((prev) => ({ ...prev, [topicId]: e.target.value }));
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="h-8 w-20 sm:w-24 text-xs border rounded-md px-1.5 bg-background"
                                  >
                                    {ARABIC_DIALECTS.map((d) => (
                                      <option key={d.code} value={d.code}>{d.nativeName}</option>
                                    ))}
                                  </select>
                                )}
                                <Button
                                  size="sm"
                                  variant={isDone ? 'outline' : 'default'}
                                  className={`shrink-0 ${isDone ? '' : isCurrent ? 'bg-primary' : ''}`}
                                  disabled={isStarting === topicId}
                                  onClick={() => handleStartTopic(topic.topicSlug, topic.isGenerated, topicId, topicLanguages[topicId] ?? defaultLang, topicDialects[topicId] ?? defaultDialect)}
                                >
                                  {isStarting === topicId
                                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    : isDone
                                      ? <><RotateCcw className="h-3.5 w-3.5 mr-1" />Review</>
                                      : <><Play className="h-3.5 w-3.5 mr-1" />{isCurrent ? 'Continue' : 'Start'}</>
                                  }
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Create Dialog ─────────────────────────────────────────────── */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-xl w-[calc(100vw-2rem)] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Career Path</DialogTitle>
            <DialogDescription>
              Build a curated learning journey across topics and categories.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Path Name *</label>
              <Input
                placeholder="e.g. Backend Engineer Fundamentals"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <Textarea
                placeholder="What will learners achieve with this path?"
                value={createDescription}
                onChange={(e) => setCreateDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Topics
                {topicsLoading && (
                  <span className="ml-2 text-xs text-muted-foreground font-normal">
                    <Loader2 className="h-3 w-3 inline animate-spin mr-1" />Loading topics…
                  </span>
                )}
              </label>
              {topicsLoading ? (
                <div className="border rounded-lg py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading topics from all categories…
                </div>
              ) : (
                <TopicPicker
                  allTopics={allTopics}
                  selected={selectedTopics}
                  onToggle={(t) => toggleTopicInList(t, selectedTopics, setSelectedTopics)}
                  onRemove={(slug) => setSelectedTopics((prev) => prev.filter((t) => t.topicSlug !== slug))}
                />
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={isCreating || !createName.trim()}>
              {isCreating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              Create Path
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Dialog ────────────────────────────────────────────────── */}
      <Dialog open={!!editingPath} onOpenChange={(open: boolean) => { if (!open) setEditingPath(null); }}>
        <DialogContent className="sm:max-w-xl w-[calc(100vw-2rem)] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Career Path</DialogTitle>
            <DialogDescription>
              Update the path name, description, and topic list.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 min-w-0">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Path Name *</label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g. Backend Engineer Fundamentals"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="What will learners achieve with this path?"
                rows={2}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Topics
                {topicsLoading && (
                  <span className="ml-2 text-xs text-muted-foreground font-normal">
                    <Loader2 className="h-3 w-3 inline animate-spin mr-1" />Loading…
                  </span>
                )}
              </label>
              {topicsLoading ? (
                <div className="border rounded-lg py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading topics…
                </div>
              ) : (
                <TopicPicker
                  allTopics={allTopics}
                  selected={editTopics}
                  onToggle={(t) => toggleTopicInList(t, editTopics, setEditTopics)}
                  onRemove={(slug) => setEditTopics((prev) => prev.filter((t) => t.topicSlug !== slug))}
                />
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPath(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={isSavingEdit || !editName.trim()}>
              {isSavingEdit ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Pencil className="h-4 w-4 mr-2" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
