import { useEffect, useState } from 'react';
import {
  screeningService,
  type CandidateScreening, type InterviewBlueprint, type PipelineConfig,
  type CompanyStandards, type ScreeningBatch,
} from '@/services/screening.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Loader2, Plus, Send, BarChart3, UserCheck, Clock, Briefcase, Target,
  Users, FileCheck2, ChevronRight, ChevronDown, ArrowUpRight, Settings2, Zap,
  CheckCircle, Ban, Building2, Play, ClipboardCheck, Upload, Calendar,
  Sparkles, Package, AlertTriangle, ThumbsUp, ThumbsDown, ShieldAlert,
  Keyboard, MousePointer, Eye,
} from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pending', color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300' },
  CV_SCREENING: { label: 'Analyzing CV', color: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' },
  CV_REJECTED: { label: 'CV Rejected', color: 'bg-red-500/10 text-red-700 dark:text-red-300' },
  INVITED: { label: 'Invited', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300' },
  QUIZ_COMPLETED: { label: 'Quiz Done', color: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300' },
  CHAT_IN_PROGRESS: { label: 'In Chat', color: 'bg-violet-500/10 text-violet-700 dark:text-violet-300' },
  COMPLETED: { label: 'Completed', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  SCORED: { label: 'Scored', color: 'bg-purple-500/10 text-purple-700 dark:text-purple-300' },
  PASSED: { label: 'Passed', color: 'bg-green-500/10 text-green-700 dark:text-green-300' },
  REJECTED: { label: 'Rejected', color: 'bg-red-500/10 text-red-700 dark:text-red-300' },
  HUMAN_REVIEW: { label: 'Human Review', color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300' },
  REVIEWED: { label: 'Reviewed', color: 'bg-green-500/10 text-green-700 dark:text-green-300' },
  HIRED: { label: 'Hired', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
};

const BATCH_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  DRAFT: { label: 'Draft', color: 'bg-gray-500/10 text-gray-700' },
  CV_REVIEW: { label: 'CV Review', color: 'bg-cyan-500/10 text-cyan-700' },
  INTERVIEWING: { label: 'Interviewing', color: 'bg-blue-500/10 text-blue-700' },
  EVALUATING: { label: 'Evaluating', color: 'bg-purple-500/10 text-purple-700' },
  COMPLETED: { label: 'Completed', color: 'bg-green-500/10 text-green-700' },
};

const PIPELINE_STAGES = ['PENDING', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'SCORED', 'PASSED', 'HUMAN_REVIEW', 'HIRED'];
const REJECTED_STAGES = ['CV_REJECTED', 'REJECTED'];
const PROMOTABLE = new Set(['PENDING', 'COMPLETED', 'SCORED', 'PASSED', 'HUMAN_REVIEW']);
const REJECTABLE = new Set(['PENDING', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'SCORED', 'PASSED', 'HUMAN_REVIEW']);

const INDUSTRIES = [
  { value: 'FINTECH', label: 'Fintech' }, { value: 'PROPTECH', label: 'PropTech' },
  { value: 'ECOMMERCE', label: 'E-Commerce' }, { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'SAAS', label: 'SaaS' }, { value: 'LOGISTICS', label: 'Logistics' },
  { value: 'EDTECH', label: 'EdTech' }, { value: 'MEDIA', label: 'Media' },
  { value: 'GAMING', label: 'Gaming' }, { value: 'SOCIAL', label: 'Social' },
  { value: 'MARKETPLACE', label: 'Marketplace' }, { value: 'OTHER', label: 'Other' },
];

type Tab = 'pipeline' | 'batches' | 'standards';

export function ScreeningPipelinePage() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('pipeline');
  const [teamId, setTeamId] = useState<string | null>(null);

  // Data
  const [blueprints, setBlueprints] = useState<InterviewBlueprint[]>([]);
  const [candidates, setCandidates] = useState<CandidateScreening[]>([]);
  const [totalCandidates, setTotalCandidates] = useState(0);
  const [candPage, setCandPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const CANDIDATES_PER_PAGE = 20;
  const [batches, setBatches] = useState<ScreeningBatch[]>([]);
  const [standards, setStandards] = useState<CompanyStandards | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Forms
  const [showBlueprintForm, setShowBlueprintForm] = useState(false);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [bpTitle, setBpTitle] = useState('');
  const [bpIndustry, setBpIndustry] = useState('');
  const [bpRole, setBpRole] = useState('');
  const [bpLevel, setBpLevel] = useState('senior');
  const [bpMode, setBpMode] = useState<'QUIZ' | 'CHAT' | 'QUIZ_THEN_CHAT'>('QUIZ');
  const [candName, setCandName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candBlueprint, setCandBlueprint] = useState('');
  const [candCvFile, setCandCvFile] = useState<File | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [expandedCandId, setExpandedCandId] = useState<string | null>(null);
  const [scoringId, setScoringId] = useState<string | null>(null);

  // Batch form
  const [batchTitle, setBatchTitle] = useState('');
  const [batchBlueprintId, setBatchBlueprintId] = useState('');
  const [batchDeadline, setBatchDeadline] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<ScreeningBatch | null>(null);
  const [batchCvFiles, setBatchCvFiles] = useState<FileList | null>(null);
  const [uploadingBatchCvs, setUploadingBatchCvs] = useState(false);

  // Standards form
  const [stdCompanyName, setStdCompanyName] = useState('');
  const [stdIndustry, setStdIndustry] = useState('');
  const [stdCompanySize, setStdCompanySize] = useState('');
  const [stdDescription, setStdDescription] = useState('');
  const [stdValues, setStdValues] = useState('');
  const [stdTech, setStdTech] = useState('');
  const [generatingStandards, setGeneratingStandards] = useState(false);

  // Pipeline config
  const [configBlueprintId, setConfigBlueprintId] = useState<string | null>(null);
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);
  const [pipelineConfig, setPipelineConfig] = useState<Partial<PipelineConfig>>({
    cvScoreThreshold: 60, interviewScoreThreshold: 70,
    autoInvite: false, autoScore: false, autoRejectBelowCv: false, autoRejectBelowInterview: false,
  });

  useEffect(() => { loadTeamData(); }, []);

  async function loadTeamData() {
    try {
      const { data: teams } = await (await import('@/services/api')).default.get('/teams');
      if (teams.length > 0) {
        const tid = teams[0].id;
        setTeamId(tid);
        const [bps, candsResult, bts, stds] = await Promise.all([
          screeningService.listBlueprints(tid),
          screeningService.listCandidates(tid, undefined, 1, CANDIDATES_PER_PAGE),
          screeningService.listBatches(tid),
          screeningService.getStandards(tid),
        ]);
        setBlueprints(bps);
        setCandidates(candsResult.data);
        setTotalCandidates(candsResult.total);
        setTotalPages(candsResult.totalPages);
        setCandPage(1);
        setBatches(bts);
        setStandards(stds);
      }
    } catch { /* ignore */ } finally { setLoading(false); }
  }

  async function loadCandidatesPage(page: number, status?: string | null) {
    if (!teamId) return;
    try {
      const result = await screeningService.listCandidates(teamId, status ?? undefined, page, CANDIDATES_PER_PAGE);
      setCandidates(result.data);
      setTotalCandidates(result.total);
      setTotalPages(result.totalPages);
      setCandPage(page);
    } catch { /* ignore */ }
  }

  // ─── Handlers ───────────────────────────────────────────────

  async function handleCreateBlueprint(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId || !bpTitle || !bpIndustry || !bpRole) return;
    setSubmitting(true);
    try {
      const bp = await screeningService.createBlueprint(teamId, { title: bpTitle, industry: bpIndustry, role: bpRole, level: bpLevel, screeningMode: bpMode });
      setBlueprints((prev) => [bp, ...prev]);
      setShowBlueprintForm(false);
      setBpTitle(''); setBpIndustry(''); setBpRole(''); setBpMode('QUIZ');
    } finally { setSubmitting(false); }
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
        const res = await fetch('/api/upload/cv', { method: 'POST', headers: { 'Content-Type': candCvFile.type, Authorization: `Bearer ${token}` }, body: candCvFile });
        if (res.ok) { cvUrl = ((await res.json()) as { url: string }).url; }
        setUploadingCv(false);
      }
      const cand = await screeningService.addCandidate(teamId, { candidateName: candName, candidateEmail: candEmail, blueprintId: candBlueprint, cvUrl });
      setCandidates((prev) => [cand, ...prev]);
      setShowCandidateForm(false);
      setCandName(''); setCandEmail(''); setCandBlueprint(''); setCandCvFile(null);
    } finally { setSubmitting(false); setUploadingCv(false); }
  }

  async function handleInvite(id: string) {
    if (!teamId) return;
    const updated = await screeningService.inviteCandidate(teamId, id);
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }

  async function handleScore(id: string) {
    if (!teamId || scoringId) return;
    setScoringId(id);
    try {
      const updated = await screeningService.scoreCandidate(teamId, id);
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Scoring failed. Please try again.';
      alert(msg);
    } finally {
      setScoringId(null);
    }
  }

  async function handlePromote(id: string) {
    if (!teamId) return;
    const updated = await screeningService.promoteCandidate(teamId, id);
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }

  async function handleReject(id: string) {
    if (!teamId) return;
    const updated = await screeningService.rejectCandidate(teamId, id);
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  }

  // ─── Standards Handlers ─────────────────────────────────────

  async function handleGenerateStandards() {
    if (!teamId || !stdCompanyName || !stdIndustry) return;
    setGeneratingStandards(true);
    try {
      const result = await screeningService.generateStandards(teamId, {
        companyName: stdCompanyName,
        industry: stdIndustry,
        companySize: stdCompanySize || undefined,
        companyDescription: stdDescription || undefined,
        keyValues: stdValues ? stdValues.split(',').map((v) => v.trim()).filter(Boolean) : undefined,
        primaryTech: stdTech ? stdTech.split(',').map((v) => v.trim()).filter(Boolean) : undefined,
      });
      setStandards(result);
    } finally { setGeneratingStandards(false); }
  }

  // ─── Batch Handlers ─────────────────────────────────────────

  async function handleCreateBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId || !batchTitle || !batchBlueprintId) return;
    setSubmitting(true);
    try {
      const batch = await screeningService.createBatch(teamId, {
        title: batchTitle, blueprintId: batchBlueprintId,
        deadline: batchDeadline || undefined,
      });
      setBatches((prev) => [batch, ...prev]);
      setShowBatchForm(false);
      setBatchTitle(''); setBatchBlueprintId(''); setBatchDeadline('');
    } finally { setSubmitting(false); }
  }

  async function handleUploadBatchCvs() {
    if (!teamId || !selectedBatch || !batchCvFiles) return;
    setUploadingBatchCvs(true);
    try {
      const token = localStorage.getItem('accessToken') ?? '';
      const candidatesData: Array<{ candidateName: string; candidateEmail: string; cvUrl?: string }> = [];
      for (const file of Array.from(batchCvFiles)) {
        const res = await fetch('/api/upload/cv', { method: 'POST', headers: { 'Content-Type': file.type, Authorization: `Bearer ${token}` }, body: file });
        if (res.ok) {
          const { url } = (await res.json()) as { url: string };
          // Use filename (without extension) as candidate name placeholder
          const name = file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
          candidatesData.push({ candidateName: name, candidateEmail: '', cvUrl: url });
        }
      }
      if (candidatesData.length > 0) {
        await screeningService.addBatchCandidates(teamId, selectedBatch.id, candidatesData);
        // Refresh batch
        const updated = await screeningService.getBatch(teamId, selectedBatch.id);
        setSelectedBatch(updated);
        setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, _count: { candidates: updated.candidates?.length ?? 0 } } : b)));
      }
      setBatchCvFiles(null);
    } finally { setUploadingBatchCvs(false); }
  }

  async function handleStartBatch() {
    if (!teamId || !selectedBatch) return;
    setSubmitting(true);
    try {
      const updated = await screeningService.startBatch(teamId, selectedBatch.id);
      setSelectedBatch(updated);
      setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b)));
    } finally { setSubmitting(false); }
  }

  async function handleEvaluateBatch() {
    if (!teamId || !selectedBatch) return;
    setSubmitting(true);
    try {
      const updated = await screeningService.evaluateBatch(teamId, selectedBatch.id);
      setSelectedBatch(updated);
      setBatches((prev) => prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b)));
    } finally { setSubmitting(false); }
  }

  async function openConfig(blueprintId: string) {
    if (!teamId) return;
    if (configBlueprintId === blueprintId) { setConfigBlueprintId(null); return; }
    setConfigBlueprintId(blueprintId);
    setConfigLoading(true);
    try {
      const config = await screeningService.getConfig(teamId, blueprintId);
      setPipelineConfig(config ?? { cvScoreThreshold: 60, interviewScoreThreshold: 70, autoInvite: false, autoScore: false, autoRejectBelowCv: false, autoRejectBelowInterview: false });
    } catch { /* use defaults */ } finally { setConfigLoading(false); }
  }

  async function handleSaveConfig() {
    if (!teamId || !configBlueprintId) return;
    setConfigSaving(true);
    try { await screeningService.updateConfig(teamId, configBlueprintId, pipelineConfig); }
    finally { setConfigSaving(false); }
  }

  // ─── Computed ───────────────────────────────────────────────

  const stageCounts = candidates.reduce<Record<string, number>>((acc, c) => { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {});
  const filteredCandidates = candidates; // server-side filtering via loadCandidatesPage

  function handleFilterChange(newFilter: string | null) {
    setStatusFilter(newFilter);
    loadCandidatesPage(1, newFilter);
  }

  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (!teamId) return <div className="container mx-auto max-w-4xl px-4 py-12 text-center"><h1 className="text-2xl font-bold">No Team Found</h1><p className="text-muted-foreground mt-2">Create a team first to use candidate screening.</p></div>;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">AI Candidate Screening</h1>
          <p className="text-muted-foreground mt-1">Automated pipeline: CV filtering, AI interviews, and scoring</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setShowBlueprintForm(!showBlueprintForm); setShowCandidateForm(false); setShowBatchForm(false); }}>
            <Plus className="h-4 w-4 mr-1" /> Blueprint
          </Button>
          <Button variant="outline" size="sm" onClick={() => { setShowBatchForm(!showBatchForm); setShowBlueprintForm(false); setShowCandidateForm(false); }} disabled={blueprints.length === 0}>
            <Package className="h-4 w-4 mr-1" /> Batch
          </Button>
          <Button size="sm" onClick={() => { setShowCandidateForm(!showCandidateForm); setShowBlueprintForm(false); setShowBatchForm(false); }} disabled={blueprints.length === 0}>
            <Plus className="h-4 w-4 mr-1" /> Candidate
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {([['pipeline', 'Pipeline'], ['batches', 'Batches'], ['standards', 'Company Standards']] as [Tab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => { setTab(key); setSelectedBatch(null); }}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {label}
            {key === 'batches' && batches.length > 0 && <Badge variant="outline" className="ml-2 text-[10px] h-4">{batches.length}</Badge>}
          </button>
        ))}
      </div>

      {/* Blueprint Modal */}
      <Dialog open={showBlueprintForm} onOpenChange={setShowBlueprintForm}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader><DialogTitle>New Interview Blueprint</DialogTitle></DialogHeader>
          <form onSubmit={handleCreateBlueprint} className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2"><Label>Title</Label><Input value={bpTitle} onChange={(e) => setBpTitle(e.target.value)} placeholder="e.g., Senior Backend 2024" required /></div>
            <div className="space-y-2"><Label>Industry</Label>
              <select value={bpIndustry} onChange={(e) => setBpIndustry(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                <option value="">Select...</option>{INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>Role</Label><Input value={bpRole} onChange={(e) => setBpRole(e.target.value)} placeholder="e.g., Senior Backend Engineer" required /></div>
            <div className="space-y-2"><Label>Level</Label>
              <select value={bpLevel} onChange={(e) => setBpLevel(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="junior">Junior</option><option value="mid">Mid-Level</option><option value="senior">Senior</option><option value="staff">Staff</option><option value="lead">Lead</option>
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2"><Label>Screening Mode</Label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: 'QUIZ' as const, label: 'Quiz Only', desc: 'MCQ + short-answer questions' },
                  { value: 'CHAT' as const, label: 'Live AI Chat', desc: 'Real-time voice interview with AI' },
                  { value: 'QUIZ_THEN_CHAT' as const, label: 'Quiz → Chat', desc: 'Quiz first, then voice chat for those who pass' },
                ] as const).map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setBpMode(m.value)}
                    className={`rounded-lg border p-3 text-left transition-all ${bpMode === m.value ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-input hover:border-primary/40'}`}
                  >
                    <p className="text-sm font-medium">{m.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowBlueprintForm(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Create Blueprint</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Batch Modal */}
      <Dialog open={showBatchForm} onOpenChange={setShowBatchForm}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader><DialogTitle>New Screening Batch</DialogTitle></DialogHeader>
          <form onSubmit={handleCreateBatch} className="space-y-4 pt-2">
            <div className="space-y-2"><Label>Batch Title</Label><Input value={batchTitle} onChange={(e) => setBatchTitle(e.target.value)} placeholder="e.g., Q1 Backend Hiring" required /></div>
            <div className="space-y-2"><Label>Blueprint</Label>
              <select value={batchBlueprintId} onChange={(e) => setBatchBlueprintId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                <option value="">Select blueprint...</option>{blueprints.map((bp) => <option key={bp.id} value={bp.id}>{bp.title} - {bp.role}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>Deadline (optional)</Label><Input type="datetime-local" value={batchDeadline} onChange={(e) => setBatchDeadline(e.target.value)} /></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowBatchForm(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Create Batch</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Candidate Modal */}
      <Dialog open={showCandidateForm} onOpenChange={(open) => { setShowCandidateForm(open); if (!open) setCandCvFile(null); }}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>Add Candidate</DialogTitle></DialogHeader>
          <form onSubmit={handleAddCandidate} className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2"><Label>Name</Label><Input value={candName} onChange={(e) => setCandName(e.target.value)} placeholder="Candidate name" required /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={candEmail} onChange={(e) => setCandEmail(e.target.value)} placeholder="candidate@example.com" required /></div>
            <div className="space-y-2"><Label>Blueprint</Label>
              <select value={candBlueprint} onChange={(e) => setCandBlueprint(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                <option value="">Select blueprint...</option>{blueprints.map((bp) => <option key={bp.id} value={bp.id}>{bp.title} - {bp.role}</option>)}
              </select>
            </div>
            <div className="space-y-2"><Label>CV / Resume (optional)</Label>
              <Input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCandCvFile(e.target.files?.[0] ?? null)} className="text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary" />
              {candCvFile && <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><FileCheck2 className="h-3 w-3" /> {candCvFile.name}</p>}
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { setShowCandidateForm(false); setCandCvFile(null); }}>Cancel</Button>
              <Button type="submit" disabled={submitting || uploadingCv}>{submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}{uploadingCv ? 'Uploading CV...' : 'Add Candidate'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── TAB: Pipeline ────────────────────────────────────── */}
      {tab === 'pipeline' && (
        <>
          {/* Pipeline Stage Overview */}
          {candidates.length > 0 && (
            <Card className="mb-6">
              <CardContent className="py-4">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {PIPELINE_STAGES.map((stage, i) => {
                    const count = stageCounts[stage] || 0;
                    const cfg = STATUS_CONFIG[stage];
                    const isActive = statusFilter === stage;
                    return (
                      <div key={stage} className="flex items-center">
                        <button onClick={() => handleFilterChange(isActive ? null : stage)}
                          className={`flex flex-col items-center px-3 py-2 rounded-lg transition-colors min-w-[80px] ${isActive ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-muted'}`}>
                          <span className="text-lg font-bold">{count}</span>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">{cfg.label}</span>
                        </button>
                        {i < PIPELINE_STAGES.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground/40 shrink-0" />}
                      </div>
                    );
                  })}
                  <div className="border-l pl-2 ml-1 flex items-center gap-1">
                    {REJECTED_STAGES.map((stage) => (
                      <button key={stage} onClick={() => handleFilterChange(statusFilter === stage ? null : stage)}
                        className={`flex flex-col items-center px-3 py-2 rounded-lg transition-colors min-w-[70px] ${statusFilter === stage ? 'bg-destructive/10 ring-1 ring-destructive/30' : 'hover:bg-muted'}`}>
                        <span className="text-lg font-bold text-destructive">{stageCounts[stage] || 0}</span>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{STATUS_CONFIG[stage].label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {statusFilter && (
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Filtered: {STATUS_CONFIG[statusFilter]?.label}</Badge>
                    <button onClick={() => handleFilterChange(null)} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
                  </div>
                )}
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
                  const isConfigOpen = configBlueprintId === bp.id;
                  return (
                    <Card key={bp.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0"><Briefcase className="h-5 w-5 text-blue-500" /></div>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="text-xs capitalize">{bp.level}</Badge>
                            <Badge variant="secondary" className="text-[10px]">{bp.screeningMode === 'QUIZ_THEN_CHAT' ? 'Quiz → Chat' : bp.screeningMode === 'CHAT' ? 'Live Chat' : 'Quiz'}</Badge>
                            <button onClick={() => openConfig(bp.id)} className={`p-1.5 rounded-md transition-colors ${isConfigOpen ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground'}`}><Settings2 className="h-4 w-4" /></button>
                          </div>
                        </div>
                        <h3 className="font-semibold text-base mb-1">{bp.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{bp.role} &middot; {industry}</p>
                        {bp.focusAreas.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mb-4">{bp.focusAreas.slice(0, 3).map((a) => (<span key={a} className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-muted text-muted-foreground"><Target className="h-3 w-3" />{a}</span>))}</div>
                        )}
                        <div className="flex items-center justify-between pt-3 border-t">
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="h-3.5 w-3.5" /><span>{candCount} candidate{candCount !== 1 ? 's' : ''}</span></div>
                          <Button size="sm" variant="ghost" className="text-xs h-7" onClick={() => { setCandBlueprint(bp.id); setShowCandidateForm(true); setShowBlueprintForm(false); }}><Plus className="h-3 w-3 mr-1" /> Add</Button>
                        </div>
                      </div>
                      {isConfigOpen && (
                        <div className="border-t bg-muted/30 p-5">
                          {configLoading ? <div className="flex items-center justify-center py-4"><Loader2 className="h-4 w-4 animate-spin" /></div> : (
                            <div className="space-y-4">
                              <div className="flex items-center gap-2 mb-2"><Zap className="h-4 w-4 text-amber-500" /><span className="text-sm font-semibold">Pipeline Automation</span></div>
                              <div className="grid grid-cols-2 gap-4">
                                {[{ key: 'cvScoreThreshold' as const, label: 'CV Score Threshold' }, { key: 'interviewScoreThreshold' as const, label: 'Interview Score Threshold' }].map(({ key, label }) => (
                                  <div key={key} className="space-y-1.5">
                                    <Label className="text-xs">{label}</Label>
                                    <div className="flex items-center gap-2">
                                      <input type="range" min={0} max={100} value={(pipelineConfig[key] as number) ?? 60} onChange={(e) => setPipelineConfig((p) => ({ ...p, [key]: Number(e.target.value) }))} className="flex-1 h-2 rounded-lg appearance-none bg-muted cursor-pointer accent-primary" />
                                      <span className="text-xs font-mono w-8 text-right">{(pipelineConfig[key] as number) ?? 60}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                {[
                                  { key: 'autoInvite' as const, label: 'Auto-invite if CV passes' },
                                  { key: 'autoScore' as const, label: 'Auto-score interviews' },
                                  { key: 'autoRejectBelowCv' as const, label: 'Auto-reject low CVs' },
                                  { key: 'autoRejectBelowInterview' as const, label: 'Auto-reject low scores' },
                                ].map(({ key, label }) => (
                                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={!!pipelineConfig[key]} onChange={(e) => setPipelineConfig((p) => ({ ...p, [key]: e.target.checked }))} className="rounded border-input accent-primary" />
                                    <span className="text-xs font-medium">{label}</span>
                                  </label>
                                ))}
                              </div>
                              <Button size="sm" onClick={handleSaveConfig} disabled={configSaving} className="w-full">{configSaving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <CheckCircle className="h-3 w-3 mr-1" />}Save</Button>
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Candidates */}
          <h2 className="text-lg font-semibold mb-3">Candidates <span className="text-sm font-normal text-muted-foreground">({totalCandidates})</span></h2>
          {filteredCandidates.length === 0 ? (
            <Card className="text-center py-8"><CardContent><UserCheck className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" /><p className="text-muted-foreground">{statusFilter ? 'No candidates in this stage.' : 'No candidates yet.'}</p></CardContent></Card>
          ) : (
            <div className="space-y-3">
              {filteredCandidates.map((cand) => {
                const statusCfg = STATUS_CONFIG[cand.status] || STATUS_CONFIG.PENDING;
                const fitScore = cand.cvFitScore;
                const fitColor = fitScore != null ? fitScore >= 70 ? 'text-emerald-600' : fitScore >= 40 ? 'text-amber-600' : 'text-red-500' : '';
                const isExpanded = expandedCandId === cand.id;
                const cvData = cand.cvAnalysis as { fitScore?: number; strengths?: string[]; concerns?: string[]; skillsMatch?: { matched?: string[]; missing?: string[] } | string; experienceRelevance?: string; cultureFit?: string; summary?: string } | null;
                const reportData = cand.report as { overallScore?: number; dimensionScores?: Record<string, { score: number; feedback: string }>; strengths?: string[]; concerns?: string[]; summary?: string; suggestedFollowUp?: string[]; integrityScore?: number; integrityVerdict?: string; integrityNotes?: string } | null;
                const integrityData = (cand.interviewData as { integrity?: { tabSwitches?: number; pasteEvents?: number; rightClicks?: number; keystrokeCount?: number; totalCharsTyped?: number; burstEvents?: number; typingCadence?: number[]; focusLossDurations?: number[] } } | null)?.integrity;
                return (
                  <Card key={cand.id} className="hover:shadow-sm transition-shadow">
                    <div
                      className="p-4 cursor-pointer"
                      onClick={() => setExpandedCandId(isExpanded ? null : cand.id)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                            <h3 className="font-semibold">{cand.candidateName}</h3>
                            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${statusCfg.color}`}>{statusCfg.label}</span>
                          </div>
                          <p className="text-sm text-muted-foreground ml-6">{cand.candidateEmail}</p>
                          {cand.blueprint && <p className="text-xs text-muted-foreground mt-0.5 ml-6">{cand.blueprint.role} &middot; {cand.blueprint.industry}</p>}
                          <div className="flex items-center gap-3 mt-2 flex-wrap ml-6">
                            {cand.cvUrl && <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><FileCheck2 className="h-3 w-3" /> CV</span>}
                            {fitScore != null && <span className={`inline-flex items-center gap-1 text-xs font-medium ${fitColor}`}><Target className="h-3 w-3" /> CV: {fitScore}/100</span>}
                            {cand.overallScore != null && <span className="inline-flex items-center gap-1 text-xs font-medium text-primary"><BarChart3 className="h-3 w-3" /> Score: {cand.overallScore}/100</span>}
                            {cand.recommendation && <Badge variant={cand.recommendation.includes('YES') ? 'default' : cand.recommendation.includes('NO') ? 'destructive' : 'outline'} className="text-[10px] h-5">{cand.recommendation.replace(/_/g, ' ')}</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-1.5 shrink-0 flex-wrap justify-end" onClick={(e) => e.stopPropagation()}>
                          {cand.status === 'PENDING' && <Button size="sm" variant="outline" onClick={() => handleInvite(cand.id)}><Send className="h-3 w-3 mr-1" /> Invite</Button>}
                          {cand.status === 'COMPLETED' && <Button size="sm" onClick={() => handleScore(cand.id)} disabled={scoringId === cand.id}>{scoringId === cand.id ? <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Scoring...</> : <><BarChart3 className="h-3 w-3 mr-1" /> Score</>}</Button>}
                          {cand.status === 'INVITED' && <span className="flex items-center text-xs text-muted-foreground gap-1"><Clock className="h-3 w-3" /> Awaiting</span>}
                          {cand.status === 'HIRED' && <span className="flex items-center text-xs text-emerald-600 gap-1"><CheckCircle className="h-3 w-3" /> Hired</span>}
                          {PROMOTABLE.has(cand.status) && cand.status !== 'PENDING' && <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handlePromote(cand.id)}><ArrowUpRight className="h-3 w-3 mr-1" /> Promote</Button>}
                          {REJECTABLE.has(cand.status) && <Button size="sm" variant="ghost" className="text-xs h-7 text-destructive hover:text-destructive" onClick={() => handleReject(cand.id)}><Ban className="h-3 w-3 mr-1" /> Reject</Button>}
                        </div>
                      </div>
                    </div>

                    {/* ─── Expanded Detail Panel ─── */}
                    {isExpanded && (
                      <div className="border-t px-4 pb-4 pt-3 space-y-4 bg-muted/30">
                        {/* CV Analysis Section */}
                        {cvData && (
                          <div>
                            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><FileCheck2 className="h-4 w-4 text-cyan-600" /> CV Analysis</h4>
                            {cvData.summary && <p className="text-sm text-muted-foreground mb-3">{cvData.summary}</p>}
                            <div className="grid sm:grid-cols-2 gap-3">
                              {cvData.strengths && cvData.strengths.length > 0 && (
                                <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3">
                                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5 flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> Strengths</p>
                                  <ul className="space-y-1">
                                    {cvData.strengths.map((s, i) => <li key={i} className="text-xs text-emerald-800 dark:text-emerald-300">&bull; {s}</li>)}
                                  </ul>
                                </div>
                              )}
                              {cvData.concerns && cvData.concerns.length > 0 && (
                                <div className="rounded-lg bg-red-500/5 border border-red-500/20 p-3">
                                  <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1.5 flex items-center gap-1"><ThumbsDown className="h-3 w-3" /> Concerns</p>
                                  <ul className="space-y-1">
                                    {cvData.concerns.map((c, i) => <li key={i} className="text-xs text-red-800 dark:text-red-300">&bull; {c}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                              {cvData.skillsMatch && <span><strong>Skills Match:</strong> {typeof cvData.skillsMatch === 'string' ? cvData.skillsMatch : `${(cvData.skillsMatch as { matched?: string[] }).matched?.join(', ') || 'None'} | Missing: ${(cvData.skillsMatch as { missing?: string[] }).missing?.join(', ') || 'None'}`}</span>}
                              {cvData.experienceRelevance && <span><strong>Experience:</strong> {cvData.experienceRelevance}</span>}
                              {cvData.cultureFit && <span><strong>Culture Fit:</strong> {cvData.cultureFit}</span>}
                            </div>
                          </div>
                        )}

                        {/* Interview Report Section */}
                        {reportData && (
                          <div>
                            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5"><BarChart3 className="h-4 w-4 text-purple-600" /> Interview Report</h4>
                            {reportData.summary && <p className="text-sm text-muted-foreground mb-3">{reportData.summary}</p>}

                            {/* Dimension Scores */}
                            {reportData.dimensionScores && Object.keys(reportData.dimensionScores).length > 0 && (
                              <div className="space-y-2 mb-3">
                                {Object.entries(reportData.dimensionScores).map(([dim, data]) => (
                                  <div key={dim}>
                                    <div className="flex items-center justify-between mb-0.5">
                                      <span className="text-xs font-medium capitalize">{dim.replace(/([A-Z])/g, ' $1').trim()}</span>
                                      <span className="text-xs font-bold">{data.score}/10</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                      <div className={`h-full rounded-full ${data.score >= 7 ? 'bg-emerald-500' : data.score >= 5 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${data.score * 10}%` }} />
                                    </div>
                                    {data.feedback && <p className="text-[11px] text-muted-foreground mt-0.5">{data.feedback}</p>}
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="grid sm:grid-cols-2 gap-3">
                              {reportData.strengths && reportData.strengths.length > 0 && (
                                <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3">
                                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5 flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> Strengths</p>
                                  <ul className="space-y-1">
                                    {reportData.strengths.map((s, i) => <li key={i} className="text-xs text-emerald-800 dark:text-emerald-300">&bull; {s}</li>)}
                                  </ul>
                                </div>
                              )}
                              {reportData.concerns && reportData.concerns.length > 0 && (
                                <div className="rounded-lg bg-red-500/5 border border-red-500/20 p-3">
                                  <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1.5 flex items-center gap-1"><ThumbsDown className="h-3 w-3" /> Concerns</p>
                                  <ul className="space-y-1">
                                    {reportData.concerns.map((c, i) => <li key={i} className="text-xs text-red-800 dark:text-red-300">&bull; {c}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>

                            {/* Integrity Verdict */}
                            {reportData.integrityVerdict && reportData.integrityVerdict !== 'CLEAN' && (
                              <div className="mt-3 rounded-lg bg-amber-500/5 border border-amber-500/20 p-3">
                                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1 flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> Integrity: {reportData.integrityVerdict} ({reportData.integrityScore}/100)</p>
                                {reportData.integrityNotes && <p className="text-xs text-amber-800 dark:text-amber-300">{reportData.integrityNotes}</p>}
                              </div>
                            )}
                            {reportData.integrityVerdict === 'CLEAN' && (
                              <p className="mt-2 text-xs text-emerald-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Integrity: Clean ({reportData.integrityScore}/100)</p>
                            )}

                            {/* Raw Behavioral Evidence */}
                            {integrityData && (
                              <div className="mt-3 rounded-lg bg-slate-500/5 border border-slate-500/20 p-3">
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1"><Eye className="h-3 w-3" /> Behavioral Monitoring Data</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                  <div className="rounded bg-background border p-2 text-center">
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{integrityData.tabSwitches ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground">Tab Switches</p>
                                  </div>
                                  <div className="rounded bg-background border p-2 text-center">
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{integrityData.pasteEvents ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground">Paste Events</p>
                                  </div>
                                  <div className="rounded bg-background border p-2 text-center">
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{integrityData.rightClicks ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-0.5"><MousePointer className="h-2.5 w-2.5" /> Right Clicks</p>
                                  </div>
                                  <div className={`rounded bg-background border p-2 text-center ${(integrityData.burstEvents ?? 0) > 0 ? 'border-red-400 bg-red-500/5' : ''}`}>
                                    <p className={`text-lg font-bold ${(integrityData.burstEvents ?? 0) > 0 ? 'text-red-600' : 'text-slate-800 dark:text-slate-200'}`}>{integrityData.burstEvents ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground">AI Burst Injections</p>
                                  </div>
                                  <div className="rounded bg-background border p-2 text-center">
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-0.5"><Keyboard className="h-3.5 w-3.5" /> {integrityData.keystrokeCount ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground">Keystrokes</p>
                                  </div>
                                  <div className="rounded bg-background border p-2 text-center">
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{integrityData.totalCharsTyped ?? 0}</p>
                                    <p className="text-[10px] text-muted-foreground">Chars Produced</p>
                                  </div>
                                </div>
                                {/* Keystroke ratio indicator */}
                                {(integrityData.keystrokeCount != null && integrityData.totalCharsTyped != null && integrityData.totalCharsTyped > 0) && (() => {
                                  const ratio = integrityData.totalCharsTyped! / Math.max(integrityData.keystrokeCount!, 1);
                                  const isSuspicious = ratio > 2;
                                  return (
                                    <div className={`mt-2 rounded px-2.5 py-1.5 text-xs flex items-center justify-between ${isSuspicious ? 'bg-red-500/10 text-red-700 dark:text-red-400' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'}`}>
                                      <span>Char-to-Keystroke Ratio: <strong>{ratio.toFixed(1)}x</strong></span>
                                      <span>{isSuspicious ? 'Suspicious — text likely injected by AI tool' : 'Normal — consistent with manual typing'}</span>
                                    </div>
                                  );
                                })()}
                                {/* Typing cadence summary */}
                                {integrityData.typingCadence && integrityData.typingCadence.length > 0 && (() => {
                                  const cadence = integrityData.typingCadence!;
                                  const max = Math.max(...cadence);
                                  const avg = cadence.reduce((a, b) => a + b, 0) / cadence.length;
                                  const spikes = cadence.filter((c) => c > 15).length;
                                  return (
                                    <div className={`mt-1.5 rounded px-2.5 py-1.5 text-xs flex items-center justify-between ${spikes > 0 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-slate-500/5 text-muted-foreground'}`}>
                                      <span>Typing Speed: avg <strong>{avg.toFixed(1)}</strong> cps, peak <strong>{max.toFixed(1)}</strong> cps</span>
                                      <span>{spikes > 0 ? `${spikes} high-speed spike${spikes !== 1 ? 's' : ''} detected` : 'No anomalies'}</span>
                                    </div>
                                  );
                                })()}
                                {/* Focus loss durations */}
                                {integrityData.focusLossDurations && integrityData.focusLossDurations.length > 0 && (
                                  <div className="mt-1.5 rounded px-2.5 py-1.5 text-xs bg-slate-500/5 text-muted-foreground">
                                    Focus losses: {integrityData.focusLossDurations.map((d, i) => <span key={i} className={`inline-block mx-0.5 px-1 rounded ${d > 10000 ? 'bg-red-500/15 text-red-600' : 'bg-slate-200 dark:bg-slate-700'}`}>{(d / 1000).toFixed(1)}s</span>)}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Suggested Follow-Up */}
                            {reportData.suggestedFollowUp && reportData.suggestedFollowUp.length > 0 && (
                              <div className="mt-3">
                                <p className="text-xs font-semibold mb-1 flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-blue-500" /> Suggested Follow-Up Topics</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {reportData.suggestedFollowUp.map((t, i) => <Badge key={i} variant="secondary" className="text-[10px]">{t}</Badge>)}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* No data message */}
                        {!cvData && !reportData && (
                          <p className="text-sm text-muted-foreground">No analysis data available yet.</p>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {(candPage - 1) * CANDIDATES_PER_PAGE + 1}-{Math.min(candPage * CANDIDATES_PER_PAGE, totalCandidates)} of {totalCandidates}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" disabled={candPage <= 1} onClick={() => loadCandidatesPage(candPage - 1, statusFilter)}>
                      Previous
                    </Button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const start = Math.max(1, Math.min(candPage - 2, totalPages - 4));
                      const p = start + i;
                      if (p > totalPages) return null;
                      return (
                        <Button key={p} variant={p === candPage ? 'default' : 'outline'} size="sm" className="w-9" onClick={() => loadCandidatesPage(p, statusFilter)}>
                          {p}
                        </Button>
                      );
                    })}
                    <Button variant="outline" size="sm" disabled={candPage >= totalPages} onClick={() => loadCandidatesPage(candPage + 1, statusFilter)}>
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ─── TAB: Batches ─────────────────────────────────────── */}
      {tab === 'batches' && !selectedBatch && (
        <div>
          {batches.length === 0 ? (
            <Card className="text-center py-8"><CardContent><Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" /><p className="text-muted-foreground">No batches yet. Create a batch to start bulk screening.</p></CardContent></Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {batches.map((batch) => {
                const bStatus = BATCH_STATUS_CONFIG[batch.status] || BATCH_STATUS_CONFIG.DRAFT;
                return (
                  <Card key={batch.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={async () => {
                    if (!teamId) return;
                    const full = await screeningService.getBatch(teamId, batch.id);
                    setSelectedBatch(full);
                  }}>
                    <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500" />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-2">
                        <Package className="h-5 w-5 text-purple-500" />
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${bStatus.color}`}>{bStatus.label}</span>
                      </div>
                      <h3 className="font-semibold mb-1">{batch.title}</h3>
                      {batch.blueprint && <p className="text-sm text-muted-foreground">{batch.blueprint.role} &middot; {batch.blueprint.industry}</p>}
                      <div className="flex items-center gap-3 mt-3 pt-3 border-t text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {batch._count?.candidates ?? 0}</span>
                        {batch.deadline && <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(batch.deadline).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Batch Detail View */}
      {tab === 'batches' && selectedBatch && (
        <div>
          <button onClick={() => setSelectedBatch(null)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">&larr; Back to batches</button>
          <Card className="mb-6">
            <CardContent className="py-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{selectedBatch.title}</h2>
                  {selectedBatch.blueprint && <p className="text-muted-foreground">{selectedBatch.blueprint.role} &middot; {selectedBatch.blueprint.industry}</p>}
                  {selectedBatch.deadline && <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Deadline: {new Date(selectedBatch.deadline).toLocaleString()}</p>}
                </div>
                <div className="flex gap-2">
                  {(selectedBatch.status === 'DRAFT' || selectedBatch.status === 'CV_REVIEW') && (
                    <Button size="sm" onClick={handleStartBatch} disabled={submitting}>
                      {submitting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Play className="h-3 w-3 mr-1" />}
                      Start Batch
                    </Button>
                  )}
                  {(selectedBatch.status === 'INTERVIEWING' || selectedBatch.status === 'EVALUATING') && (
                    <Button size="sm" onClick={handleEvaluateBatch} disabled={submitting}>
                      {submitting ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <ClipboardCheck className="h-3 w-3 mr-1" />}
                      Evaluate All
                    </Button>
                  )}
                  <Badge className={BATCH_STATUS_CONFIG[selectedBatch.status]?.color}>{BATCH_STATUS_CONFIG[selectedBatch.status]?.label}</Badge>
                </div>
              </div>

              {/* Bulk CV Upload */}
              {(selectedBatch.status === 'DRAFT' || selectedBatch.status === 'CV_REVIEW') && (
                <div className="border rounded-lg p-4 bg-muted/30">
                  <div className="flex items-center gap-2 mb-3"><Upload className="h-4 w-4 text-primary" /><span className="text-sm font-semibold">Bulk CV Upload</span></div>
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <Input type="file" accept=".pdf,.doc,.docx" multiple onChange={(e) => setBatchCvFiles(e.target.files)} className="text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary" />
                      {batchCvFiles && <p className="text-xs text-muted-foreground mt-1">{batchCvFiles.length} file(s) selected</p>}
                    </div>
                    <Button size="sm" onClick={handleUploadBatchCvs} disabled={!batchCvFiles || uploadingBatchCvs}>
                      {uploadingBatchCvs ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Upload className="h-3 w-3 mr-1" />}
                      Upload & Analyze
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Batch Candidates */}
          <h3 className="text-base font-semibold mb-3">Candidates ({selectedBatch.candidates?.length ?? 0})</h3>
          <div className="space-y-2">
            {selectedBatch.candidates?.map((cand) => {
              const statusCfg = STATUS_CONFIG[cand.status] || STATUS_CONFIG.PENDING;
              const fitScore = cand.cvFitScore;
              const fitColor = fitScore != null ? fitScore >= 70 ? 'text-emerald-600' : fitScore >= 40 ? 'text-amber-600' : 'text-red-500' : '';
              return (
                <Card key={cand.id} className="p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{cand.candidateName}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusCfg.color}`}>{statusCfg.label}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        {cand.candidateEmail && <span className="text-xs text-muted-foreground">{cand.candidateEmail}</span>}
                        {fitScore != null && <span className={`text-xs font-medium ${fitColor}`}>CV: {fitScore}/100</span>}
                        {cand.overallScore != null && <span className="text-xs font-medium text-primary">Score: {cand.overallScore}/100</span>}
                        {cand.recommendation && <Badge variant={cand.recommendation.includes('YES') ? 'default' : cand.recommendation.includes('NO') ? 'destructive' : 'outline'} className="text-[9px] h-4">{cand.recommendation.replace(/_/g, ' ')}</Badge>}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── TAB: Company Standards ───────────────────────────── */}
      {tab === 'standards' && (
        <div className="max-w-3xl">
          {standards ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> {standards.companyName || 'Company Standards'}</CardTitle>
                  {standards.aiGenerated && <Badge variant="outline" className="text-xs"><Sparkles className="h-3 w-3 mr-1" /> AI Generated</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {standards.mustHaveSkills.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Must-Have Skills</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1">{standards.mustHaveSkills.map((s) => <Badge key={s} variant="default" className="text-xs">{s}</Badge>)}</div>
                  </div>
                )}
                {standards.niceToHaveSkills.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Nice-to-Have Skills</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1">{standards.niceToHaveSkills.map((s) => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}</div>
                  </div>
                )}
                {standards.techStack.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Tech Stack</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1">{standards.techStack.map((s) => <Badge key={s} variant="outline" className="text-xs font-mono">{s}</Badge>)}</div>
                  </div>
                )}
                {standards.cultureValues.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Culture Values</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1">{standards.cultureValues.map((v) => <Badge key={v} variant="outline" className="text-xs">{v}</Badge>)}</div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {standards.experienceRange && <div><span className="text-muted-foreground text-xs block">Experience</span><span className="font-medium">{standards.experienceRange}</span></div>}
                  {standards.educationPreference && <div><span className="text-muted-foreground text-xs block">Education</span><span className="font-medium">{standards.educationPreference}</span></div>}
                  {standards.workStyle && <div><span className="text-muted-foreground text-xs block">Work Style</span><span className="font-medium">{standards.workStyle}</span></div>}
                </div>
                <Button variant="outline" size="sm" onClick={() => setStandards(null)}>Re-generate Standards</Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Generate Company Standards</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Answer a few questions about your company and AI will generate hiring standards used to evaluate all candidates.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Company Name *</Label><Input value={stdCompanyName} onChange={(e) => setStdCompanyName(e.target.value)} placeholder="Acme Corp" /></div>
                  <div className="space-y-2"><Label>Industry *</Label>
                    <select value={stdIndustry} onChange={(e) => setStdIndustry(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select...</option>{INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2"><Label>Company Size</Label><Input value={stdCompanySize} onChange={(e) => setStdCompanySize(e.target.value)} placeholder="e.g., 50-200 employees" /></div>
                  <div className="space-y-2"><Label>Primary Tech Stack</Label><Input value={stdTech} onChange={(e) => setStdTech(e.target.value)} placeholder="React, Node.js, AWS (comma-separated)" /></div>
                  <div className="sm:col-span-2 space-y-2"><Label>Company Description</Label><Textarea value={stdDescription} onChange={(e) => setStdDescription(e.target.value)} placeholder="Brief description of what your company does..." rows={2} /></div>
                  <div className="sm:col-span-2 space-y-2"><Label>Core Values</Label><Input value={stdValues} onChange={(e) => setStdValues(e.target.value)} placeholder="Innovation, Collaboration, Speed (comma-separated)" /></div>
                  <div className="sm:col-span-2">
                    <Button onClick={handleGenerateStandards} disabled={generatingStandards || !stdCompanyName || !stdIndustry}>
                      {generatingStandards ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                      Generate Standards with AI
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
