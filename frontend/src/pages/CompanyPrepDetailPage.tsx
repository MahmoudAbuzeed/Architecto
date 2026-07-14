import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyPrepService, type CompanyPrepProfile } from '@/services/company-prep.service';
import { learnService } from '@/services/learn.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Sparkles, Target, Lightbulb, BarChart3, GraduationCap, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';
import type {  LearnerProgress } from '@/types';
import { useCategoriesStore } from '@/store/categories.store';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { getUserTier } from '@/hooks/useSubscription';
import { getApiErrorMessage } from '@/lib/api-error';

interface FocusArea {
  topic: string;
  learnCategory?: string;
  priority: string;
  reason: string;
}

interface PracticeScenario {
  title: string;
  description: string;
  difficulty: string;
  learnCategory?: string;
  keyTopics: string[];
}

interface PrepPlan {
  companyProfile?: { techStack?: string[]; engineeringCulture?: string; interviewStyle?: string };
  focusAreas?: FocusArea[];
  practiceScenarios?: PracticeScenario[];
  scoringWeights?: Record<string, number>;
  tipsAndInsights?: string[];
}

export function CompanyPrepDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CompanyPrepProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categoryProgress, setCategoryProgress] = useState<Record<string, LearnerProgress>>({});
  const [loadingProgress, setLoadingProgress] = useState(false);
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  const user = useAuthStore((s) => s.user);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const isFreeUser = getUserTier(user) === 'free';

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (id) loadProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadProfile() {
    try {
      const data = await companyPrepService.get(id!);
      setProfile(data);
      if (!data.prepPlan) {
        generatePlan();
      } else {
        loadProgress(data.prepPlan as PrepPlan);
      }
    } catch {
      navigate('/company-prep');
    } finally {
      setLoading(false);
    }
  }

  async function generatePlan() {
    setGenerating(true);
    setError(null);
    try {
      const updated = await companyPrepService.generatePlan(id!, { suppressErrorToast: true });
      setProfile(updated);
      loadProgress(updated.prepPlan as PrepPlan);
    } catch (err) {
      const data = (err as { response?: { data?: { message?: string; code?: string } } })?.response?.data;
      if (data?.code === 'UPGRADE_REQUIRED') {
        setShowUpgradeToPro(true, 'company-prep');
      } else {
        setError(getApiErrorMessage(err).message);
      }
    } finally {
      setGenerating(false);
    }
  }

  // Regenerating an existing plan is Pro-only — free users get one generation.
  function handleRegenerate() {
    if (isFreeUser) {
      setShowUpgradeToPro(true, 'company-prep');
      return;
    }
    generatePlan();
  }

  const loadProgress = useCallback(async (plan: PrepPlan) => {
    if (!plan) return;
    const categories = new Set<string>();
    plan.focusAreas?.forEach((a) => { if (a.learnCategory) categories.add(a.learnCategory); });
    plan.practiceScenarios?.forEach((s) => { if (s.learnCategory) categories.add(s.learnCategory); });
    if (categories.size === 0) return;

    setLoadingProgress(true);
    const progress: Record<string, LearnerProgress> = {};
    await Promise.allSettled(
      Array.from(categories).map(async (cat) => {
        try {
          const p = await learnService.getProfile(cat);
          progress[cat] = p;
        } catch { /* category not available */ }
      }),
    );
    setCategoryProgress(progress);
    setLoadingProgress(false);
  }, []);

  function handleLearn(category: string) {
    navigate(`/learn?category=${category}`);
  }

  if (loading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Try to extract a valid plan — handle { raw: "..." } fallback from failed parsing
  let plan = profile.prepPlan as (PrepPlan & { raw?: string }) | null;
  if (plan && !plan.focusAreas && plan.raw) {
    try {
      const cleaned = plan.raw.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '');
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        const parsed = JSON.parse(cleaned.slice(start, end + 1)) as PrepPlan;
        if (parsed.focusAreas) plan = parsed;
      }
    } catch { /* keep original plan */ }
  }
  const needsRegeneration = plan && !plan.focusAreas && !plan.practiceScenarios;

  // Compute overall prep progress
  const allCategories = new Set<string>();
  plan?.focusAreas?.forEach((a) => { if (a.learnCategory) allCategories.add(a.learnCategory); });
  plan?.practiceScenarios?.forEach((s) => { if (s.learnCategory) allCategories.add(s.learnCategory); });
  const totalAreas = allCategories.size;
  const completedAreas = Array.from(allCategories).filter((cat) => {
    const p = categoryProgress[cat];
    return p && p.stats.percentComplete >= 100;
  }).length;
  const startedAreas = Array.from(allCategories).filter((cat) => {
    const p = categoryProgress[cat];
    return p && p.stats.topicsCompleted > 0;
  }).length;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Button variant="ghost" size="sm" onClick={() => navigate('/company-prep')} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">{profile.companyName}</h1>
          <div className="flex gap-2 mt-1">
            {profile.industry && <Badge variant="secondary">{profile.industry}</Badge>}
            {profile.companyUrl && (
              <a href={profile.companyUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                {profile.companyUrl}
              </a>
            )}
          </div>
        </div>
        <Button onClick={handleRegenerate} disabled={generating} variant="outline" className="shrink-0">
          {generating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Regenerating...</> : <><Sparkles className="h-4 w-4 mr-2" />Regenerate Plan</>}
        </Button>
      </div>

      {/* Overall Progress */}
      {totalAreas > 0 && !loadingProgress && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-semibold">Learning Progress</h3>
                  <span className="text-xs text-muted-foreground">
                    {completedAreas}/{totalAreas} areas completed
                    {startedAreas > completedAreas ? ` · ${startedAreas - completedAreas} in progress` : ''}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${totalAreas > 0 ? (completedAreas / totalAreas) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={generatePlan} disabled={generating}>
            Retry
          </Button>
        </div>
      )}

      {needsRegeneration && !generating && (
        <Card className="text-center py-12 mb-6">
          <CardContent>
            <Sparkles className="h-10 w-10 mx-auto mb-4 text-muted-foreground/40" />
            <h3 className="text-lg font-semibold mb-2">Plan needs to be generated</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Click below to generate a tailored prep plan with learning recommendations for {profile.companyName}.
            </p>
            <Button onClick={handleRegenerate} disabled={generating}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {generating && (
        <Card className="text-center py-12">
          <CardContent>
            <Loader2 className="h-8 w-8 mx-auto mb-4 animate-spin text-primary" />
            <h3 className="text-lg font-semibold">Generating your prep plan...</h3>
            <p className="text-muted-foreground mt-1">AI is analyzing {profile.companyName} and creating a tailored plan</p>
          </CardContent>
        </Card>
      )}

      {plan && !needsRegeneration && !generating && (
        <div className="space-y-6">
          {/* Company Profile */}
          {plan.companyProfile && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Company Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {plan.companyProfile.engineeringCulture && (
                  <div>
                    <span className="text-sm font-medium">Engineering Culture:</span>
                    <p className="text-sm text-muted-foreground">{plan.companyProfile.engineeringCulture}</p>
                  </div>
                )}
                {plan.companyProfile.interviewStyle && (
                  <div>
                    <span className="text-sm font-medium">Interview Style:</span>
                    <p className="text-sm text-muted-foreground">{plan.companyProfile.interviewStyle}</p>
                  </div>
                )}
                {plan.companyProfile.techStack && plan.companyProfile.techStack.length > 0 && (
                  <div>
                    <span className="text-sm font-medium">Known Tech Stack:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {plan.companyProfile.techStack.map((tech) => (
                        <Badge key={tech} variant="outline">{tech}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Focus Areas with Learn Integration */}
          {plan.focusAreas && plan.focusAreas.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Focus Areas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {plan.focusAreas.map((area, i) => {
                    const cat = area.learnCategory;
                    const progress = cat ? categoryProgress[cat] : null;
                    const pct = progress?.stats.percentComplete ?? 0;
                    const completed = pct >= 100;
                    const catLabel = cat ? (categoryLabels[cat] || cat.replace(/_/g, ' ')) : null;

                    return (
                      <div key={i} className="rounded-lg border bg-card p-4">
                        <div className="flex items-center gap-3">
                          <Badge variant={area.priority === 'high' ? 'destructive' : area.priority === 'medium' ? 'default' : 'secondary'} className="shrink-0">
                            {area.priority}
                          </Badge>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm">{area.topic}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{area.reason}</p>
                            {progress && (
                              <div className="mt-2 max-w-xs">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[11px] text-muted-foreground">
                                    {progress.stats.topicsCompleted}/{progress.stats.topicsTotal} topics
                                  </span>
                                  <span className="text-[11px] font-medium">{Math.round(pct)}%</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${completed ? 'bg-emerald-500' : 'bg-primary'}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            )}
                            {catLabel && (
                              <span className="inline-block mt-2 text-[10px] text-muted-foreground/70 uppercase tracking-wider">
                                {catLabel}
                              </span>
                            )}
                          </div>
                          <div className="shrink-0 flex items-center gap-2">
                            {completed && (
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            )}
                            {cat && (
                              <Button
                                size="sm"
                                variant={completed ? 'outline' : 'default'}
                                className="gap-1.5 text-xs"
                                onClick={() => handleLearn(cat)}
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                {completed ? 'Review' : progress && progress.stats.topicsCompleted > 0 ? 'Continue' : 'Start Learning'}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Practice Scenarios with Learn Integration */}
          {plan.practiceScenarios && plan.practiceScenarios.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Practice Scenarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  {plan.practiceScenarios.map((scenario, i) => {
                    const cat = scenario.learnCategory;
                    const progress = cat ? categoryProgress[cat] : null;
                    const pct = progress?.stats.percentComplete ?? 0;
                    const completed = pct >= 100;

                    return (
                      <div key={i} className="rounded-lg border bg-card p-4 flex flex-col">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm">{scenario.title}</h4>
                          <div className="flex items-center gap-1.5">
                            {completed && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                            <Badge variant="outline">{scenario.difficulty}</Badge>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">{scenario.description}</p>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {scenario.keyTopics.map((topic) => (
                            <span key={topic} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{topic}</span>
                          ))}
                        </div>

                        {/* Progress bar */}
                        {cat && progress && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] text-muted-foreground">
                                {progress.stats.topicsCompleted}/{progress.stats.topicsTotal} topics
                              </span>
                              <span className="text-[11px] font-medium">{Math.round(pct)}%</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${completed ? 'bg-emerald-500' : 'bg-primary'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {cat && (
                          <Button
                            size="sm"
                            variant={completed ? 'outline' : 'default'}
                            className="w-full mt-auto gap-1.5 text-xs"
                            onClick={() => handleLearn(cat)}
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            {completed ? 'Review Topics' : progress && progress.stats.topicsCompleted > 0 ? 'Continue Learning' : 'Learn with Tutor'}
                            <ArrowRight className="h-3 w-3 ml-auto" />
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          {plan.tipsAndInsights && plan.tipsAndInsights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Lightbulb className="h-5 w-5" /> Tips & Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.tipsAndInsights.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-1">-</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
