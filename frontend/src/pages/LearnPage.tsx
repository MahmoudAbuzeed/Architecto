import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { learnService } from '@/services/learn.service';
import { useAuthStore } from '@/store/auth.store';
import type { CategoryMeta, LearnCategory, LearnerProgress, LearningTopic, GeneratedTopic, TopicSearchResult } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  GraduationCap,
  BookOpen,
  Trophy,
  Star,
  Clock,
  Lock,
  CheckCircle,
  Play,
  ArrowRight,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Zap,
  Target,
  Server,
  Puzzle,
  Boxes,
  Blocks,
  GripVertical,
  RotateCcw,
  Save,
  Pencil,
  X,
  Search,
  Sparkles,
  Flame,
  Medal,
} from 'lucide-react';
import { DailyChallengeBanner } from '@/components/learn/DailyChallengeBanner';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Server,
  Puzzle,
  Boxes,
  Blocks,
};

const CATEGORY_COLORS: Record<LearnCategory, string> = {
  SYSTEM_DESIGN: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  PROBLEM_SOLVING: 'from-orange-500/20 to-amber-500/20 border-orange-500/30',
  DATA_STRUCTURES: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
  DESIGN_PATTERNS: 'from-purple-500/20 to-violet-500/20 border-purple-500/30',
};

const CATEGORY_ICON_COLORS: Record<LearnCategory, string> = {
  SYSTEM_DESIGN: 'text-blue-500',
  PROBLEM_SOLVING: 'text-orange-500',
  DATA_STRUCTURES: 'text-green-500',
  DESIGN_PATTERNS: 'text-purple-500',
};

