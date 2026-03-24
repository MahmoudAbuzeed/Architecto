import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyPrepService, type CompanyPrepProfile } from '@/services/company-prep.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Sparkles, Target, Lightbulb, BarChart3 } from 'lucide-react';

export function CompanyPrepDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CompanyPrepProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (id) loadProfile();
  }, [id]);

  async function loadProfile() {
    try {
      const data = await companyPrepService.get(id!);
      setProfile(data);
      // Auto-generate if no plan yet
      if (!data.prepPlan) {
        await generatePlan();
      }
    } catch {
      navigate('/company-prep');
    } finally {
      setLoading(false);
    }
  }

  async function generatePlan() {
    setGenerating(true);
    try {
      const updated = await companyPrepService.generatePlan(id!);
      setProfile(updated);
    } catch {
      // ignore
    } finally {
      setGenerating(false);
    }
  }

  if (loading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const plan = profile.prepPlan as {
    companyProfile?: { techStack?: string[]; engineeringCulture?: string; interviewStyle?: string };
    focusAreas?: { topic: string; priority: string; reason: string }[];
    practiceScenarios?: { title: string; description: string; difficulty: string; keyTopics: string[] }[];
    scoringWeights?: Record<string, number>;
    tipsAndInsights?: string[];
  } | null;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Button variant="ghost" size="sm" onClick={() => navigate('/company-prep')} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <div className="flex items-center justify-between mb-6">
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
        <Button onClick={generatePlan} disabled={generating} variant="outline">
          {generating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Regenerating...</> : <><Sparkles className="h-4 w-4 mr-2" />Regenerate Plan</>}
        </Button>
      </div>

      {generating && !plan && (
        <Card className="text-center py-12">
          <CardContent>
            <Loader2 className="h-8 w-8 mx-auto mb-4 animate-spin text-primary" />
            <h3 className="text-lg font-semibold">Generating your prep plan...</h3>
            <p className="text-muted-foreground mt-1">AI is analyzing {profile.companyName} and creating a tailored plan</p>
          </CardContent>
        </Card>
      )}

      {plan && (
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

          {/* Focus Areas */}
          {plan.focusAreas && plan.focusAreas.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Focus Areas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {plan.focusAreas.map((area, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Badge variant={area.priority === 'high' ? 'destructive' : area.priority === 'medium' ? 'default' : 'secondary'} className="shrink-0 mt-0.5">
                        {area.priority}
                      </Badge>
                      <div>
                        <h4 className="font-medium text-sm">{area.topic}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">{area.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Practice Scenarios */}
          {plan.practiceScenarios && plan.practiceScenarios.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Practice Scenarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  {plan.practiceScenarios.map((scenario, i) => (
                    <div key={i} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm">{scenario.title}</h4>
                        <Badge variant="outline">{scenario.difficulty}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{scenario.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {scenario.keyTopics.map((topic) => (
                          <span key={topic} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{topic}</span>
                        ))}
                      </div>
                    </div>
                  ))}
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
