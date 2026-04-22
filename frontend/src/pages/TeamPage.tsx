import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { teamService } from '@/services/team.service';
import { learnService } from '@/services/learn.service';
import { careerPathService } from '@/services/career-path.service';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { WhiteboardList } from '@/components/team/WhiteboardList';
import { TeamImportsGallery } from '@/components/team/TeamImportsGallery';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { NewTeamDesignDialog } from '@/components/team/NewTeamDesignDialog';
import { DesignCommentsPanel } from '@/components/team/DesignCommentsPanel';
import { ReviewStatusBadge } from '@/components/team/ReviewStatusBadge';
import { TeamActivityFeed } from '@/components/team/TeamActivityFeed';
import {
  Users,
  Plus,
  Copy,
  Loader2,
  MessageSquare,
  FileText,
  ExternalLink,
  Shield,
  UserPlus,
  CheckCircle,
  Clock,
  AlertTriangle,
  Archive,
  MoreVertical,
  PenTool,
  Activity,
  Eye,
  LogOut,
  UserMinus,
  ChevronDown,
  ChevronUp,
  Link2,
  Edit3,
  GraduationCap,
  Settings,
  GripVertical,
  Save,
  RotateCcw,
  Route,
  Trash2,
  Sparkles,
  X,
  BookOpen,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import type {
  Team,
  TeamSession,
  ArchitectureDecision,
  ReviewStatus,
  TeamRole,
  TeamSettings,
  LearningTopic,
  CareerPath,
  CareerPathTopic,
} from '@/types';
import { CATEGORY_BADGE_COLORS } from '@/lib/learn-categories';
import { useCategoriesStore } from '@/store/categories.store';
import { TeamLearningDashboard } from '@/components/team/TeamLearningDashboard';

const roleColors: Record<string, string> = {
  OWNER: 'bg-amber-500/10 text-amber-600',
  ADMIN: 'bg-blue-500/10 text-blue-600',
  MEMBER: 'bg-green-500/10 text-green-600',
  VIEWER: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
};

const statusIcons: Record<string, typeof CheckCircle> = {
  PROPOSED: Clock,
  ACCEPTED: CheckCircle,
  DEPRECATED: AlertTriangle,
  SUPERSEDED: Archive,
};

const statusColors: Record<string, string> = {
  PROPOSED: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  ACCEPTED: 'bg-green-500/10 text-green-600 dark:text-green-400',
  DEPRECATED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  SUPERSEDED: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
};

function TeamTopicPickerList({
  topics, selected, search, onSearch, onToggle, onRemove,
}: {
  topics: LearningTopic[];
  selected: CareerPathTopic[];
  search: string;
  onSearch: (v: string) => void;
  onToggle: (t: LearningTopic) => void;
  onRemove: (slug: string) => void;
}) {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  React.useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const [catFilter, setCatFilter] = React.useState('ALL');
  const selectedSet = new Set(selected.map((s) => s.topicSlug));
  const filtered = topics.filter((t) => {
    const q = search.toLowerCase();
    const matchCat = catFilter === 'ALL' || t.category === catFilter;
    return matchCat && (!q || t.title.toLowerCase().includes(q));
  });
  return (
    <div className="space-y-2 min-w-0">
      <div className="flex gap-2 min-w-0">
        <Input placeholder="Search…" value={search} onChange={(e) => onSearch(e.target.value)} className="flex-1 min-w-0 h-8 text-sm" />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="shrink-0 w-36 text-xs border rounded-md px-2 py-1 h-8 bg-background">
          {Object.entries(categoryLabels).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>
      <div className="border rounded-lg max-h-44 overflow-y-auto overflow-x-hidden divide-y min-w-0">
        {filtered.length === 0
          ? <p className="text-sm text-muted-foreground text-center py-5">No topics found</p>
          : filtered.map((t) => {
            const isSel = selectedSet.has(t.slug);
            return (
              <button key={t.slug} type="button" onClick={() => onToggle(t)}
                className={`w-full min-w-0 flex items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/50 text-sm transition-colors ${isSel ? 'bg-primary/5' : ''}`}>
                <div className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${isSel ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                  {isSel && <CheckCircle className="h-3 w-3 text-primary-foreground" />}
                </div>
                <div className="flex-1 min-w-0 overflow-hidden">
                  <span className="font-medium truncate block">{t.title}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded inline-block truncate max-w-full ${CATEGORY_BADGE_COLORS[t.category] ?? ''}`}>{categoryLabels[t.category] ?? t.category}</span>
                </div>
              </button>
            );
          })}
      </div>
      {selected.length > 0 && (
        <div className="space-y-1 max-h-28 overflow-y-auto overflow-x-hidden min-w-0">
          <p className="text-xs text-muted-foreground font-medium">{selected.length} selected (in order):</p>
          {selected.map((t, i) => (
            <div key={t.topicSlug} className="flex items-center gap-2 min-w-0 text-xs p-1.5 rounded border bg-muted/30">
              <span className="font-mono text-muted-foreground w-4 shrink-0">{i + 1}</span>
              <span className="flex-1 min-w-0 truncate">{t.topicTitle}</span>
              <button type="button" onClick={() => onRemove(t.topicSlug)} className="text-muted-foreground hover:text-destructive shrink-0 p-0.5">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Teams List View ─────────────────────────────────────────────────

export function TeamsListPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);

  useEffect(() => {
    teamService.getMyTeams().then(setTeams).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!newTeamName.trim()) return;
    setCreating(true);
    try {
      await teamService.createTeam(newTeamName, newTeamDesc || undefined);
      // Reload teams to get full data with _count fields
      const updatedTeams = await teamService.getMyTeams();
      setTeams(updatedTeams);
      setShowCreate(false);
      setNewTeamName('');
      setNewTeamDesc('');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setJoining(true);
    try {
      const { teamId } = await teamService.joinByInvite(joinCode);
      navigate(`/teams/${teamId}`);
    } catch {
      setError({
        title: 'Join Failed',
        message: 'Invalid invite code. Please check the code and try again.',
      });
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <SEO title="Team Workspaces" description="Collaborate on architecture designs with your team." path="/teams" />
      <ErrorDialog
        open={!!error}
        onOpenChange={() => setError(null)}
        title={error?.title}
        message={error?.message || ''}
      />
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <Users className="h-6 sm:h-8 w-6 sm:w-8 text-primary" />
            Team Workspaces
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Collaborate on architecture designs with your team
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 flex-1 sm:flex-none">
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline">Join</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join a Team</DialogTitle>
                <DialogDescription>Enter the invite code to join an existing team</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-6">
                <div className="space-y-2">
                  <Label>Invite Code</Label>
                  <Input
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Paste invite code here..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleJoin} disabled={joining || !joinCode.trim()}>
                  {joining ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Join Team
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1 flex-1 sm:flex-none">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a Team</DialogTitle>
                <DialogDescription>Create a new team workspace for architecture collaboration</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-6">
                <div className="space-y-2">
                  <Label>Team Name</Label>
                  <Input
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g., Backend Team"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Textarea
                    value={newTeamDesc}
                    onChange={(e) => setNewTeamDesc(e.target.value)}
                    placeholder="What does this team work on?"
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={creating || !newTeamName.trim()}>
                  {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Create Team
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {teams.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="font-semibold mb-1">No teams yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create a team or join one with an invite code to start collaborating.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate(`/teams/${team.id}`)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2 min-w-0">
                  <Users className="h-5 w-5 text-primary shrink-0" />
                  <span className="truncate">{team.name}</span>
                </CardTitle>
                {team.description && (
                  <CardDescription className="line-clamp-2 break-words">{team.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {team._count.members} member{team._count.members !== 1 ? 's' : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    {team._count.sessions} design{team._count.sessions !== 1 ? 's' : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {team._count.decisions} ADR{team._count.decisions !== 1 ? 's' : ''}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Team Detail View ────────────────────────────────────────────────

export function TeamDetailPage() {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.user);
  const [team, setTeam] = useState<Team | null>(null);
  const [sessions, setSessions] = useState<TeamSession[]>([]);
  const [decisions, setDecisions] = useState<ArchitectureDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'sessions' | 'decisions' | 'career-paths' | 'whiteboards' | 'imports' | 'members' | 'activity' | 'dashboard' | 'settings'>('sessions');
  // ── Career path state ──────────────────────────────────────────────
  const [teamCareerPaths, setTeamCareerPaths] = useState<CareerPath[]>([]);
  const [loadingCareerPaths, setLoadingCareerPaths] = useState(false);
  const [cpAllTopics, setCpAllTopics] = useState<LearningTopic[]>([]);
  const [cpTopicsLoaded, setCpTopicsLoaded] = useState(false);
  const [cpExpandedId, setCpExpandedId] = useState<string | null>(null);
  // Create
  const [showCreateCareerPath, setShowCreateCareerPath] = useState(false);
  const [cpName, setCpName] = useState('');
  const [cpDescription, setCpDescription] = useState('');
  const [cpSelectedTopics, setCpSelectedTopics] = useState<CareerPathTopic[]>([]);
  const [cpTopicSearch, setCpTopicSearch] = useState('');
  const [cpCreateLoading, setCpCreateLoading] = useState(false);
  // Edit
  const [cpEditingPath, setCpEditingPath] = useState<CareerPath | null>(null);
  const [cpEditName, setCpEditName] = useState('');
  const [cpEditDescription, setCpEditDescription] = useState('');
  const [cpEditTopics, setCpEditTopics] = useState<CareerPathTopic[]>([]);
  const [cpEditTopicSearch, setCpEditTopicSearch] = useState('');
  const [cpSavingEdit, setCpSavingEdit] = useState(false);
  // Member assignment
  const [cpAssignPathId, setCpAssignPathId] = useState<string | null>(null);
  const [cpAssignedIds, setCpAssignedIds] = useState<Set<string>>(new Set());
  const [cpSavingAssign, setCpSavingAssign] = useState(false);
  const [cpMemberSearch, setCpMemberSearch] = useState('');
  // Delete
  const [cpDeleteTarget, setCpDeleteTarget] = useState<CareerPath | null>(null);
  const [cpDeleting, setCpDeleting] = useState(false);
  const [teamSettings, setTeamSettings] = useState<TeamSettings>({});
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [editLearnPathCategory, setEditLearnPathCategory] = useState<string>('SYSTEM_DESIGN');
  const [editLearnPathTopics, setEditLearnPathTopics] = useState<LearningTopic[]>([]);
  const [isEditingLearnPath, setIsEditingLearnPath] = useState(false);
  const dragIndex = useRef<number | null>(null);
  const [showNewDecision, setShowNewDecision] = useState(false);
  const [adrStep, setAdrStep] = useState<'initial' | 'manual'>('initial');
  const [adrTitle, setAdrTitle] = useState('');
  const [adrContext, setAdrContext] = useState('');
  const [adrExploring, setAdrExploring] = useState(false);
  const [showNewDesign, setShowNewDesign] = useState(false);
  const [syncingCredits, setSyncingCredits] = useState(false);
  const [syncResult, setSyncResult] = useState<{ allocated: number; total: number; creditsPerSeat: number } | null>(null);
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);
  const [newDecision, setNewDecision] = useState({
    title: '',
    context: '',
    decision: '',
    alternatives: '',
    consequences: '',
    linkedSessionId: '',
  });
  const createSession = useChatStore((s) => s.createSession);
  // Comments panel
  const [commentsSessionId, setCommentsSessionId] = useState<string | null>(null);
  // ADR detail / editing
  const [expandedAdr, setExpandedAdr] = useState<string | null>(null);
  const [editingAdr, setEditingAdr] = useState<string | null>(null);
  const [editAdrData, setEditAdrData] = useState({
    title: '',
    context: '',
    decision: '',
    alternatives: '',
    consequences: '',
  });
  // Session filters
  const [sessionFilter, setSessionFilter] = useState<'all' | ReviewStatus>('all');
  const [sessionSort, setSessionSort] = useState<'date' | 'comments'>('date');

  useEffect(() => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    
    // Refresh user profile to pick up any credit changes (enterprise seat allocation)
    useAuthStore.getState().loadUser().catch(() => {});

    Promise.all([
      teamService.getTeam(id),
      teamService.getTeamSessions(id),
      teamService.getDecisions(id),
    ])
      .then(([t, s, d]) => {
        setTeam(t);
        setSessions(s);
        setDecisions(d);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load team:', err);
        setLoading(false);
        setError({
          title: 'Failed to Load Team',
          message: 'Could not load team data. Please try refreshing the page.',
        });
      });
  }, [id]);

  const handleCopyInvite = async () => {
    if (!id) return;
    try {
      const { inviteCode } = await teamService.getInviteLink(id);
      const inviteUrl = `${window.location.origin}/teams/join/${inviteCode}`;
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError({
        title: 'Copy Failed',
        message: 'Could not copy invite link to clipboard. Please try again.',
      });
    }
  };

  const handleCreateDecision = async () => {
    if (!id || !newDecision.title.trim()) return;
    try {
      const d = await teamService.createDecision(id, {
        title: newDecision.title,
        context: newDecision.context,
        decision: newDecision.decision,
        alternatives: newDecision.alternatives.split('\n').filter(Boolean),
        consequences: newDecision.consequences.split('\n').filter(Boolean),
        sessionId: newDecision.linkedSessionId || undefined,
      });
      setDecisions((prev) => [d, ...prev]);
      setShowNewDecision(false);
      setNewDecision({ title: '', context: '', decision: '', alternatives: '', consequences: '', linkedSessionId: '' });
    } catch (err) {
      const raw = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const msg = Array.isArray(raw) ? raw.join(', ') : raw || 'Failed to create ADR.';
      setError({ title: 'Validation Error', message: msg });
    }
  };

  const handleExploreAdrWithAi = async () => {
    if (!id || !adrTitle.trim()) return;
    try {
      setAdrExploring(true);
      const initialMessage = [
        `I need help making an architecture decision for my team.`,
        ``,
        `**Decision Title:** ${adrTitle.trim()}`,
        adrContext.trim() ? `**Context:** ${adrContext.trim()}` : '',
        ``,
        `Please help me by:`,
        `1. Analyzing this architecture decision thoroughly`,
        `2. Listing all realistic alternatives (at least 3-4 options)`,
        `3. For each alternative, provide pros, cons, trade-offs, and when it's the right fit`,
        `4. Recommending the best approach with clear justification`,
        `5. Describing the consequences and risks of your recommended decision`,
        `6. Drawing a clear architecture diagram showing the recommended design`,
        `7. Summarizing the final decision in a structured ADR format`,
        ``,
        `Be thorough, opinionated, and practical — I need to make a confident decision for my team.`,
      ].filter((l) => l !== null).join('\n');

      const sessionId = await createSession(
        `ADR: ${adrTitle.trim()}`,
        initialMessage,
        `Architecture decision record exploration for: ${adrTitle.trim()}`,
        'DESIGN',
      );

      // Auto-share with team
      try { await teamService.shareSession(id, sessionId); } catch { /* non-critical */ }

      setShowNewDecision(false);
      setAdrTitle('');
      setAdrContext('');
      setAdrStep('initial');

      navigate(`/session/${sessionId}`, {
        state: {
          adrContext: {
            teamId: id,
            teamName: team?.name,
            title: adrTitle.trim(),
            context: adrContext.trim(),
          },
        },
      });
    } catch {
      setError({ title: 'Error', message: 'Failed to start AI session. Please try again.' });
    } finally {
      setAdrExploring(false);
    }
  };

  const handleRequestReview = async (ts: TeamSession) => {
    if (!id) return;
    try {
      await teamService.requestReview(id, ts.sessionId);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === ts.id ? { ...s, reviewStatus: 'PENDING_REVIEW' as ReviewStatus } : s,
        ),
      );
    } catch {
      setError({ title: 'Error', message: 'Failed to request review.' });
    }
  };

  const handleReviewAction = async (ts: TeamSession, status: ReviewStatus) => {
    if (!id) return;
    try {
      await teamService.updateReviewStatus(id, ts.sessionId, status);
      setSessions((prev) =>
        prev.map((s) => (s.id === ts.id ? { ...s, reviewStatus: status } : s)),
      );
    } catch {
      setError({ title: 'Error', message: 'Failed to update review status.' });
    }
  };

  const handleUpdateDecisionStatus = async (decisionId: string, status: 'PROPOSED' | 'ACCEPTED' | 'DEPRECATED' | 'SUPERSEDED') => {
    try {
      await teamService.updateDecisionStatus(decisionId, status);
      setDecisions((prev) =>
        prev.map((d) => (d.id === decisionId ? { ...d, status } : d)),
      );
    } catch {
      setError({ title: 'Error', message: 'Failed to update ADR status.' });
    }
  };

  const handleSaveAdr = async (decisionId: string) => {
    try {
      const updated = await teamService.updateDecision(decisionId, {
        title: editAdrData.title,
        context: editAdrData.context,
        decision: editAdrData.decision,
        alternatives: editAdrData.alternatives.split('\n').filter(Boolean),
        consequences: editAdrData.consequences.split('\n').filter(Boolean),
      });
      setDecisions((prev) => prev.map((d) => (d.id === decisionId ? updated : d)));
      setEditingAdr(null);
    } catch {
      setError({ title: 'Error', message: 'Failed to save ADR.' });
    }
  };

  const handleRoleChange = async (targetUserId: string, role: TeamRole) => {
    if (!id) return;
    try {
      await teamService.updateMemberRole(id, targetUserId, role);
      setTeam((prev) =>
        prev
          ? {
              ...prev,
              members: prev.members.map((m) =>
                m.userId === targetUserId ? { ...m, role } : m,
              ),
            }
          : prev,
      );
    } catch {
      setError({ title: 'Error', message: 'Failed to update role.' });
    }
  };

  const handleRemoveMember = async (targetUserId: string) => {
    if (!id) return;
    try {
      await teamService.removeMember(id, targetUserId);
      setTeam((prev) =>
        prev
          ? { ...prev, members: prev.members.filter((m) => m.userId !== targetUserId) }
          : prev,
      );
    } catch {
      setError({ title: 'Error', message: 'Failed to remove member.' });
    }
  };

  const handleLeaveTeam = async () => {
    if (!id) return;
    try {
      await teamService.leaveTeam(id);
      navigate('/teams');
    } catch {
      setError({ title: 'Error', message: 'Failed to leave team.' });
    }
  };

  const handleOpenCareerPaths = async () => {
    if (!id) return;
    setTab('career-paths');
    if (!loadingCareerPaths && teamCareerPaths.length === 0) {
      setLoadingCareerPaths(true);
      try {
        const paths = await careerPathService.getTeamCareerPaths(id);
        setTeamCareerPaths(paths);
      } catch { /* ignore */ }
      finally { setLoadingCareerPaths(false); }
    }
  };

  // Load all topics sequentially to avoid 429 rate limit (3 req/s)
  const ensureCpTopicsLoaded = async () => {
    if (cpTopicsLoaded || cpAllTopics.length > 0) return;
    const categories = ['SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];
    const all: LearningTopic[] = [];
    for (const cat of categories) {
      try {
        const topics = await learnService.getTopics(cat);
        all.push(...topics);
        await new Promise((r) => setTimeout(r, 350));
      } catch { /* skip */ }
    }
    setCpAllTopics(all);
    setCpTopicsLoaded(true);
  };

  const openCpCreate = async () => {
    setShowCreateCareerPath(true);
    await ensureCpTopicsLoaded();
  };

  const openCpEdit = async (path: CareerPath) => {
    setCpEditingPath(path);
    setCpEditName(path.name);
    setCpEditDescription(path.description ?? '');
    setCpEditTopics([...path.topics]);
    await ensureCpTopicsLoaded();
  };

  const openCpAssign = (path: CareerPath) => {
    setCpAssignPathId(path.id);
    const alreadyAssigned = new Set((path.assignments ?? []).map((a) => a.userId));
    setCpAssignedIds(alreadyAssigned);
    setCpMemberSearch('');
  };

  const handleCreateTeamCareerPath = async () => {
    if (!id || !cpName.trim()) return;
    try {
      setCpCreateLoading(true);
      const path = await careerPathService.createCareerPath({
        name: cpName.trim(),
        description: cpDescription.trim() || undefined,
        teamId: id,
        topics: cpSelectedTopics.map((t, i) => ({ ...t, order: i })),
      });
      setTeamCareerPaths((prev) => [path, ...prev]);
      setShowCreateCareerPath(false);
      setCpName('');
      setCpDescription('');
      setCpSelectedTopics([]);
    } catch { /* ignore */ }
    finally { setCpCreateLoading(false); }
  };

  const handleSaveCpEdit = async () => {
    if (!cpEditingPath || !cpEditName.trim()) return;
    try {
      setCpSavingEdit(true);
      await careerPathService.updateCareerPath(cpEditingPath.id, {
        name: cpEditName.trim(),
        description: cpEditDescription.trim() || undefined,
      });
      await careerPathService.updateTopics(cpEditingPath.id, cpEditTopics.map((t, i) => ({ ...t, order: i })));
      setTeamCareerPaths((prev) =>
        prev.map((p) =>
          p.id === cpEditingPath.id
            ? { ...p, name: cpEditName.trim(), description: cpEditDescription.trim() || null, topics: cpEditTopics }
            : p
        )
      );
      setCpEditingPath(null);
    } catch { /* ignore */ }
    finally { setCpSavingEdit(false); }
  };

  const handleSaveCpAssign = async () => {
    if (!cpAssignPathId || !id) return;
    try {
      setCpSavingAssign(true);
      const path = teamCareerPaths.find((p) => p.id === cpAssignPathId);
      const prevAssigned = new Set((path?.assignments ?? []).map((a) => a.userId));
      // Assign newly selected
      const toAssign = [...cpAssignedIds].filter((uid) => !prevAssigned.has(uid));
      // Unassign deselected
      const toUnassign = [...prevAssigned].filter((uid) => !cpAssignedIds.has(uid));
      if (toAssign.length > 0) await careerPathService.assignUsers(cpAssignPathId, toAssign);
      for (const uid of toUnassign) await careerPathService.unassignUser(cpAssignPathId, uid);
      // Refresh
      const updated = await careerPathService.getTeamCareerPaths(id);
      setTeamCareerPaths(updated);
      setCpAssignPathId(null);
    } catch { /* ignore */ }
    finally { setCpSavingAssign(false); }
  };

  const handleConfirmCpDelete = async () => {
    if (!cpDeleteTarget) return;
    try {
      setCpDeleting(true);
      await careerPathService.deleteCareerPath(cpDeleteTarget.id);
      setTeamCareerPaths((prev) => prev.filter((p) => p.id !== cpDeleteTarget.id));
      setCpDeleteTarget(null);
    } catch { /* ignore */ }
    finally { setCpDeleting(false); }
  };

  const toggleCpTopicInList = (
    topic: LearningTopic,
    list: CareerPathTopic[],
    setter: React.Dispatch<React.SetStateAction<CareerPathTopic[]>>
  ) => {
    const exists = list.find((t) => t.topicSlug === topic.slug);
    if (exists) {
      setter((prev) => prev.filter((t) => t.topicSlug !== topic.slug));
    } else {
      setter((prev) => [...prev, {
        id: '', careerPathId: '', topicSlug: topic.slug, topicTitle: topic.title,
        topicCategory: topic.category, order: prev.length, isGenerated: false, createdAt: '',
      }]);
    }
  };

  const handleOpenSettings = async () => {
    if (!id) return;
    setTab('settings');
    if (!settingsLoading) {
      setSettingsLoading(true);
      try {
        const [s, topics] = await Promise.all([
          teamService.getTeamSettings(id),
          learnService.getTopics('SYSTEM_DESIGN'),
        ]);
        setTeamSettings(s as TeamSettings);
        setEditLearnPathTopics(topics);
      } catch {
        // silently ignore
      } finally {
        setSettingsLoading(false);
      }
    }
  };

  const handleLoadTopicsForCategory = async (category: string) => {
    setEditLearnPathCategory(category);
    try {
      const topics = await learnService.getTopics(category);
      // Pre-populate with existing team path for this category
      const existingPath = teamSettings.learningPath?.find((p) => p.category === category);
      if (existingPath?.topicOrder?.length) {
        const orderMap = new Map(existingPath.topicOrder.map((slug, i) => [slug, i]));
        const sorted = [...topics].sort((a, b) => {
          const ai = orderMap.has(a.slug) ? orderMap.get(a.slug)! : topics.indexOf(a) + 1000;
          const bi = orderMap.has(b.slug) ? orderMap.get(b.slug)! : topics.indexOf(b) + 1000;
          return ai - bi;
        });
        setEditLearnPathTopics(sorted);
      } else {
        setEditLearnPathTopics(topics);
      }
    } catch {
      // silently ignore
    }
  };

  const handleSettingsDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleSettingsDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;
    const reordered = [...editLearnPathTopics];
    const [moved] = reordered.splice(dragIndex.current, 1);
    reordered.splice(index, 0, moved);
    dragIndex.current = index;
    setEditLearnPathTopics(reordered);
  };

  const handleSaveTeamSettings = async (updatedSettings: TeamSettings) => {
    if (!id) return;
    setSettingsSaving(true);
    try {
      await teamService.updateTeamSettings(id, updatedSettings);
      setTeamSettings(updatedSettings);
    } catch {
      setError({ title: 'Error', message: 'Failed to save settings.' });
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleSaveLearnPath = async () => {
    const newPath = editLearnPathTopics.map((t) => t.slug);
    const existingPaths = teamSettings.learningPath?.filter((p) => p.category !== editLearnPathCategory) ?? [];
    const updatedSettings: TeamSettings = {
      ...teamSettings,
      learningPath: [...existingPaths, { category: editLearnPathCategory, topicOrder: newPath }],
    };
    await handleSaveTeamSettings(updatedSettings);
    setIsEditingLearnPath(false);
  };

  const handleResetLearnPath = async () => {
    const existingPaths = teamSettings.learningPath?.filter((p) => p.category !== editLearnPathCategory) ?? [];
    const updatedSettings: TeamSettings = { ...teamSettings, learningPath: existingPaths };
    await handleSaveTeamSettings(updatedSettings);
    setIsEditingLearnPath(false);
    await handleLoadTopicsForCategory(editLearnPathCategory);
  };

  const handleToggleHideInterview = async (value: boolean) => {
    await handleSaveTeamSettings({ ...teamSettings, hideInterview: value });
  };

  // Filtered and sorted sessions
  const filteredSessions = sessions
    .filter((s) => sessionFilter === 'all' || s.reviewStatus === sessionFilter)
    .sort((a, b) => {
      if (sessionSort === 'comments')
        return (b.session._count.comments || 0) - (a.session._count.comments || 0);
      return new Date(b.sharedAt).getTime() - new Date(a.sharedAt).getTime();
    });

  const currentMember = team?.members.find((m) => m.userId === currentUser?.id);
  const isOwnerOrAdmin = currentMember?.role === 'OWNER' || currentMember?.role === 'ADMIN';
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!team && !loading) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20">
        <ErrorDialog
          open={!!error}
          onOpenChange={() => setError(null)}
          title={error?.title}
          message={error?.message || ''}
        />
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="font-semibold mb-2">Team Not Found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              This team doesn't exist or you don't have access to it.
            </p>
            <Button onClick={() => navigate('/teams')}>
              Back to Teams
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // TypeScript guard - team is guaranteed to be non-null after the check above
  if (!team) return null;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <SEO title={team.name} description={team.description || 'Team workspace on Architecto.'} path={`/teams/${team.id}`} />
      <ErrorDialog
        open={!!error}
        onOpenChange={() => setError(null)}
        title={error?.title}
        message={error?.message || ''}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Users className="h-5 sm:h-6 w-5 sm:w-6 text-primary shrink-0" />
            <span className="truncate">{team!.name}</span>
          </h1>
          {team!.description && (
            <p className="text-muted-foreground text-sm mt-1">{team!.description}</p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={handleCopyInvite}
          >
            {copied ? <CheckCircle className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy Invite'}</span>
          </Button>
          {currentMember && currentMember.role !== 'OWNER' && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1 text-destructive hover:text-destructive"
              onClick={handleLeaveTeam}
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => navigate('/teams')}>
            All Teams
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {(['sessions', 'decisions', 'career-paths', ...(isFeatureEnabled('whiteboard') ? ['whiteboards'] as const : []), 'imports', 'members', 'activity', ...(isOwnerOrAdmin ? ['dashboard', 'settings'] : [])] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              if (t === 'settings') { handleOpenSettings(); return; }
              if (t === 'career-paths') { handleOpenCareerPaths(); return; }
              setTab(t as typeof tab);
            }}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors capitalize whitespace-nowrap shrink-0 ${
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'sessions'
              ? `Designs (${sessions.length})`
              : t === 'decisions'
                ? `ADRs (${decisions.length})`
                : t === 'career-paths'
                  ? <span className="flex items-center gap-1"><Route className="h-3.5 w-3.5" />Career Paths</span>
                  : t === 'whiteboards'
                    ? 'Whiteboards'
                    : t === 'imports'
                      ? 'Imports'
                      : t === 'members'
                        ? `Members (${team!.members.length})`
                        : t === 'activity'
                          ? 'Activity'
                          : t === 'dashboard'
                            ? <span className="flex items-center gap-1"><BarChart3 className="h-3.5 w-3.5" />Dashboard</span>
                            : t === 'settings'
                              ? <span className="flex items-center gap-1"><Settings className="h-3.5 w-3.5" />Settings</span>
                              : t}
          </button>
        ))}
      </div>

      {/* ─── SHARED DESIGNS TAB ──────────────────────────────────────── */}
      {tab === 'sessions' && (
        <div className="space-y-4">
          {/* Actions bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <select
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value as 'all' | ReviewStatus)}
                className="text-xs border rounded px-2 py-1.5 bg-background shrink-0"
              >
                <option value="all">All Status</option>
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="CHANGES_REQUESTED">Changes</option>
                <option value="APPROVED">Approved</option>
              </select>
              <select
                value={sessionSort}
                onChange={(e) => setSessionSort(e.target.value as 'date' | 'comments')}
                className="text-xs border rounded px-2 py-1.5 bg-background shrink-0"
              >
                <option value="date">Sort: Date</option>
                <option value="comments">Sort: Comments</option>
              </select>
            </div>
            <Button size="sm" className="gap-1 w-full sm:w-auto shrink-0" onClick={() => setShowNewDesign(true)}>
              <PenTool className="h-4 w-4" />
              <span className="sm:inline">New Team Design</span>
            </Button>
          </div>

          {/* Comments slide-over */}
          {commentsSessionId && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Comments
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setCommentsSessionId(null)}>
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0 max-h-96 overflow-hidden">
                <DesignCommentsPanel
                  sessionId={commentsSessionId}
                  currentUserId={currentUser?.id}
                />
              </CardContent>
            </Card>
          )}

          {/* Session cards */}
          {filteredSessions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <PenTool className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground mb-3">
                  {sessions.length === 0
                    ? 'No shared designs yet. Create a new team design or share one from your dashboard.'
                    : 'No designs match the selected filter.'}
                </p>
                {sessions.length === 0 && (
                  <Button size="sm" onClick={() => setShowNewDesign(true)}>
                    <Plus className="h-3 w-3 mr-1" /> Create Design
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {filteredSessions.map((ts) => (
                <Card
                  key={ts.id}
                  className="hover:shadow-md transition-shadow group cursor-pointer"
                  onClick={() => navigate(`/session/${ts.session.id}`)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{ts.session.title}</p>
                        {ts.session.design?.summary && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                            {ts.session.design.summary}
                          </p>
                        )}
                      </div>
                      <div onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                              <MoreVertical className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => navigate(`/session/${ts.session.id}`)}>
                              <ExternalLink className="h-3 w-3 mr-2" /> View Design
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCommentsSessionId(ts.sessionId)}>
                              <MessageSquare className="h-3 w-3 mr-2" /> Comments
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {ts.reviewStatus === 'DRAFT' && (
                              <DropdownMenuItem onClick={() => handleRequestReview(ts)}>
                                <Eye className="h-3 w-3 mr-2" /> Request Review
                              </DropdownMenuItem>
                            )}
                            {isOwnerOrAdmin && ts.reviewStatus === 'PENDING_REVIEW' && (
                              <>
                                <DropdownMenuItem onClick={() => handleReviewAction(ts, 'APPROVED')}>
                                  <CheckCircle className="h-3 w-3 mr-2" /> Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleReviewAction(ts, 'CHANGES_REQUESTED')}>
                                  <AlertTriangle className="h-3 w-3 mr-2" /> Request Changes
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <ReviewStatusBadge status={ts.reviewStatus} size="sm" />
                      <Badge variant="outline" className="text-[10px]">{ts.session.mode}</Badge>
                      <span className="text-[10px] text-muted-foreground">by {ts.session.user.name}</span>
                    </div>

                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{ts.session._count.messages} messages</span>
                      {ts.session._count.comments > 0 && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setCommentsSessionId(ts.sessionId); }}
                          className="flex items-center gap-0.5 hover:text-foreground transition-colors"
                        >
                          <MessageSquare className="h-3 w-3" />
                          {ts.session._count.comments}
                        </button>
                      )}
                      <span className="ml-auto">{new Date(ts.sharedAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── ADRs TAB ────────────────────────────────────────────────── */}
      {tab === 'decisions' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Document architecture decisions for the team to reference.
            </p>
            <Dialog open={showNewDecision} onOpenChange={(open) => {
              setShowNewDecision(open);
              if (!open) { setAdrStep('initial'); setAdrTitle(''); setAdrContext(''); }
            }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <Plus className="h-4 w-4" />
                  New ADR
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    New Architecture Decision Record
                  </DialogTitle>
                  <DialogDescription>
                    {adrStep === 'initial'
                      ? 'Describe what decision you need to make — then let AI guide you or fill it in manually.'
                      : 'Fill in the details manually.'}
                  </DialogDescription>
                </DialogHeader>

                {/* ── Step 1: title + context ── */}
                {adrStep === 'initial' && (
                  <>
                    <div className="space-y-4 py-2">
                      <div className="space-y-2">
                        <Label>Decision Title *</Label>
                        <Input
                          value={adrTitle}
                          onChange={(e) => setAdrTitle(e.target.value)}
                          placeholder="e.g., Choose a database for our analytics pipeline"
                          autoFocus
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Context <span className="text-muted-foreground font-normal">(optional)</span></Label>
                        <Textarea
                          value={adrContext}
                          onChange={(e) => setAdrContext(e.target.value)}
                          placeholder="What problem are you solving? What constraints exist? Why does this decision matter now?"
                          rows={4}
                        />
                      </div>
                    </div>

                    {/* AI explore card */}
                    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                          <Sparkles className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">Explore with AI</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            The AI will analyze your decision, present all alternatives with pros &amp; cons,
                            recommend the best approach, and draw architecture diagrams — then you save it as an ADR.
                          </p>
                        </div>
                      </div>
                      <Button
                        className="w-full gap-2"
                        disabled={!adrTitle.trim() || adrExploring}
                        onClick={handleExploreAdrWithAi}
                      >
                        {adrExploring
                          ? <><Loader2 className="h-4 w-4 animate-spin" />Starting session…</>
                          : <><Sparkles className="h-4 w-4" />Explore with AI &rarr;</>}
                      </Button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-border" />
                      <span className="text-xs text-muted-foreground">or fill in manually</span>
                      <div className="flex-1 h-px bg-border" />
                    </div>

                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={!adrTitle.trim()}
                      onClick={() => {
                        setNewDecision((p) => ({ ...p, title: adrTitle, context: adrContext }));
                        setAdrStep('manual');
                      }}
                    >
                      Fill in Manually
                    </Button>
                  </>
                )}

                {/* ── Step 2: manual form ── */}
                {adrStep === 'manual' && (
                  <>
                    <div className="space-y-4 py-2 max-h-[55vh] overflow-y-auto">
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                          value={newDecision.title}
                          onChange={(e) => setNewDecision((p) => ({ ...p, title: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Context</Label>
                        <Textarea
                          value={newDecision.context}
                          onChange={(e) => setNewDecision((p) => ({ ...p, context: e.target.value }))}
                          placeholder="Why are we making this decision?"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Decision</Label>
                        <Textarea
                          value={newDecision.decision}
                          onChange={(e) => setNewDecision((p) => ({ ...p, decision: e.target.value }))}
                          placeholder="What was decided?"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Alternatives <span className="text-muted-foreground font-normal text-xs">(one per line)</span></Label>
                        <Textarea
                          value={newDecision.alternatives}
                          onChange={(e) => setNewDecision((p) => ({ ...p, alternatives: e.target.value }))}
                          placeholder="What other options were considered?"
                          rows={2}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Consequences <span className="text-muted-foreground font-normal text-xs">(one per line)</span></Label>
                        <Textarea
                          value={newDecision.consequences}
                          onChange={(e) => setNewDecision((p) => ({ ...p, consequences: e.target.value }))}
                          placeholder="What are the implications?"
                          rows={2}
                        />
                      </div>
                      {sessions.length > 0 && (
                        <div className="space-y-2">
                          <Label>Link to Design <span className="text-muted-foreground font-normal text-xs">(optional)</span></Label>
                          <select
                            value={newDecision.linkedSessionId}
                            onChange={(e) => setNewDecision((p) => ({ ...p, linkedSessionId: e.target.value }))}
                            className="w-full text-sm border rounded px-2 py-1.5 bg-background"
                          >
                            <option value="">No linked design</option>
                            {sessions.map((s) => (
                              <option key={s.sessionId} value={s.sessionId}>{s.session.title}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button variant="ghost" onClick={() => setAdrStep('initial')}>← Back</Button>
                      <Button onClick={handleCreateDecision} disabled={!newDecision.title.trim()}>
                        Create ADR
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>

          {decisions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No architecture decisions yet. Create an ADR to document team decisions.
              </CardContent>
            </Card>
          ) : (
            decisions.map((d) => {
              const StatusIcon = statusIcons[d.status] || Clock;
              const isExpanded = expandedAdr === d.id;
              const isEditing = editingAdr === d.id;
              return (
                <Card key={d.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => setExpandedAdr(isExpanded ? null : d.id)}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-sm">{d.title}</h3>
                          <Badge className={`text-[10px] ${statusColors[d.status]}`}>
                            <StatusIcon className="h-2.5 w-2.5 mr-0.5" />
                            {d.status}
                          </Badge>
                          {d.sessionId && (
                            <Badge variant="outline" className="text-[10px] gap-0.5">
                              <Link2 className="h-2.5 w-2.5" /> Linked
                            </Badge>
                          )}
                          {isExpanded ? (
                            <ChevronUp className="h-3 w-3 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                        {!isExpanded && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{d.context}</p>
                        )}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {currentUser?.id === d.authorId && (
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingAdr(d.id);
                                setExpandedAdr(d.id);
                                setEditAdrData({
                                  title: d.title,
                                  context: d.context,
                                  decision: d.decision,
                                  alternatives: d.alternatives.join('\n'),
                                  consequences: d.consequences.join('\n'),
                                });
                              }}
                            >
                              <Edit3 className="h-3 w-3 mr-2" /> Edit
                            </DropdownMenuItem>
                          )}
                          {isOwnerOrAdmin && (
                            <>
                              <DropdownMenuSeparator />
                              {d.status !== 'ACCEPTED' && (
                                <DropdownMenuItem onClick={() => handleUpdateDecisionStatus(d.id, 'ACCEPTED')}>
                                  <CheckCircle className="h-3 w-3 mr-2" /> Accept
                                </DropdownMenuItem>
                              )}
                              {d.status !== 'DEPRECATED' && (
                                <DropdownMenuItem onClick={() => handleUpdateDecisionStatus(d.id, 'DEPRECATED')}>
                                  <AlertTriangle className="h-3 w-3 mr-2" /> Deprecate
                                </DropdownMenuItem>
                              )}
                              {d.status !== 'SUPERSEDED' && (
                                <DropdownMenuItem onClick={() => handleUpdateDecisionStatus(d.id, 'SUPERSEDED')}>
                                  <Archive className="h-3 w-3 mr-2" /> Supersede
                                </DropdownMenuItem>
                              )}
                            </>
                          )}
                          {d.sessionId && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => navigate(`/session/${d.sessionId}`)}>
                                <ExternalLink className="h-3 w-3 mr-2" /> View Linked Design
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Expanded Detail View */}
                    {isExpanded && !isEditing && (
                      <div className="mt-3 pt-3 border-t space-y-3 text-sm">
                        <div>
                          <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Context</h4>
                          <p className="text-xs whitespace-pre-wrap">{d.context}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Decision</h4>
                          <p className="text-xs whitespace-pre-wrap">{d.decision}</p>
                        </div>
                        {d.alternatives.length > 0 && (
                          <div>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Alternatives Considered</h4>
                            <ul className="list-disc list-inside text-xs space-y-0.5">
                              {d.alternatives.map((a, i) => (
                                <li key={i}>{a}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {d.consequences.length > 0 && (
                          <div>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Consequences</h4>
                            <ul className="list-disc list-inside text-xs space-y-0.5">
                              {d.consequences.map((c, i) => (
                                <li key={i}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {d.sessionId && currentUser?.id === d.authorId && (
                          <div className="pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              onClick={() => navigate(`/session/${d.sessionId}`)}
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Continue in AI
                            </Button>
                          </div>
                        )}
                        {d.sessionId && currentUser?.id !== d.authorId && (
                          <div className="pt-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="gap-1.5 text-xs"
                              onClick={() => navigate(`/session/${d.sessionId}`)}
                            >
                              <ExternalLink className="h-3 w-3" />
                              View linked session
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Edit Form */}
                    {isExpanded && isEditing && (
                      <div className="mt-3 pt-3 border-t space-y-2">
                        <Input
                          value={editAdrData.title}
                          onChange={(e) => setEditAdrData((p) => ({ ...p, title: e.target.value }))}
                          placeholder="Title"
                        />
                        <Textarea
                          value={editAdrData.context}
                          onChange={(e) => setEditAdrData((p) => ({ ...p, context: e.target.value }))}
                          placeholder="Context"
                          rows={2}
                        />
                        <Textarea
                          value={editAdrData.decision}
                          onChange={(e) => setEditAdrData((p) => ({ ...p, decision: e.target.value }))}
                          placeholder="Decision"
                          rows={2}
                        />
                        <Textarea
                          value={editAdrData.alternatives}
                          onChange={(e) => setEditAdrData((p) => ({ ...p, alternatives: e.target.value }))}
                          placeholder="Alternatives (one per line)"
                          rows={2}
                        />
                        <Textarea
                          value={editAdrData.consequences}
                          onChange={(e) => setEditAdrData((p) => ({ ...p, consequences: e.target.value }))}
                          placeholder="Consequences (one per line)"
                          rows={2}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="ghost" onClick={() => setEditingAdr(null)}>
                            Cancel
                          </Button>
                          <Button size="sm" onClick={() => handleSaveAdr(d.id)}>
                            Save
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* ─── WHITEBOARDS TAB ──────────────────────────────────────────── */}
      {tab === 'whiteboards' && id && (
        <WhiteboardList teamId={id} />
      )}

      {/* ─── IMPORTS TAB ───────────────────────────────────────────────── */}
      {tab === 'imports' && id && (
        <TeamImportsGallery teamId={id} />
      )}

      {/* ─── MEMBERS TAB ─────────────────────────────────────────────── */}
      {tab === 'members' && (
        <div className="space-y-2">
          {team!.members.map((m) => (
            <Card key={m.id}>
              <CardContent className="py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                    {m.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <Badge className={`text-[10px] ${roleColors[m.role]}`}>
                    <Shield className="h-2.5 w-2.5 mr-0.5" />
                    {m.role}
                  </Badge>
                  {/* Owner can manage roles of non-owners */}
                  {isOwnerOrAdmin && m.role !== 'OWNER' && m.userId !== currentUser?.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreVertical className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {m.role !== 'ADMIN' && (
                          <DropdownMenuItem onClick={() => handleRoleChange(m.userId, 'ADMIN')}>
                            <Shield className="h-3 w-3 mr-2" /> Make Admin
                          </DropdownMenuItem>
                        )}
                        {m.role !== 'MEMBER' && (
                          <DropdownMenuItem onClick={() => handleRoleChange(m.userId, 'MEMBER')}>
                            <Users className="h-3 w-3 mr-2" /> Make Member
                          </DropdownMenuItem>
                        )}
                        {m.role !== 'VIEWER' && (
                          <DropdownMenuItem onClick={() => handleRoleChange(m.userId, 'VIEWER')}>
                            <Eye className="h-3 w-3 mr-2" /> Make Viewer
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleRemoveMember(m.userId)}
                        >
                          <UserMinus className="h-3 w-3 mr-2" /> Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ─── CAREER PATHS TAB ────────────────────────────────────────── */}
      {tab === 'career-paths' && (() => {
        // Inline reusable topic picker
        return (
          <div className="space-y-4">
            {isOwnerOrAdmin && (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate(`/learn/paths/generate?teamId=${team.id}`)}>
                  <Sparkles className="h-4 w-4 mr-2" />AI Generate
                </Button>
                <Button size="sm" onClick={openCpCreate}>
                  <Plus className="h-4 w-4 mr-2" />New Career Path
                </Button>
              </div>
            )}

            {loadingCareerPaths ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : teamCareerPaths.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <Route className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="font-medium mb-1">No Team Career Paths</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {isOwnerOrAdmin
                      ? 'Create structured learning paths and assign specific members — perfect for large teams.'
                      : 'No career paths have been created for this team yet.'}
                  </p>
                  {isOwnerOrAdmin && (
                    <div className="flex gap-2 justify-center">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/learn/paths/generate?teamId=${team.id}`)}>
                        <Sparkles className="h-4 w-4 mr-2" />AI Generate
                      </Button>
                      <Button size="sm" onClick={openCpCreate}>
                        <Plus className="h-4 w-4 mr-2" />Create Path
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {teamCareerPaths.map((path) => {
                  const isExpanded = cpExpandedId === path.id;
                  const assignedCount = path.assignments?.length ?? 0;

                  return (
                    <Card key={path.id} className="overflow-hidden">
                      {/* Header — always visible */}
                      <div
                        className="p-4 sm:p-5 cursor-pointer hover:bg-muted/30 transition-colors select-none"
                        onClick={() => setCpExpandedId(isExpanded ? null : path.id)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 rotate-180" />}
                              <h3 className="font-semibold truncate">{path.name}</h3>
                            </div>
                            {path.description && (
                              <p className="text-xs text-muted-foreground ml-6 mb-1.5 line-clamp-1">{path.description}</p>
                            )}
                            <div className="ml-6 flex flex-wrap items-center gap-3">
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <BookOpen className="h-3.5 w-3.5" />{path.topics.length} topics
                              </span>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />{assignedCount} assigned
                              </span>
                            </div>
                          </div>
                          {isOwnerOrAdmin && (
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-8 w-8" title="Edit path" onClick={() => openCpEdit(path)}>
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" title="Manage members" onClick={() => openCpAssign(path)}>
                                <UserPlus className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete path" onClick={() => setCpDeleteTarget(path)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expanded body */}
                      {isExpanded && (
                        <div className="border-t">
                          {/* Topics list */}
                          {path.topics.length > 0 ? (
                            <div className="px-5 py-3 space-y-1.5">
                              <p className="text-xs font-medium text-muted-foreground mb-2">Topics ({path.topics.length})</p>
                              {path.topics.map((topic, idx) => (
                                <div key={topic.topicSlug} className="flex items-center gap-3 text-sm py-1.5 px-2 rounded-lg bg-muted/30">
                                  <span className="text-xs font-mono text-muted-foreground w-5 text-center shrink-0">{idx + 1}</span>
                                  {topic.isGenerated && <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />}
                                  <span className="truncate flex-1 font-medium">{topic.topicTitle}</span>
                                  <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${CATEGORY_BADGE_COLORS[topic.topicCategory] ?? 'bg-muted text-muted-foreground'}`}>
                                    {categoryLabels[topic.topicCategory] ?? topic.topicCategory}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="px-5 py-4 text-sm text-muted-foreground">
                              No topics — <button className="text-primary hover:underline" onClick={() => openCpEdit(path)}>edit to add topics</button>
                            </div>
                          )}

                          {/* Assigned members */}
                          <div className="border-t px-5 py-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs font-medium text-muted-foreground">Assigned Members ({assignedCount})</p>
                              {isOwnerOrAdmin && (
                                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => openCpAssign(path)}>
                                  <UserPlus className="h-3 w-3 mr-1" />Manage
                                </Button>
                              )}
                            </div>
                            {assignedCount === 0 ? (
                              <p className="text-xs text-muted-foreground italic">No members assigned yet</p>
                            ) : (
                              <div className="space-y-1.5">
                                {(path.assignments ?? []).map((a) => {
                                  const member = team!.members.find((m) => m.userId === a.userId);
                                  const name = a.user?.name ?? member?.user?.name ?? 'Unknown';
                                  const email = a.user?.email ?? member?.user?.email ?? '';
                                  const completed = a.progress?.completedTopics?.length ?? 0;
                                  const pct = path.topics.length > 0 ? Math.round((completed / path.topics.length) * 100) : 0;
                                  return (
                                    <div key={a.id} className="flex items-center gap-3 py-1.5 px-2 rounded-lg border bg-muted/20">
                                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                                        {name.charAt(0).toUpperCase()}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{name}</p>
                                        {email && <p className="text-xs text-muted-foreground truncate">{email}</p>}
                                      </div>
                                      <div className="text-right shrink-0">
                                        <p className="text-xs font-medium">{pct}%</p>
                                        <p className="text-xs text-muted-foreground">{completed}/{path.topics.length}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}

            {/* ── Create Dialog ─────────────────────────────────────── */}
            <Dialog open={showCreateCareerPath} onOpenChange={setShowCreateCareerPath}>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>New Team Career Path</DialogTitle>
                  <DialogDescription>Build a structured learning journey for your team members.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Path Name *</label>
                    <Input placeholder="e.g. Backend Engineer Onboarding" value={cpName} onChange={(e) => setCpName(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Description</label>
                    <Textarea placeholder="What will learners achieve?" value={cpDescription} onChange={(e) => setCpDescription(e.target.value)} rows={2} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Topics
                      {!cpTopicsLoaded && cpAllTopics.length === 0 && (
                        <span className="ml-2 text-xs text-muted-foreground font-normal">
                          <Loader2 className="h-3 w-3 inline animate-spin mr-1" />Loading…
                        </span>
                      )}
                    </label>
                    {!cpTopicsLoaded && cpAllTopics.length === 0 ? (
                      <div className="border rounded-lg py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />Loading topics from all categories…
                      </div>
                    ) : (
                      <TeamTopicPickerList
                        topics={cpAllTopics}
                        selected={cpSelectedTopics}
                        search={cpTopicSearch}
                        onSearch={setCpTopicSearch}
                        onToggle={(t) => toggleCpTopicInList(t, cpSelectedTopics, setCpSelectedTopics)}
                        onRemove={(slug) => setCpSelectedTopics((prev) => prev.filter((t) => t.topicSlug !== slug))}
                      />
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowCreateCareerPath(false)}>Cancel</Button>
                  <Button onClick={handleCreateTeamCareerPath} disabled={cpCreateLoading || !cpName.trim()}>
                    {cpCreateLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                    Create Path
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* ── Edit Dialog ───────────────────────────────────────── */}
            <Dialog open={!!cpEditingPath} onOpenChange={(open: boolean) => { if (!open) setCpEditingPath(null); }}>
              <DialogContent className="max-w-5xl w-[calc(100vw-2rem)] max-h-[90vh] overflow-y-auto overflow-x-auto">
                <DialogHeader>
                  <DialogTitle>Edit Career Path</DialogTitle>
                  <DialogDescription>Update name, description, and topic list.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2 min-w-0 pr-8">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Path Name *</label>
                    <Input value={cpEditName} onChange={(e) => setCpEditName(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Description</label>
                    <Textarea value={cpEditDescription} onChange={(e) => setCpEditDescription(e.target.value)} rows={2} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Topics</label>
                    <TeamTopicPickerList
                      topics={cpAllTopics}
                      selected={cpEditTopics}
                      search={cpEditTopicSearch}
                      onSearch={setCpEditTopicSearch}
                      onToggle={(t) => toggleCpTopicInList(t, cpEditTopics, setCpEditTopics)}
                      onRemove={(slug) => setCpEditTopics((prev) => prev.filter((t) => t.topicSlug !== slug))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setCpEditingPath(null)}>Cancel</Button>
                  <Button onClick={handleSaveCpEdit} disabled={cpSavingEdit || !cpEditName.trim()}>
                    {cpSavingEdit ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Changes
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* ── Assign Members Dialog ─────────────────────────────── */}
            {(() => {
              const assignPath = teamCareerPaths.find((p) => p.id === cpAssignPathId);
              const filteredMembers = (team?.members ?? []).filter((m) => {
                const q = cpMemberSearch.toLowerCase();
                return !q || m.user.name.toLowerCase().includes(q) || m.user.email.toLowerCase().includes(q);
              });

              return (
                <Dialog open={!!cpAssignPathId} onOpenChange={(open: boolean) => { if (!open) setCpAssignPathId(null); }}>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Manage Members</DialogTitle>
                      <DialogDescription>
                        Select which team members are assigned to <strong>{assignPath?.name}</strong>.
                        Unchecked members will be unassigned.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 py-2">
                      <Input
                        placeholder="Search members…"
                        value={cpMemberSearch}
                        onChange={(e) => setCpMemberSearch(e.target.value)}
                      />

                      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                        <span>{cpAssignedIds.size} of {team?.members.length ?? 0} selected</span>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            className="text-primary hover:underline"
                            onClick={() => setCpAssignedIds(new Set(team?.members.map((m) => m.userId) ?? []))}
                          >
                            Select all
                          </button>
                          <button
                            type="button"
                            className="text-muted-foreground hover:underline"
                            onClick={() => setCpAssignedIds(new Set())}
                          >
                            Clear all
                          </button>
                        </div>
                      </div>

                      <div className="border rounded-lg divide-y max-h-72 overflow-y-auto">
                        {filteredMembers.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-6">No members found</p>
                        ) : filteredMembers.map((m) => {
                          const isChecked = cpAssignedIds.has(m.userId);
                          const toggle = () => setCpAssignedIds((prev) => {
                            const next = new Set(prev);
                            if (isChecked) next.delete(m.userId);
                            else next.add(m.userId);
                            return next;
                          });
                          return (
                            <button
                              key={m.userId}
                              type="button"
                              onClick={toggle}
                              className={`w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-muted/50 transition-colors ${isChecked ? 'bg-primary/5' : ''}`}
                            >
                              <div className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors ${isChecked ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                                {isChecked && <CheckCircle className="h-3 w-3 text-primary-foreground" />}
                              </div>
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                                {m.user.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{m.user.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
                              </div>
                              <Badge
                                variant="outline"
                                className={`text-xs shrink-0 ${
                                  m.role === 'OWNER' ? 'text-amber-600 border-amber-500/30' :
                                  m.role === 'ADMIN' ? 'text-blue-600 border-blue-500/30' : ''
                                }`}
                              >
                                {m.role.charAt(0) + m.role.slice(1).toLowerCase()}
                              </Badge>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setCpAssignPathId(null)}>Cancel</Button>
                      <Button onClick={handleSaveCpAssign} disabled={cpSavingAssign}>
                        {cpSavingAssign ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <UserPlus className="h-4 w-4 mr-2" />}
                        Save Assignments
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              );
            })()}

            {/* ── Delete Confirmation ───────────────────────────────── */}
            <Dialog open={!!cpDeleteTarget} onOpenChange={(open: boolean) => { if (!open) setCpDeleteTarget(null); }}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Delete Career Path?</DialogTitle>
                  <DialogDescription>
                    This will permanently delete <strong>"{cpDeleteTarget?.name}"</strong> and remove all member assignments.
                    This cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" disabled={cpDeleting} onClick={() => setCpDeleteTarget(null)}>Cancel</Button>
                  <Button
                    variant="destructive"
                    disabled={cpDeleting}
                    onClick={handleConfirmCpDelete}
                  >
                    {cpDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        );
      })()}

      {/* ─── ACTIVITY TAB ────────────────────────────────────────────── */}
      {tab === 'activity' && id && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Recent Activity
            </CardTitle>
            <CardDescription className="text-xs">
              A chronological feed of team actions
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <TeamActivityFeed teamId={id} />
          </CardContent>
        </Card>
      )}

      {/* ─── DASHBOARD TAB ────────────────────────────────────────── */}
      {tab === 'dashboard' && isOwnerOrAdmin && id && (
        <TeamLearningDashboard teamId={id} />
      )}

      {/* ─── SETTINGS TAB ─────────────────────────────────────────── */}
      {tab === 'settings' && isOwnerOrAdmin && (
        <div className="space-y-6">
          {settingsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {/* Interview Toggle */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Team Configuration
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Customize the experience for all team members.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <p className="font-medium text-sm">Hide Interview Mode</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        When enabled, team members won't see the Interview section. Useful for P2P learning teams.
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleHideInterview(!teamSettings.hideInterview)}
                      disabled={settingsSaving}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        teamSettings.hideInterview ? 'bg-primary' : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          teamSettings.hideInterview ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Team Learning Path */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Team Learning Path
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Set a custom topic order for your team members. They'll see topics in your curated sequence.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    {(['SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'] as const).map((cat) => {
                      const hasPath = teamSettings.learningPath?.some((p) => p.category === cat && p.topicOrder.length > 0);
                      return (
                        <button
                          key={cat}
                          onClick={() => handleLoadTopicsForCategory(cat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            editLearnPathCategory === cat
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background text-muted-foreground hover:text-foreground border-border'
                          }`}
                        >
                          {cat.replace('_', ' ')}
                          {hasPath && <span className="ml-1 text-green-500">✓</span>}
                        </button>
                      );
                    })}
                  </div>

                  {!isEditingLearnPath ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setIsEditingLearnPath(true); handleLoadTopicsForCategory(editLearnPathCategory); }}
                      >
                        <GripVertical className="h-3.5 w-3.5 mr-1.5" />
                        Edit Path for {editLearnPathCategory.replace('_', ' ')}
                      </Button>
                      {teamSettings.learningPath?.some((p) => p.category === editLearnPathCategory && p.topicOrder.length > 0) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={handleResetLearnPath}
                          disabled={settingsSaving}
                        >
                          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                          Reset to Default
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-col gap-1.5">
                        {editLearnPathTopics.map((topic, index) => (
                          <div
                            key={topic.slug}
                            draggable
                            onDragStart={() => handleSettingsDragStart(index)}
                            onDragOver={(e) => handleSettingsDragOver(e, index)}
                            className="flex items-center gap-3 p-2.5 rounded-lg border bg-card hover:shadow-sm cursor-grab active:cursor-grabbing transition-shadow"
                          >
                            <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-xs w-5 text-center text-muted-foreground font-mono">{index + 1}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-xs truncate">{topic.title}</p>
                            </div>
                            <Badge variant="outline" className="text-[10px] shrink-0">{topic.level}</Badge>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveLearnPath} disabled={settingsSaving}>
                          {settingsSaving ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
                          Save Path
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setIsEditingLearnPath(false)} disabled={settingsSaving}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Enterprise Credit Sync */}
              {team?.enterprise && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Enterprise Credit Sync
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Allocate enterprise credits to members who joined before the credit system was activated.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {syncResult && (
                      <div className="rounded-md bg-green-500/10 border border-green-500/20 p-3 text-sm text-green-700 dark:text-green-400 mb-3">
                        Allocated credits to {syncResult.allocated} of {syncResult.total} members ({syncResult.creditsPerSeat.toLocaleString()} credits each).
                      </div>
                    )}
                    <Button
                      size="sm"
                      disabled={syncingCredits}
                      onClick={async () => {
                        if (!id) return;
                        setSyncingCredits(true);
                        setSyncResult(null);
                        try {
                          const result = await teamService.syncEnterpriseCredits(id);
                          setSyncResult(result);
                        } catch (err: unknown) {
                          const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
                          setError({ title: 'Sync Failed', message: axiosErr.response?.data?.message || axiosErr.message || 'Failed to sync credits' });
                        } finally {
                          setSyncingCredits(false);
                        }
                      }}
                    >
                      {syncingCredits ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-1.5" />}
                      Sync Member Credits
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      {/* New Team Design Dialog */}
      {id && (
        <NewTeamDesignDialog
          open={showNewDesign}
          onOpenChange={setShowNewDesign}
          teamId={id}
        />
      )}
    </div>
  );
}
