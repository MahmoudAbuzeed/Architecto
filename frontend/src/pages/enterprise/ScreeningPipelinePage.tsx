import { useEffect, useState } from 'react';
import { screeningService, type CandidateScreening, type InterviewBlueprint } from '@/services/screening.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Send, BarChart3, UserCheck, Clock, X, Briefcase, Target, Users, FileCheck2 } from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pending', color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300' },
  INVITED: { label: 'Invited', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300' },
  COMPLETED: { label: 'Completed', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  SCORED: { label: 'Scored', color: 'bg-purple-500/10 text-purple-700 dark:text-purple-300' },
  REVIEWED: { label: 'Reviewed', color: 'bg-green-500/10 text-green-700 dark:text-green-300' },
};

const INDUSTRIES = [
  { value: 'FINTECH', label: 'Fintech' }, { value: 'PROPTECH', label: 'PropTech' },
  { value: 'ECOMMERCE', label: 'E-Commerce' }, { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'SAAS', label: 'SaaS' }, { value: 'LOGISTICS', label: 'Logistics' },
  { value: 'EDTECH', label: 'EdTech' }, { value: 'MEDIA', label: 'Media' },
  { value: 'GAMING', label: 'Gaming' }, { value: 'SOCIAL', label: 'Social' },
  { value: 'MARKETPLACE', label: 'Marketplace' }, { value: 'OTHER', label: 'Other' },
];

export function ScreeningPipelinePage() {
  const [loading, setLoading] = useState(true);
  const [blueprints, setBlueprints] = useState<InterviewBlueprint[]>([]);
  const [candidates, setCandidates] = useState<CandidateScreening[]>([]);
  const [teamId, setTeamId] = useState<string | null>(null);

  // Forms
  const [showBlueprintForm, setShowBlueprintForm] = useState(false);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [bpTitle, setBpTitle] = useState('');
  const [bpIndustry, setBpIndustry] = useState('');
  const [bpRole, setBpRole] = useState('');
  const [bpLevel, setBpLevel] = useState('senior');
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candBlueprint, setCandBlueprint] = useState('');
  const [candCvFile, setCandCvFile] = useState<File | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTeamData();
  }, []);

  async function loadTeamData() {
    try {
      // Get user's first team
      const { data: teams } = await (await import('@/services/api')).default.get('/teams');
      if (teams.length > 0) {
        const tid = teams[0].id;
        setTeamId(tid);
        const [bps, cands] = await Promise.all([
          screeningService.listBlueprints(tid),
          screeningService.listCandidates(tid),
        ]);
        setBlueprints(bps);
        setCandidates(cands);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBlueprint(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId || !bpTitle || !bpIndustry || !bpRole) return;
    setSubmitting(true);
    try {
      const bp = await screeningService.createBlueprint(teamId, { title: bpTitle, industry: bpIndustry, role: bpRole, level: bpLevel });
      setBlueprints((prev) => [bp, ...prev]);
      setShowBlueprintForm(false);
      setBpTitle(''); setBpIndustry(''); setBpRole('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddCandidate(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId || !candName || !candEmail || !candBlueprint) return;
    setSubmitting(true);
    try {
      let cvUrl: string | undefined;
      if (candCvFile) {
        setUploadingCv(true);
        const token = localStorage.getItem('accessToken') ?? '';
        const res = await fetch('/api/upload/cv', {
          method: 'POST',
          headers: { 'Content-Type': candCvFile.type, Authorization: `Bearer ${token}` },
          body: candCvFile,
        });
        if (res.ok) {
          const data = await res.json() as { url: string };
          cvUrl = data.url;
        }
        setUploadingCv(false);
      }
      const cand = await screeningService.addCandidate(teamId, { candidateName: candName, candidateEmail: candEmail, blueprintId: candBlueprint, cvUrl });
      setCandidates((prev) => [cand, ...prev]);
      setShowCandidateForm(false);
      setCandName(''); setCandEmail(''); setCandBlueprint(''); setCandCvFile(null);
    } finally {
      setSubmitting(false);
      setUploadingCv(false);
    }
  }

  async function handleInvite(id: string) {
    if (!teamId) return;
    const updated = await screeningService.inviteCandidate(teamId, id);
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }

  async function handleScore(id: string) {
    if (!teamId) return;
    const updated = await screeningService.scoreCandidate(teamId, id);
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  if (!teamId) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">No Team Found</h1>
        <p className="text-muted-foreground mt-2">Create a team first to use candidate screening.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">AI Candidate Screening</h1>
          <p className="text-muted-foreground mt-1">Create interview blueprints and screen candidates with AI</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setShowBlueprintForm(!showBlueprintForm); setShowCandidateForm(false); }}>
            <Plus className="h-4 w-4 mr-2" /> Blueprint
          </Button>
          <Button onClick={() => { setShowCandidateForm(!showCandidateForm); setShowBlueprintForm(false); }} disabled={blueprints.length === 0}>
            <Plus className="h-4 w-4 mr-2" /> Candidate
          </Button>
        </div>
      </div>

      {/* Blueprint Form */}
      {showBlueprintForm && (
        <Card className="mb-6">
          <CardHeader><CardTitle>New Interview Blueprint</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreateBlueprint} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={bpTitle} onChange={(e) => setBpTitle(e.target.value)} placeholder="e.g., Senior Backend 2024" required />
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <select value={bpIndustry} onChange={(e) => setBpIndustry(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                  <option value="">Select...</option>
                  {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input value={bpRole} onChange={(e) => setBpRole(e.target.value)} placeholder="e.g., Senior Backend Engineer" required />
              </div>
              <div className="space-y-2">
                <Label>Level</Label>
                <select value={bpLevel} onChange={(e) => setBpLevel(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option value="junior">Junior</option>
                  <option value="mid">Mid-Level</option>
                  <option value="senior">Senior</option>
                  <option value="staff">Staff</option>
                  <option value="lead">Lead</option>
                </select>
              </div>
              <div className="sm:col-span-2 flex gap-2">
                <Button type="submit" disabled={submitting}>{submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Create Blueprint (AI generates)</Button>
                <Button type="button" variant="ghost" onClick={() => setShowBlueprintForm(false)}><X className="h-4 w-4" /></Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Candidate Form */}
      {showCandidateForm && (
        <Card className="mb-6">
          <CardHeader><CardTitle>Add Candidate</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleAddCandidate} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={candName} onChange={(e) => setCandName(e.target.value)} placeholder="Candidate name" required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={candEmail} onChange={(e) => setCandEmail(e.target.value)} placeholder="candidate@example.com" required />
              </div>
              <div className="space-y-2">
                <Label>Blueprint</Label>
                <select value={candBlueprint} onChange={(e) => setCandBlueprint(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                  <option value="">Select blueprint...</option>
                  {blueprints.map((bp) => <option key={bp.id} value={bp.id}>{bp.title} — {bp.role}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>CV / Resume (optional)</Label>
                <div className="relative">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setCandCvFile(e.target.files?.[0] ?? null)}
                    className="text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                  {candCvFile && (
                    <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                      <FileCheck2 className="h-3 w-3" /> {candCvFile.name}
                    </p>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2 flex gap-2">
                <Button type="submit" disabled={submitting || uploadingCv}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {uploadingCv ? 'Uploading CV...' : 'Add Candidate'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => { setShowCandidateForm(false); setCandCvFile(null); }}><X className="h-4 w-4" /></Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Blueprints */}
      {blueprints.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Blueprints</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {blueprints.map((bp) => {
              const candCount = bp._count?.screenings ?? 0;
              const industry = INDUSTRIES.find((i) => i.value === bp.industry)?.label ?? bp.industry;
              return (
                <Card key={bp.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Briefcase className="h-5 w-5 text-blue-500" />
                      </div>
                      <Badge variant="outline" className="text-xs capitalize">{bp.level}</Badge>
                    </div>
                    <h3 className="font-semibold text-base mb-1">{bp.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{bp.role} &middot; {industry}</p>

                    {bp.focusAreas.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap mb-4">
                        {bp.focusAreas.slice(0, 3).map((a) => (
                          <span key={a} className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-muted text-muted-foreground">
                            <Target className="h-3 w-3" />
                            {a}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>{candCount} candidate{candCount !== 1 ? 's' : ''}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7"
                        onClick={() => {
                          setCandBlueprint(bp.id);
                          setShowCandidateForm(true);
                          setShowBlueprintForm(false);
                        }}
                      >
                        <Plus className="h-3 w-3 mr-1" /> Add Candidate
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Candidates Pipeline */}
      <h2 className="text-lg font-semibold mb-3">Candidates</h2>
      {candidates.length === 0 ? (
        <Card className="text-center py-8">
          <CardContent>
            <UserCheck className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">No candidates yet. Create a blueprint and add candidates.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {candidates.map((cand) => {
            const statusCfg = STATUS_CONFIG[cand.status] || STATUS_CONFIG.PENDING;
            const fitScore = cand.cvFitScore;
            const fitColor = fitScore != null
              ? fitScore >= 70 ? 'text-emerald-600' : fitScore >= 40 ? 'text-amber-600' : 'text-red-500'
              : '';
            return (
              <Card key={cand.id} className="p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{cand.candidateName}</h3>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${statusCfg.color}`}>{statusCfg.label}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{cand.candidateEmail}</p>
                    {cand.blueprint && (
                      <p className="text-xs text-muted-foreground mt-0.5">{cand.blueprint.role} &middot; {cand.blueprint.industry}</p>
                    )}

                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      {cand.cvUrl && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                          <FileCheck2 className="h-3 w-3" /> CV uploaded
                        </span>
                      )}
                      {fitScore != null && (
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${fitColor}`}>
                          <Target className="h-3 w-3" /> CV Fit: {fitScore}/100
                        </span>
                      )}
                      {cand.overallScore != null && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                          <BarChart3 className="h-3 w-3" /> Score: {cand.overallScore}/100
                        </span>
                      )}
                      {cand.recommendation && (
                        <Badge variant={cand.recommendation.includes('YES') ? 'default' : cand.recommendation.includes('NO') ? 'destructive' : 'outline'} className="text-[10px] h-5">
                          {cand.recommendation.replace(/_/g, ' ')}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    {cand.status === 'PENDING' && (
                      <Button size="sm" variant="outline" onClick={() => handleInvite(cand.id)}>
                        <Send className="h-3 w-3 mr-1.5" /> Invite
                      </Button>
                    )}
                    {cand.status === 'COMPLETED' && (
                      <Button size="sm" onClick={() => handleScore(cand.id)}>
                        <BarChart3 className="h-3 w-3 mr-1.5" /> Score
                      </Button>
                    )}
                    {cand.status === 'INVITED' && (
                      <span className="flex items-center text-xs text-muted-foreground gap-1">
                        <Clock className="h-3 w-3" /> Awaiting response
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
