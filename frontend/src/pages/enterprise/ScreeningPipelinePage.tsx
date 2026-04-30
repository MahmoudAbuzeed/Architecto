import { useEffect, useState } from 'react';
import {
  screeningService,
  type CandidateScreening, type InterviewBlueprint, type PipelineConfig,
  type CompanyStandards, type ScreeningBatch, type BlueprintStep, type StepType, type FullReport,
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
  Keyboard, MousePointer, Eye, Mail, Image as ImageIcon, ListOrdered, Wand2, Trash2, RefreshCw, FileText, X,
} from 'lucide-react';
import { StepPreview } from '@/components/screening/StepPreview';
import { JobDescriptionEditor } from '@/components/screening/JobDescriptionEditor';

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
    autoInvite: false, autoScore: false, autoRejectBelowCv: false, autoRejectBelowQuiz: false,
    autoRejectBelowInterview: false, autoNotifyOnPass: false,
  });

  // Blueprint Steps editor (Phase 5)
  const [stepsBlueprintId, setStepsBlueprintId] = useState<string | null>(null);
  const [steps, setSteps] = useState<BlueprintStep[]>([]);
  const [stepsLoading, setStepsLoading] = useState(false);
  const [stepDraft, setStepDraft] = useState<{ name: string; type: StepType; durationMinutes: number; companyRequirements: string }>({ name: '', type: 'CUSTOM', durationMinutes: 10, companyRequirements: '' });
  const [refiningStepId, setRefiningStepId] = useState<string | null>(null);

  // Logo upload state (Phase 1)
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Standards inline-edit state
  const [standardsError, setStandardsError] = useState<string | null>(null);
  const [savingStandards, setSavingStandards] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState<Record<string, string>>({});
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>('');

  // Job description editor — which blueprint card has it open
  const [jdOpenBlueprintId, setJdOpenBlueprintId] = useState<string | null>(null);

  // Manual email + full report (Phases 3 + 6)
  const [emailingId, setEmailingId] = useState<string | null>(null);
  const [reanalyzingId, setReanalyzingId] = useState<string | null>(null);
  const [fullReportId, setFullReportId] = useState<string | null>(null);
  const [fullReport, setFullReport] = useState<FullReport | null>(null);
  const [fullReportLoading, setFullReportLoading] = useState(false);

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
    if (!candCvFile) {
      alert('Please attach a CV — required so we can score the candidate before you send the task.');
      return;
    }
    setSubmitting(true);
    try {
      setUploadingCv(true);
      const token = localStorage.getItem('accessToken') ?? '';
      const res = await fetch('/api/upload/cv', { method: 'POST', headers: { 'Content-Type': candCvFile.type, Authorization: `Bearer ${token}` }, body: candCvFile });
      if (!res.ok) throw new Error('CV upload failed');
      const { url: cvUrl } = (await res.json()) as { url: string };
      setUploadingCv(false);

      const cand = await screeningService.addCandidate(teamId, { candidateName: candName, candidateEmail: candEmail, blueprintId: candBlueprint, cvUrl });
      setCandidates((prev) => [cand, ...prev]);
      setShowCandidateForm(false);
      setCandName(''); setCandEmail(''); setCandBlueprint(''); setCandCvFile(null);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || (err as Error).message || 'Failed to add candidate';
      alert(friendlyUploadError(msg));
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

  async function handleInviteWithGate(cand: CandidateScreening) {
    if (!teamId) return;
    const threshold = cand.cvFitScore != null ? Number(pipelineConfig.cvScoreThreshold ?? 60) : null;
    if (cand.cvFitScore == null) {
      const ok = window.confirm('No CV score yet. Send the task anyway?');
      if (!ok) return;
    } else if (threshold != null && cand.cvFitScore < threshold) {
      const ok = window.confirm(`CV scored ${cand.cvFitScore}/100, below your ${threshold} threshold. Send the task anyway?`);
      if (!ok) return;
    }
    await handleInvite(cand.id);
  }

  async function handleSendAcceptanceEmail(id: string) {
    if (!teamId) return;
    setEmailingId(id);
    try {
      const updated = await screeningService.sendAcceptanceEmail(teamId, id);
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to send acceptance email';
      alert(msg);
    } finally { setEmailingId(null); }
  }

  async function handleSendRejectionEmail(id: string) {
    if (!teamId) return;
    setEmailingId(id);
    try {
      const updated = await screeningService.sendRejectionEmail(teamId, id);
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to send rejection email';
      alert(msg);
    } finally { setEmailingId(null); }
  }

  async function handleReanalyzeCv(id: string) {
    if (!teamId) return;
    setReanalyzingId(id);
    try {
      const updated = await screeningService.reanalyzeCv(teamId, id);
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to reanalyze CV';
      alert(msg);
    } finally { setReanalyzingId(null); }
  }

  async function openFullReport(id: string) {
    if (!teamId) return;
    setFullReportId(id);
    setFullReportLoading(true);
    setFullReport(null);
    try {
      const r = await screeningService.getFullReport(teamId, id);
      setFullReport(r);
    } finally { setFullReportLoading(false); }
  }

  // ─── Steps Handlers (Phase 5) ───────────────────────────────

  async function openSteps(blueprintId: string) {
    if (!teamId) return;
    setStepsBlueprintId(blueprintId);
    setStepsLoading(true);
    try {
      const list = await screeningService.listSteps(teamId, blueprintId);
      setSteps(list);
    } finally { setStepsLoading(false); }
  }

  async function handleCreateStep() {
    if (!teamId || !stepsBlueprintId || !stepDraft.name) return;
    const created = await screeningService.createStep(teamId, stepsBlueprintId, {
      name: stepDraft.name,
      type: stepDraft.type,
      order: steps.length,
      durationMinutes: stepDraft.durationMinutes,
      companyRequirements: stepDraft.companyRequirements || undefined,
    });
    setSteps((prev) => [...prev, created]);
    setStepDraft({ name: '', type: 'CUSTOM', durationMinutes: 10, companyRequirements: '' });
  }

  async function handleUpdateStepRequirements(stepId: string, companyRequirements: string) {
    if (!teamId || !stepsBlueprintId) return;
    const updated = await screeningService.updateStep(teamId, stepsBlueprintId, stepId, { companyRequirements });
    setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
  }

  async function handleRefineStep(stepId: string) {
    if (!teamId || !stepsBlueprintId) return;
    setRefiningStepId(stepId);
    try {
      const updated = await screeningService.refineStep(teamId, stepsBlueprintId, stepId);
      setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Refine failed';
      alert(msg);
    } finally { setRefiningStepId(null); }
  }

  async function handleDeleteStep(stepId: string) {
    if (!teamId || !stepsBlueprintId) return;
    if (!window.confirm('Delete this step?')) return;
    await screeningService.deleteStep(teamId, stepsBlueprintId, stepId);
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
  }

  async function handleSaveStepContent(stepId: string, patch: { generatedContent: unknown }) {
    if (!teamId || !stepsBlueprintId) return;
    const updated = await screeningService.updateStepContent(teamId, stepsBlueprintId, stepId, patch);
    setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
  }

  // ─── Job Description Handlers ───────────────────────────────

  async function handleGenerateJobDescription(blueprintId: string) {
    if (!teamId) return;
    const updated = await screeningService.generateJobDescription(teamId, blueprintId);
    setBlueprints((prev) => prev.map((bp) => (bp.id === blueprintId ? { ...bp, jobDescription: updated.jobDescription } : bp)));
  }

  async function handleSaveJobDescription(blueprintId: string, markdown: string) {
    if (!teamId) return;
    const updated = await screeningService.updateJobDescription(teamId, blueprintId, markdown);
    setBlueprints((prev) => prev.map((bp) => (bp.id === blueprintId ? { ...bp, jobDescription: updated.jobDescription } : bp)));
  }

  // ─── Standards Handlers ─────────────────────────────────────

  function friendlyUploadError(rawMsg: string): string {
    if (rawMsg.includes('S3 bucket not configured')) {
      return 'File storage (S3) is not configured on the backend. Add AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY to backend/.env and restart the backend.';
    }
    return rawMsg;
  }

  async function uploadLogoFile(file: File): Promise<{ url?: string; error?: string }> {
    const token = localStorage.getItem('accessToken') ?? '';
    const res = await fetch('/api/upload/logo', { method: 'POST', headers: { 'Content-Type': file.type, Authorization: `Bearer ${token}` }, body: file });
    if (res.ok) {
      const { url } = (await res.json()) as { url: string };
      return { url };
    }
    const errBody = await res.json().catch(() => null) as { message?: string } | null;
    return { error: friendlyUploadError(errBody?.message ?? 'Logo upload failed') };
  }

  async function handleGenerateStandards() {
    if (!teamId || !stdCompanyName || !stdIndustry) return;
    setGeneratingStandards(true);
    setStandardsError(null);
    let logoWarning: string | null = null;
    try {
      let logoUrl: string | undefined;
      if (logoFile) {
        setUploadingLogo(true);
        const { url, error } = await uploadLogoFile(logoFile);
        logoUrl = url;
        if (error) logoWarning = `Standards generated, but the logo upload failed. ${error}`;
        setUploadingLogo(false);
      }
      const result = await screeningService.generateStandards(teamId, {
        companyName: stdCompanyName,
        industry: stdIndustry,
        companySize: stdCompanySize || undefined,
        companyDescription: stdDescription || undefined,
        keyValues: stdValues ? stdValues.split(',').map((v) => v.trim()).filter(Boolean) : undefined,
        primaryTech: stdTech ? stdTech.split(',').map((v) => v.trim()).filter(Boolean) : undefined,
      });
      const finalStandards = logoUrl
        ? await screeningService.updateStandards(teamId, { logoUrl })
        : result;
      setStandards(finalStandards);
      setLogoFile(null);
      if (logoWarning) setStandardsError(logoWarning);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || (err as Error).message || 'Failed to generate standards';
      setStandardsError(friendlyUploadError(msg));
    } finally { setGeneratingStandards(false); setUploadingLogo(false); }
  }

  async function handleUploadLogoExisting() {
    if (!teamId || !logoFile) return;
    setUploadingLogo(true);
    setStandardsError(null);
    try {
      const { url, error } = await uploadLogoFile(logoFile);
      if (error || !url) throw new Error(error || 'Logo upload failed');
      const updated = await screeningService.updateStandards(teamId, { logoUrl: url });
      setStandards(updated);
      setLogoFile(null);
    } catch (err) {
      setStandardsError((err as Error).message || 'Logo upload failed');
    } finally { setUploadingLogo(false); }
  }

  // ─── Standards inline-edit helpers ─────────────────────────

  async function saveStandardsField(patch: Partial<CompanyStandards>) {
    if (!teamId) return;
    setSavingStandards(true);
    setStandardsError(null);
    try {
      const updated = await screeningService.updateStandards(teamId, patch);
      setStandards(updated);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || (err as Error).message || 'Failed to save';
      setStandardsError(msg);
    } finally { setSavingStandards(false); }
  }

  type ListField = 'mustHaveSkills' | 'niceToHaveSkills' | 'techStack' | 'cultureValues';

  async function handleAddStandardItem(field: ListField) {
    const value = (newSkillInput[field] ?? '').trim();
    if (!value || !standards) return;
    if (standards[field].includes(value)) {
      setNewSkillInput((p) => ({ ...p, [field]: '' }));
      return;
    }
    await saveStandardsField({ [field]: [...standards[field], value] } as Partial<CompanyStandards>);
    setNewSkillInput((p) => ({ ...p, [field]: '' }));
  }

  async function handleRemoveStandardItem(field: ListField, value: string) {
    if (!standards) return;
    await saveStandardsField({ [field]: standards[field].filter((s) => s !== value) } as Partial<CompanyStandards>);
  }

  function startStandardEdit(field: string, current: string | null | undefined) {
    setEditingField(field);
    setEditingDraft(current ?? '');
  }

  function cancelStandardEdit() {
    setEditingField(null);
    setEditingDraft('');
  }

  async function commitStandardEdit() {
    if (!editingField || !standards) return;
    const current = (standards as unknown as Record<string, unknown>)[editingField];
    if ((current ?? '') === editingDraft) {
      cancelStandardEdit();
      return;
    }
    await saveStandardsField({ [editingField]: editingDraft } as Partial<CompanyStandards>);
    cancelStandardEdit();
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
      const candidatesData: Array<{ candidateName: string; candidateEmail: string; cvUrl: string }> = [];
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
            <div className="space-y-2 sm:col-span-2"><Label>CV / Resume <span className="text-red-500">*</span></Label>
              <Input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCandCvFile(e.target.files?.[0] ?? null)} className="text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary" required />
              <p className="text-xs text-muted-foreground">CV is required so we can score the candidate before you send the task.</p>
              {candCvFile && <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><FileCheck2 className="h-3 w-3" /> {candCvFile.name}</p>}
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { setShowCandidateForm(false); setCandCvFile(null); }}>Cancel</Button>
              <Button type="submit" disabled={submitting || uploadingCv || !candCvFile}>{submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}{uploadingCv ? 'Uploading CV...' : submitting ? 'Analyzing CV...' : 'Add Candidate'}</Button>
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
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className={`text-xs h-7 ${jdOpenBlueprintId === bp.id ? 'bg-primary/10 text-primary' : ''}`} onClick={() => setJdOpenBlueprintId((cur) => (cur === bp.id ? null : bp.id))}>
                              <FileText className="h-3 w-3 mr-1" /> JD{bp.jobDescription ? ' ✓' : ''}
                            </Button>
                            <Button size="sm" variant="ghost" className="text-xs h-7" onClick={() => openSteps(bp.id)}><ListOrdered className="h-3 w-3 mr-1" /> Steps</Button>
                            <Button size="sm" variant="ghost" className="text-xs h-7" onClick={() => { setCandBlueprint(bp.id); setShowCandidateForm(true); setShowBlueprintForm(false); }}><Plus className="h-3 w-3 mr-1" /> Add</Button>
                          </div>
                        </div>
                      </div>
                      {jdOpenBlueprintId === bp.id && (
                        <div className="border-t bg-muted/20 p-4">
                          <JobDescriptionEditor
                            jobDescription={bp.jobDescription}
                            onGenerate={() => handleGenerateJobDescription(bp.id)}
                            onSave={(md) => handleSaveJobDescription(bp.id, md)}
                          />
                        </div>
                      )}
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
                                  { key: 'autoRejectBelowCv' as const, label: 'Auto-reject low CVs (sends email)' },
                                  { key: 'autoRejectBelowQuiz' as const, label: 'Auto-reject failed quizzes (sends email)' },
                                  { key: 'autoRejectBelowInterview' as const, label: 'Auto-reject low scores (sends email)' },
                                  { key: 'autoNotifyOnPass' as const, label: 'Auto-send acceptance email on pass' },
                                ].map(({ key, label }) => (
                                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={!!pipelineConfig[key]} onChange={(e) => setPipelineConfig((p) => ({ ...p, [key]: e.target.checked }))} className="rounded border-input accent-primary" />
                                    <span className="text-xs font-medium">{label}</span>
                                  </label>
                                ))}
                              </div>
                              <p className="text-[11px] text-muted-foreground">Manual by default — accept/reject emails are only sent when you explicitly click the button on a candidate. Toggle the auto flags above to opt in.</p>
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
                            {cand.cvUrl && fitScore == null && <button onClick={(e) => { e.stopPropagation(); handleReanalyzeCv(cand.id); }} className="inline-flex items-center gap-1 text-xs text-amber-600 hover:underline"><RefreshCw className={`h-3 w-3 ${reanalyzingId === cand.id ? 'animate-spin' : ''}`} /> {reanalyzingId === cand.id ? 'Scoring...' : 'Score CV'}</button>}
                            {cand.stepResults && cand.stepResults.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-xs text-blue-600">
                                <ListOrdered className="h-3 w-3" />
                                Step {(cand.currentStepIndex ?? cand.stepResults.findIndex((s) => s.status !== 'COMPLETED')) + 1}/{cand.stepResults.length}
                                {(() => {
                                  const idx = cand.currentStepIndex ?? cand.stepResults.findIndex((s) => s.status !== 'COMPLETED');
                                  const step = idx >= 0 ? cand.stepResults[idx] : null;
                                  return step?.name ? `: ${step.name}` : '';
                                })()}
                              </span>
                            )}
                            {cand.overallScore != null && <span className="inline-flex items-center gap-1 text-xs font-medium text-primary"><BarChart3 className="h-3 w-3" /> Score: {cand.overallScore}/100</span>}
                            {cand.recommendation && <Badge variant={cand.recommendation.includes('YES') ? 'default' : cand.recommendation.includes('NO') ? 'destructive' : 'outline'} className="text-[10px] h-5">{cand.recommendation.replace(/_/g, ' ')}</Badge>}
                            {cand.acceptanceEmailSentAt && <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600" title={`Acceptance email sent ${new Date(cand.acceptanceEmailSentAt).toLocaleString()}`}><Mail className="h-3 w-3" /> Accepted</span>}
                            {cand.rejectionEmailSentAt && <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground" title={`Rejection email sent ${new Date(cand.rejectionEmailSentAt).toLocaleString()}`}><Mail className="h-3 w-3" /> Rejected</span>}
                          </div>
                        </div>
                        <div className="flex gap-1.5 shrink-0 flex-wrap justify-end" onClick={(e) => e.stopPropagation()}>
                          {cand.status === 'PENDING' && <Button size="sm" variant="outline" onClick={() => handleInviteWithGate(cand)}><Send className="h-3 w-3 mr-1" /> Send Task</Button>}
                          {cand.status === 'COMPLETED' && <Button size="sm" onClick={() => handleScore(cand.id)} disabled={scoringId === cand.id}>{scoringId === cand.id ? <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Scoring...</> : <><BarChart3 className="h-3 w-3 mr-1" /> Score</>}</Button>}
                          {cand.status === 'INVITED' && <span className="flex items-center text-xs text-muted-foreground gap-1"><Clock className="h-3 w-3" /> Awaiting</span>}
                          {cand.status === 'HIRED' && <span className="flex items-center text-xs text-emerald-600 gap-1"><CheckCircle className="h-3 w-3" /> Hired</span>}
                          {PROMOTABLE.has(cand.status) && cand.status !== 'PENDING' && <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handlePromote(cand.id)}><ArrowUpRight className="h-3 w-3 mr-1" /> Promote</Button>}
                          {REJECTABLE.has(cand.status) && <Button size="sm" variant="ghost" className="text-xs h-7 text-destructive hover:text-destructive" onClick={() => handleReject(cand.id)}><Ban className="h-3 w-3 mr-1" /> Reject</Button>}
                          {(cand.status === 'PASSED' || cand.status === 'HIRED' || cand.status === 'HUMAN_REVIEW' || cand.status === 'REVIEWED') && (
                            <Button size="sm" variant="outline" className="text-xs h-7 text-emerald-600 hover:text-emerald-700" disabled={!!cand.acceptanceEmailSentAt || emailingId === cand.id} onClick={() => handleSendAcceptanceEmail(cand.id)} title={cand.acceptanceEmailSentAt ? `Sent ${new Date(cand.acceptanceEmailSentAt).toLocaleString()}` : 'Send acceptance email'}>
                              {emailingId === cand.id ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Mail className="h-3 w-3 mr-1" />} {cand.acceptanceEmailSentAt ? 'Acceptance sent' : 'Send acceptance'}
                            </Button>
                          )}
                          {(cand.status === 'REJECTED' || cand.status === 'CV_REJECTED') && (
                            <Button size="sm" variant="outline" className="text-xs h-7" disabled={!!cand.rejectionEmailSentAt || emailingId === cand.id} onClick={() => handleSendRejectionEmail(cand.id)} title={cand.rejectionEmailSentAt ? `Sent ${new Date(cand.rejectionEmailSentAt).toLocaleString()}` : 'Send rejection email'}>
                              {emailingId === cand.id ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Mail className="h-3 w-3 mr-1" />} {cand.rejectionEmailSentAt ? 'Rejection sent' : 'Send rejection'}
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" className="text-xs h-7" onClick={() => openFullReport(cand.id)}><FileText className="h-3 w-3 mr-1" /> Report</Button>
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

      {/* ─── Blueprint Steps Modal (Phase 5) ─────────────────── */}
      <Dialog open={!!stepsBlueprintId} onOpenChange={(open) => { if (!open) { setStepsBlueprintId(null); setSteps([]); } }}>
        <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ListOrdered className="h-5 w-5" /> Screening Steps</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground -mt-2">Define the steps you want every candidate to complete. Write your own requirements per step, then click <strong>Refine with AI</strong> to have AI rephrase them and append questions, criteria, and red flags.</p>
          {stepsLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : (
            <div className="space-y-4 pt-2">
              {steps.map((s, idx) => {
                const hasContent = !!s.generatedContent;
                return (
                  <Card key={s.id} className="border-2">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted">#{idx + 1}</span>
                          <span className="font-semibold">{s.name}</span>
                          <Badge variant="outline" className="text-[10px]">{s.type}</Badge>
                          <span className="text-xs text-muted-foreground">{s.durationMinutes}m</span>
                          {hasContent && <Badge variant="default" className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Ready</Badge>}
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="h-7 text-xs" disabled={refiningStepId === s.id} onClick={() => handleRefineStep(s.id)}>
                            {refiningStepId === s.id ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : hasContent ? <RefreshCw className="h-3 w-3 mr-1" /> : <Wand2 className="h-3 w-3 mr-1" />}
                            {hasContent ? 'Regenerate' : 'Generate with AI'}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" onClick={() => handleDeleteStep(s.id)}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs">Your requirements (what to test, requirements, goals)</Label>
                        <Textarea
                          defaultValue={s.companyRequirements ?? ''}
                          onBlur={(e) => { if (e.target.value !== (s.companyRequirements ?? '')) handleUpdateStepRequirements(s.id, e.target.value); }}
                          rows={3}
                          placeholder={s.type === 'CODING'
                            ? 'e.g. Build a function that... Requirements: stdlib only, must handle empty input. Goal: assess Big-O thinking and edge-case discipline.'
                            : 'Describe what this step should evaluate, the questions you\'d want to ask, edge cases that matter, etc.'}
                        />
                      </div>
                      {s.aiRefinedRequirements && (
                        <div className="rounded-md bg-muted/30 border p-3">
                          <Label className="text-xs flex items-center gap-1 mb-1"><Sparkles className="h-3 w-3" /> AI-refined description (candidate-facing)</Label>
                          <p className="text-xs whitespace-pre-wrap text-muted-foreground">{s.aiRefinedRequirements}</p>
                        </div>
                      )}
                      <StepPreview step={s} onSave={(patch) => handleSaveStepContent(s.id, patch)} />
                      {s.aiAppendedContent && (
                        <details className="rounded-md border p-3">
                          <summary className="text-xs font-medium cursor-pointer flex items-center gap-1"><Eye className="h-3 w-3" /> Reviewer rubric (objectives, scoring, red flags)</summary>
                          <pre className="text-[11px] mt-2 whitespace-pre-wrap text-muted-foreground">{JSON.stringify(s.aiAppendedContent, null, 2)}</pre>
                        </details>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              <Card className="border-dashed">
                <CardContent className="p-4 space-y-3">
                  <p className="text-xs font-semibold">Add a new step</p>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <Input placeholder="Step name" value={stepDraft.name} onChange={(e) => setStepDraft((d) => ({ ...d, name: e.target.value }))} />
                    <select value={stepDraft.type} onChange={(e) => setStepDraft((d) => ({ ...d, type: e.target.value as StepType }))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="QUIZ">Quiz</option>
                      <option value="CHAT">Live Chat</option>
                      <option value="CODING">Coding</option>
                      <option value="DOCUMENT_REVIEW">Document Review</option>
                      <option value="CUSTOM">Custom</option>
                    </select>
                    <Input type="number" min={1} placeholder="Minutes" value={stepDraft.durationMinutes} onChange={(e) => setStepDraft((d) => ({ ...d, durationMinutes: Number(e.target.value) || 10 }))} />
                  </div>
                  <Textarea rows={2} placeholder="Your requirements (optional — AI will fill defaults if blank)" value={stepDraft.companyRequirements} onChange={(e) => setStepDraft((d) => ({ ...d, companyRequirements: e.target.value }))} />
                  <Button size="sm" onClick={handleCreateStep} disabled={!stepDraft.name}><Plus className="h-3 w-3 mr-1" /> Add step</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Full Report Dialog (Phase 6) ─────────────────────── */}
      <Dialog open={!!fullReportId} onOpenChange={(open) => { if (!open) { setFullReportId(null); setFullReport(null); } }}>
        <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Candidate Report</DialogTitle>
          </DialogHeader>
          {fullReportLoading || !fullReport ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : (
            <div className="space-y-4 pt-2">
              <div>
                <h3 className="font-semibold">{fullReport.candidate.candidateName}</h3>
                <p className="text-sm text-muted-foreground">{fullReport.candidate.candidateEmail}</p>
              </div>

              {fullReport.cvAnalysis ? (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FileCheck2 className="h-4 w-4" /> CV Analysis {fullReport.cvFitScore != null && <Badge variant="outline" className="ml-2">{fullReport.cvFitScore}/100</Badge>}</CardTitle></CardHeader>
                  <CardContent className="text-sm">
                    {(() => {
                      const cv = fullReport.cvAnalysis as { summary?: string; strengths?: string[]; concerns?: string[]; skillsMatch?: { matched?: string[]; missing?: string[] } };
                      return (
                        <div className="space-y-2">
                          {cv.summary && <p className="text-muted-foreground">{cv.summary}</p>}
                          {cv.strengths && cv.strengths.length > 0 && <div><Label className="text-xs">Strengths</Label><ul className="list-disc list-inside text-xs">{cv.strengths.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
                          {cv.concerns && cv.concerns.length > 0 && <div><Label className="text-xs">Concerns</Label><ul className="list-disc list-inside text-xs">{cv.concerns.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              ) : null}

              {fullReport.stepResults && fullReport.stepResults.length > 0 && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><ListOrdered className="h-4 w-4" /> Per-Step Results</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {fullReport.stepResults.map((r, idx) => (
                      <div key={r.stepId} className="rounded-md border p-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">#{idx + 1} {r.name ?? r.stepId} <Badge variant="outline" className="text-[10px] ml-1">{r.type}</Badge></span>
                          <span className="text-xs text-muted-foreground">{r.status}{r.score != null ? ` · ${r.score}/100` : ''}</span>
                        </div>
                        {r.analysis ? (
                          <pre className="text-[11px] whitespace-pre-wrap text-muted-foreground">{JSON.stringify(r.analysis, null, 2)}</pre>
                        ) : null}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {fullReport.report && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Overall Report {fullReport.overallScore != null && <Badge className="ml-2">{fullReport.overallScore}/100</Badge>}</CardTitle></CardHeader>
                  <CardContent className="text-sm">
                    {(() => {
                      const r = fullReport.report as { summary?: string; recommendation?: string; strengths?: string[]; concerns?: string[]; integrityVerdict?: string; integrityScore?: number; integrityNotes?: string };
                      return (
                        <div className="space-y-2">
                          {r.summary && <p className="text-muted-foreground">{r.summary}</p>}
                          {r.recommendation && <Badge variant={r.recommendation.includes('YES') ? 'default' : r.recommendation.includes('NO') ? 'destructive' : 'outline'}>{r.recommendation.replace(/_/g, ' ')}</Badge>}
                          {r.integrityVerdict && (
                            <div className="rounded-md bg-amber-500/5 border border-amber-500/20 p-2">
                              <p className="text-xs font-medium flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> Integrity: {r.integrityVerdict} {r.integrityScore != null ? `(${r.integrityScore}/100)` : ''}</p>
                              {r.integrityNotes && <p className="text-[11px] text-muted-foreground mt-1">{r.integrityNotes}</p>}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Mail className="h-4 w-4" /> Email Log</CardTitle></CardHeader>
                <CardContent className="text-xs space-y-1">
                  <p>Invited: <span className="text-muted-foreground">{fullReport.invitedAt ? new Date(fullReport.invitedAt).toLocaleString() : 'Not yet'}</span></p>
                  <p>Acceptance email: <span className="text-muted-foreground">{fullReport.acceptanceEmailSentAt ? new Date(fullReport.acceptanceEmailSentAt).toLocaleString() : 'Not sent'}</span></p>
                  <p>Rejection email: <span className="text-muted-foreground">{fullReport.rejectionEmailSentAt ? new Date(fullReport.rejectionEmailSentAt).toLocaleString() : 'Not sent'}</span></p>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── TAB: Company Standards ───────────────────────────── */}
      {tab === 'standards' && (
        <div className="max-w-3xl">
          {standards ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-3 flex-1 min-w-0">
                    {standards.logoUrl ? (
                      <img src={standards.logoUrl} alt={standards.companyName || ''} className="h-10 w-10 rounded-md object-contain border flex-shrink-0" />
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center flex-shrink-0"><Building2 className="h-5 w-5" /></div>
                    )}
                    {editingField === 'companyName' ? (
                      <Input
                        autoFocus
                        value={editingDraft}
                        onChange={(e) => setEditingDraft(e.target.value)}
                        onBlur={commitStandardEdit}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitStandardEdit(); } if (e.key === 'Escape') cancelStandardEdit(); }}
                        className="h-8 text-base flex-1"
                        placeholder="Company name"
                      />
                    ) : (
                      <span
                        className="hover:bg-muted/50 rounded px-1 py-0.5 cursor-text truncate"
                        onClick={() => startStandardEdit('companyName', standards.companyName)}
                        title="Click to edit"
                      >
                        {standards.companyName || <span className="text-muted-foreground italic font-normal">Click to set company name</span>}
                      </span>
                    )}
                  </CardTitle>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {savingStandards && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                    {standards.aiGenerated && <Badge variant="outline" className="text-xs"><Sparkles className="h-3 w-3 mr-1" /> AI Generated</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {standardsError && (
                  <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">{standardsError}</div>
                    <button onClick={() => setStandardsError(null)} className="hover:opacity-70" aria-label="Dismiss"><X className="h-3 w-3" /></button>
                  </div>
                )}

                <div className="rounded-md border p-3 bg-muted/30">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1"><ImageIcon className="h-3 w-3" /> Company logo (shown on candidate emails)</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <Input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} className="text-sm flex-1" />
                    <Button size="sm" disabled={!logoFile || uploadingLogo} onClick={handleUploadLogoExisting}>
                      {uploadingLogo ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Upload className="h-3 w-3 mr-1" />} Upload
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Company Description</Label>
                  {editingField === 'companyDescription' ? (
                    <Textarea
                      autoFocus
                      value={editingDraft}
                      onChange={(e) => setEditingDraft(e.target.value)}
                      onBlur={commitStandardEdit}
                      onKeyDown={(e) => { if (e.key === 'Escape') cancelStandardEdit(); }}
                      rows={3}
                      className="mt-1 text-sm"
                      placeholder="Describe your company..."
                    />
                  ) : (
                    <p
                      className="text-sm mt-1 hover:bg-muted/50 rounded px-2 py-1 cursor-text min-h-[2rem]"
                      onClick={() => startStandardEdit('companyDescription', standards.companyDescription)}
                    >
                      {standards.companyDescription || <span className="text-muted-foreground italic">Click to add a company description</span>}
                    </p>
                  )}
                </div>

                {(['mustHaveSkills', 'niceToHaveSkills', 'techStack', 'cultureValues'] as const).map((field) => {
                  const labels: Record<typeof field, string> = {
                    mustHaveSkills: 'Must-Have Skills',
                    niceToHaveSkills: 'Nice-to-Have Skills',
                    techStack: 'Tech Stack',
                    cultureValues: 'Culture Values',
                  };
                  const placeholders: Record<typeof field, string> = {
                    mustHaveSkills: 'Add must-have skill...',
                    niceToHaveSkills: 'Add nice-to-have...',
                    techStack: 'Add technology...',
                    cultureValues: 'Add value...',
                  };
                  const variant: 'default' | 'outline' = field === 'mustHaveSkills' ? 'default' : 'outline';
                  const isMono = field === 'techStack';
                  return (
                    <div key={field}>
                      <Label className="text-xs text-muted-foreground">{labels[field]}</Label>
                      <div className="flex flex-wrap gap-1.5 mt-1 items-center">
                        {standards[field].map((s) => (
                          <Badge key={s} variant={variant} className={`text-xs flex items-center gap-1 pr-1 ${isMono ? 'font-mono' : ''}`}>
                            {s}
                            <button
                              type="button"
                              onClick={() => handleRemoveStandardItem(field, s)}
                              className="ml-0.5 hover:bg-black/20 dark:hover:bg-white/20 rounded-full p-0.5"
                              aria-label={`Remove ${s}`}
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </Badge>
                        ))}
                        <div className="flex items-center gap-1">
                          <Input
                            value={newSkillInput[field] ?? ''}
                            onChange={(e) => setNewSkillInput((p) => ({ ...p, [field]: e.target.value }))}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddStandardItem(field); } }}
                            placeholder={placeholders[field]}
                            className={`h-7 text-xs w-40 ${isMono ? 'font-mono' : ''}`}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleAddStandardItem(field)}
                            disabled={!(newSkillInput[field] ?? '').trim() || savingStandards}
                            className="h-7 w-7 p-0"
                            aria-label={`Add to ${labels[field]}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="grid grid-cols-3 gap-4 text-sm">
                  {(['experienceRange', 'educationPreference', 'workStyle'] as const).map((field) => {
                    const labels: Record<typeof field, string> = {
                      experienceRange: 'Experience',
                      educationPreference: 'Education',
                      workStyle: 'Work Style',
                    };
                    const value = standards[field];
                    return (
                      <div key={field}>
                        <span className="text-muted-foreground text-xs block mb-1">{labels[field]}</span>
                        {editingField === field ? (
                          <Input
                            autoFocus
                            value={editingDraft}
                            onChange={(e) => setEditingDraft(e.target.value)}
                            onBlur={commitStandardEdit}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitStandardEdit(); } if (e.key === 'Escape') cancelStandardEdit(); }}
                            className="h-8 text-sm"
                          />
                        ) : (
                          <span
                            className="font-medium hover:bg-muted/50 rounded px-1 py-0.5 cursor-text inline-block min-w-[3rem]"
                            onClick={() => startStandardEdit(field, value)}
                          >
                            {value || <span className="text-muted-foreground italic font-normal">Click to set</span>}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <p className="text-xs text-muted-foreground">Click any field to edit. Changes save automatically.</p>
                  <Button variant="outline" size="sm" onClick={() => setStandards(null)}>
                    <RefreshCw className="h-3 w-3 mr-1" /> Re-generate
                  </Button>
                </div>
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
                  <div className="sm:col-span-2 space-y-2">
                    <Label className="flex items-center gap-1"><ImageIcon className="h-3.5 w-3.5" /> Company Logo (shown on candidate emails)</Label>
                    <Input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} className="text-sm" />
                    {logoFile && <p className="text-xs text-emerald-600">{logoFile.name}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Button onClick={handleGenerateStandards} disabled={generatingStandards || uploadingLogo || !stdCompanyName || !stdIndustry}>
                      {generatingStandards || uploadingLogo ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                      {uploadingLogo ? 'Uploading logo...' : 'Generate Standards with AI'}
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