export function LearnPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<LearnCategory | null>(null);
  const [progress, setProgress] = useState<LearnerProgress | null>(null);
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [editTopics, setEditTopics] = useState<LearningTopic[]>([]);
  const [isSavingPath, setIsSavingPath] = useState(false);
  const [masteries, setMasteries] = useState<Record<string, { masteryLevel: string; nextReviewAt: string | null; reviewCount: number }>>({});
  const dragIndex = useRef<number | null>(null);

  // Topic search / generation
  const { user } = useAuthStore();
  const [topicQuery, setTopicQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TopicSearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTopic, setGeneratedTopic] = useState<GeneratedTopic | null>(null);
  const [generateError, setGenerateError] = useState('');
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const canGenerateTopics = (user as { subscription?: { planSlug?: string } } | null)?.subscription?.planSlug === 'pro-plus' ||
    (user as { subscription?: { planSlug?: string } } | null)?.subscription?.planSlug === 'team';

  useEffect(() => {
    const cat = searchParams.get('category') as LearnCategory | null;
    if (cat && ['SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'].includes(cat)) {
      setSelectedCategory(cat);
    }
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadCategoryData(selectedCategory);
    }
  }, [selectedCategory]);

  const loadCategories = async () => {
    try {
      const cats = await learnService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      if (!searchParams.get('category')) setIsLoading(false);
    }
  };

  const loadCategoryData = async (cat: LearnCategory) => {
    try {
      setIsLoading(true);
      const [progressData, topicsData, masteriesData] = await Promise.all([
        learnService.getProfile(cat),
        learnService.getTopics(cat),
        learnService.getMasteries().catch(() => ({})),
      ]);
      setProgress(progressData);
      setTopics(topicsData);
      setMasteries(masteriesData);
    } catch (error) {
      console.error('Failed to load learn data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCategory = (cat: LearnCategory) => {
    setSelectedCategory(cat);
    setSearchParams({ category: cat });
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setProgress(null);
    setTopics([]);
    setSearchParams({});
  };

  const handleStartAssessment = useCallback(async () => {
    if (!selectedCategory) return;
    try {
      setIsStarting(true);
      const { sessionId } = await learnService.startAssessment(selectedCategory);
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to start assessment:', error);
    } finally {
      setIsStarting(false);
    }
  }, [selectedCategory, navigate]);

  const handleSkipAssessment = useCallback(async () => {
    if (!selectedCategory) return;
    try {
      setIsStarting(true);
      const { sessionId } = await learnService.skipAssessment(selectedCategory);
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to skip assessment:', error);
    } finally {
      setIsStarting(false);
    }
  }, [selectedCategory, navigate]);

  const handleStartTopic = useCallback(async (slug: string) => {
    if (!selectedCategory) return;
    try {
      setIsStarting(true);
      const { sessionId, topic } = await learnService.startTopic(slug, selectedCategory);
      // Cache topic info so SessionPage can immediately show the correct layout
      if (topic) {
        sessionStorage.setItem(`learn-topic-${sessionId}`, JSON.stringify(topic));
      }
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to start topic:', error);
    } finally {
      setIsStarting(false);
    }
  }, [selectedCategory, navigate]);

  const handleStartEditPath = () => {
    setEditTopics([...topics]);
    setIsEditingPath(true);
  };

  const handleCancelEditPath = () => {
    setIsEditingPath(false);
    setEditTopics([]);
  };

  const handleDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;
    const reordered = [...editTopics];
    const [moved] = reordered.splice(dragIndex.current, 1);
    reordered.splice(index, 0, moved);
    dragIndex.current = index;
    setEditTopics(reordered);
  };

  const handleSavePath = async () => {
    if (!selectedCategory) return;
    try {
      setIsSavingPath(true);
      await learnService.updatePath(selectedCategory, editTopics.map((t) => t.slug));
      setTopics(editTopics);
      setIsEditingPath(false);
    } catch (error) {
      console.error('Failed to save path:', error);
    } finally {
      setIsSavingPath(false);
    }
  };

  const handleTopicQueryChange = (value: string) => {
    setTopicQuery(value);
    setGeneratedTopic(null);
    setGenerateError('');
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!value.trim()) { setSearchResults(null); return; }
    searchTimeout.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        const results = await learnService.searchTopics(value.trim());
        setSearchResults(results);
      } catch { setSearchResults(null); }
      finally { setIsSearching(false); }
    }, 400);
  };

  const handleGenerateTopic = async () => {
    if (!topicQuery.trim()) return;
    try {
      setIsGenerating(true);
      setGenerateError('');
      const topic = await learnService.generateTopic(topicQuery.trim());
      setGeneratedTopic(topic);
      if (topic.existsInCurriculum) {
        // Navigate to existing topic if found in curriculum
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setGenerateError(error?.response?.data?.message ?? 'Failed to generate topic. Please upgrade your plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartGeneratedTopic = async (slug: string) => {
    try {
      setIsStarting(true);
      const result = await learnService.startGeneratedTopic(slug);
      navigate(`/session/${result.sessionId}`);
    } catch { /* ignore */ }
    finally { setIsStarting(false); }
  };

  const handleResetPath = async () => {
    if (!selectedCategory) return;
    try {
      setIsSavingPath(true);
      await learnService.updatePath(selectedCategory, []);
      await loadCategoryData(selectedCategory);
      setIsEditingPath(false);
    } catch (error) {
      console.error('Failed to reset path:', error);
    } finally {
      setIsSavingPath(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!selectedCategory) {
    return <CategorySelector categories={categories} onSelect={handleSelectCategory} />;
  }

  const assessmentDone = progress?.profile.assessmentCompleted;
  const meta = categories.find((c) => c.slug === selectedCategory);

  if (!assessmentDone) {
    return (
      <AssessmentWelcome
        category={selectedCategory}
        meta={meta}
        onStart={handleStartAssessment}
        onSkip={handleSkipAssessment}
        onBack={handleBack}
        isStarting={isStarting}
      />
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <Button variant="ghost" size="sm" onClick={handleBack} className="mb-2 -ml-2 text-muted-foreground">
            <ArrowLeft className="h-4 w-4 mr-1" />
            All Categories
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            {meta && CATEGORY_ICONS[meta.icon] && (() => {
              const Icon = CATEGORY_ICONS[meta.icon];
              return <Icon className={`h-6 sm:h-8 w-6 sm:w-8 ${CATEGORY_ICON_COLORS[selectedCategory]}`} />;
            })()}
            <h1 className="text-2xl sm:text-3xl font-bold">{meta?.name ?? 'Learn Mode'}</h1>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base">
            Guided by <span className="font-medium text-foreground">{meta?.tutorName}</span>, {meta?.tutorTitle}
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <LevelBadge level={progress!.profile.level} />
          <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-yellow-500/10 text-yellow-600 text-xs sm:text-sm font-medium">
            <Star className="h-3.5 sm:h-4 w-3.5 sm:w-4" />
            {progress!.profile.xp} XP
          </div>
          {isEditingPath ? (
            <>
              <Button size="sm" onClick={handleSavePath} disabled={isSavingPath} className="text-xs sm:text-sm">
                {isSavingPath ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
                Save Path
              </Button>
              <Button size="sm" variant="outline" onClick={handleResetPath} disabled={isSavingPath} className="text-xs sm:text-sm">
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Reset
              </Button>
              <Button size="sm" variant="ghost" onClick={handleCancelEditPath} disabled={isSavingPath} className="text-xs sm:text-sm">
                <X className="h-3.5 w-3.5 mr-1.5" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartEditPath}
                className="text-xs sm:text-sm"
              >
                <Pencil className="h-3.5 w-3.5 mr-1.5" />
                Edit Path
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartAssessment}
                disabled={isStarting}
                className="text-xs sm:text-sm"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                <span className="hidden sm:inline">Retake </span>Assessment
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Gamification Banner */}
      <div className="mb-6 space-y-3">
        <DailyChallengeBanner />
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            <span>Streak tracking active</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/learn/progress?category=${selectedCategory}`)}
            className="ml-auto gap-1.5 text-xs h-7"
          >
            <Medal className="h-3.5 w-3.5 text-yellow-500" />
            My Progress & Leaderboard
          </Button>
        </div>
      </div>

      {/* Topic Search & Generate */}
      <Card className="mb-8 border-dashed">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="h-4 w-4" />
            Find or Generate a Topic
          </CardTitle>
          <CardDescription>
            Search any topic. If it doesn't exist and you have Pro+, generate it instantly with AI.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="e.g. GraphQL federation, WebAssembly, RAFT consensus..."
                value={topicQuery}
                onChange={(e) => handleTopicQueryChange(e.target.value)}
                className="pl-9"
              />
            </div>
            {canGenerateTopics && topicQuery.trim() && (
              <Button onClick={handleGenerateTopic} disabled={isGenerating} size="sm">
                {isGenerating ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1.5" />}
                Generate
              </Button>
            )}
          </div>

          {isSearching && (
            <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Searching...
            </div>
          )}

          {searchResults && topicQuery && !isSearching && (
            <div className="mt-3 space-y-2">
              {searchResults.topics.length === 0 && searchResults.generatedTopics.length === 0 ? (
                <div className="text-sm text-muted-foreground py-2">
                  No topics found for "{topicQuery}".
                  {canGenerateTopics ? (
                    <span className="text-primary ml-1">Click Generate to create it with AI!</span>
                  ) : (
                    <span className="ml-1">Upgrade to Pro+ to generate custom topics.</span>
                  )}
                </div>
              ) : (
                <>
                  {searchResults.topics.slice(0, 4).map((t) => (
                    <div key={t.slug} className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/40 hover:bg-muted transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{t.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="outline" className="text-xs py-0">{t.level}</Badge>
                          <span className="text-xs text-muted-foreground">{t.category.replace('_', ' ')}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => handleStartTopic(t.slug)} disabled={isStarting} className="shrink-0 ml-2">
                        <Play className="h-3.5 w-3.5 mr-1" /> Start
                      </Button>
                    </div>
                  ))}
                  {searchResults.generatedTopics.slice(0, 3).map((t) => (
                    <div key={t.slug} className="flex items-center justify-between p-2.5 rounded-lg border bg-violet-500/5 border-violet-500/20 hover:bg-violet-500/10 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <Sparkles className="h-3 w-3 text-violet-500" />
                          <p className="font-medium text-sm truncate">{t.title}</p>
                          <Badge variant="secondary" className="text-xs py-0">AI Generated</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs py-0">{t.level}</Badge>
                          <span className="text-xs text-muted-foreground">{t.category.replace('_', ' ')}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => handleStartGeneratedTopic(t.slug)} disabled={isStarting} className="shrink-0 ml-2">
                        <Play className="h-3.5 w-3.5 mr-1" /> Start
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {generateError && (
            <p className="text-sm text-destructive mt-3">{generateError}</p>
          )}

          {generatedTopic && !generatedTopic.existsInCurriculum && (
            <div className="mt-3 p-3 rounded-lg border border-violet-500/30 bg-violet-500/5">
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="h-4 w-4 text-violet-500" />
                <p className="font-semibold text-sm">Topic Generated!</p>
                <Badge variant="secondary" className="text-xs">AI</Badge>
              </div>
              <p className="font-medium">{generatedTopic.title}</p>
              <p className="text-sm text-muted-foreground mt-0.5 mb-3">{generatedTopic.description}</p>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline">{generatedTopic.level}</Badge>
                <Badge variant="outline">{generatedTopic.category.replace('_', ' ')}</Badge>
                <span className="text-xs text-muted-foreground">{generatedTopic.estimatedMinutes}m</span>
              </div>
              <Button size="sm" onClick={() => handleStartGeneratedTopic(generatedTopic.slug)} disabled={isStarting}>
                {isStarting ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Play className="h-3.5 w-3.5 mr-1.5" />}
                Start Learning
              </Button>
            </div>
          )}

          {!canGenerateTopics && (
            <p className="text-xs text-muted-foreground mt-3">
              <span className="text-violet-500 font-medium">Pro+ or Team</span> plan required to generate custom topics.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.topicsCompleted}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.topicsAvailable}</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-500/10 p-2">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.profile.xp}</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-500/10 p-2">
                <Trophy className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.percentComplete}%</p>
                <p className="text-xs text-muted-foreground">Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-muted-foreground">
              {progress!.stats.topicsCompleted} / {progress!.stats.topicsTotal} topics
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className="bg-primary rounded-full h-3 transition-all duration-500"
              style={{ width: `${progress!.stats.percentComplete}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {progress!.profile.assessmentSummary && !progress!.profile.assessmentSummary.skipped && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Your Assessment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {progress!.profile.assessmentSummary.notes}
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-sm mb-2 text-green-600">Strengths</h4>
                <ul className="space-y-1">
                  {(progress!.profile.assessmentSummary.strengths ?? []).map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-2 text-orange-600">Areas to Improve</h4>
                <ul className="space-y-1">
                  {(progress!.profile.assessmentSummary.weaknesses ?? []).map((w, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isEditingPath ? (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <GripVertical className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-semibold">Reorder Your Learning Path</h2>
            <span className="text-sm text-muted-foreground ml-2">Drag topics to customize your order</span>
          </div>
          <div className="flex flex-col gap-2">
            {editTopics.map((topic, index) => (
              <div
                key={topic.slug}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:shadow-sm cursor-grab active:cursor-grabbing transition-shadow"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm w-6 text-center text-muted-foreground font-mono">{index + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{topic.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{topic.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <LevelBadge level={topic.level} size="sm" />
                  <span className="text-xs text-muted-foreground">{topic.estimatedMinutes}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        (['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((level) => {
          const levelTopics = topics.filter((t) => t.level === level);
          if (levelTopics.length === 0) return null;

          return (
            <div key={level} className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <LevelBadge level={level} size="sm" />
                <h2 className="text-xl font-semibold">
                  {level === 'BEGINNER' ? 'Beginner' : level === 'INTERMEDIATE' ? 'Intermediate' : 'Advanced'} Topics
                </h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelTopics.map((topic) => (
                  <TopicCard
                    key={topic.slug}
                    topic={topic}
                    onStart={() => handleStartTopic(topic.slug)}
                    isStarting={isStarting}
                    mastery={masteries[topic.slug]}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// ─── Category Selector ──────────────────────────────────────────────

function CategorySelector({
  categories,
  onSelect,
}: {
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
}) {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="text-center mb-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
          <GraduationCap className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">Learn Mode</h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Choose a track and learn from expert AI tutors. Each category has its own assessment,
          curriculum, and progress tracking.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
          const colorClass = CATEGORY_COLORS[cat.slug] ?? '';
          const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';

          return (
            <Card
              key={cat.slug}
              className={`cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] border bg-gradient-to-br ${colorClass}`}
              onClick={() => onSelect(cat.slug)}
            >
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="rounded-xl bg-background/80 p-3">
                    <Icon className={`h-7 w-7 ${iconColor}`} />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{cat.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Tutor: <span className="font-medium text-foreground">{cat.tutorName}</span> — {cat.tutorTitle}
                    </p>
                  </div>
                </div>
                <CardDescription className="text-sm">{cat.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">36 topics across 3 levels</span>
                  <Button variant="ghost" size="sm" className="gap-1">
                    Start Learning <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ─── Assessment Welcome ─────────────────────────────────────────────

function AssessmentWelcome({
  category,
  meta,
  onStart,
  onSkip,
  onBack,
  isStarting,
}: {
  category: LearnCategory;
  meta?: CategoryMeta;
  onStart: () => void;
  onSkip: () => void;
  onBack: () => void;
  isStarting: boolean;
}) {
  const Icon = meta ? (CATEGORY_ICONS[meta.icon] ?? GraduationCap) : GraduationCap;
  const iconColor = CATEGORY_ICON_COLORS[category] ?? 'text-primary';

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="text-center space-y-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" />
          All Categories
        </Button>

        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10`}>
          <Icon className={`h-10 w-10 ${iconColor}`} />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">{meta?.name ?? 'Learn'}</h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          {meta?.description ?? 'Start your learning journey with an AI-guided assessment.'}
        </p>

        <Card className="text-left max-w-lg mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                1
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Quick Assessment</strong> — {meta?.tutorName ?? 'The AI'} asks
                6 scenario-based questions to gauge your level.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                2
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Personalized Curriculum</strong> — Based
                on your level, unlock 36 topics across beginner, intermediate, and advanced.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                3
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Learn & Practice</strong> — Each topic
                includes AI explanations, diagrams, examples, and a hands-on challenge.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col items-center gap-3">
          <Button size="lg" onClick={onStart} disabled={isStarting}>
            {isStarting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                Start Assessment
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onSkip}
            disabled={isStarting}
            className="text-muted-foreground hover:text-foreground"
          >
            Skip & Start as Beginner
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Takes about 5-10 minutes. No wrong answers — it's a conversation, not an exam.
        </p>
      </div>
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────

function LevelBadge({
  level,
  size = 'default',
}: {
  level: string;
  size?: 'sm' | 'default';
}) {
  const config = {
    BEGINNER: { label: 'Beginner', className: 'bg-green-500/10 text-green-600 border-green-500/20' },
    INTERMEDIATE: { label: 'Intermediate', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
    ADVANCED: { label: 'Advanced', className: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
  }[level] ?? { label: level, className: '' };

  return (
    <Badge className={`${config.className} ${size === 'sm' ? 'text-xs' : ''}`}>
      {config.label}
    </Badge>
  );
}

const MASTERY_BADGE: Record<string, { label: string; emoji: string; className: string }> = {
  LEARNED: { label: 'Learned', emoji: '🥉', className: 'text-blue-600 bg-blue-500/10 border-blue-500/20' },
  REVIEWED: { label: 'Reviewed', emoji: '🥈', className: 'text-purple-600 bg-purple-500/10 border-purple-500/20' },
  MASTERED: { label: 'Mastered', emoji: '🥇', className: 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20' },
};

function TopicCard({
  topic,
  onStart,
  isStarting,
  mastery,
}: {
  topic: LearningTopic;
  onStart: () => void;
  isStarting: boolean;
  mastery?: { masteryLevel: string; nextReviewAt: string | null; reviewCount: number };
}) {
  const isLocked = topic.status === 'locked';
  const isCompleted = topic.status === 'completed';
  const masteryBadge = mastery ? MASTERY_BADGE[mastery.masteryLevel] : null;
  const isDueForReview = mastery?.nextReviewAt ? new Date(mastery.nextReviewAt) <= new Date() : false;

  return (
    <Card
      className={`transition-shadow ${
        isLocked
          ? 'opacity-60'
          : isCompleted
            ? 'border-green-500/30 bg-green-500/5'
            : 'hover:shadow-md cursor-pointer'
      }`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base flex-1">{topic.title}</CardTitle>
          <div className="flex items-center gap-1.5 shrink-0">
            {masteryBadge && (
              <Badge className={`text-xs border ${masteryBadge.className}`}>
                {masteryBadge.emoji} {masteryBadge.label}
              </Badge>
            )}
            {isLocked && <Lock className="h-4 w-4 text-muted-foreground" />}
            {isCompleted && !masteryBadge && <CheckCircle className="h-4 w-4 text-green-500" />}
          </div>
        </div>
        {isDueForReview && (
          <div className="flex items-center gap-1 text-xs text-orange-500">
            <RefreshCw className="h-3 w-3" /> Due for review
          </div>
        )}
        <CardDescription className="text-xs line-clamp-2">
          {topic.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {topic.estimatedMinutes}m
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              {topic.learningObjectives.length} objectives
            </span>
          </div>
          {!isLocked && !isCompleted && (
            <Button size="sm" variant="outline" onClick={onStart} disabled={isStarting}>
              <Play className="h-3.5 w-3.5 mr-1" />
              Start
            </Button>
          )}
          {isCompleted && (
            <Button size="sm" variant="ghost" onClick={onStart} disabled={isStarting}>
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Revisit
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
