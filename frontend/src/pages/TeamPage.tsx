import { useEffect, useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { NewTeamDesignDialog } from '@/components/team/NewTeamDesignDialog';
import { TeamActivityFeed } from '@/components/team/TeamActivityFeed';
import {
  Users,
  Plus,
  Copy,
  Loader2,
  MessageSquare,
  FileText,
  UserPlus,
  CheckCircle,
  Activity,
  LogOut,
  Settings,
  Route,
  BarChart3,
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
import { useCategoriesStore } from '@/store/categories.store';
import { TeamLearningDashboard } from '@/components/team/TeamLearningDashboard';
import { TeamMembersPanel } from '@/components/team/TeamMembersPanel';
import { TeamSessionsPanel } from '@/components/team/TeamSessionsPanel';
import { TeamDecisionsPanel } from '@/components/team/TeamDecisionsPanel';
import { TeamSettingsPanel } from '@/components/team/TeamSettingsPanel';
import { TeamCareerPathsPanel } from '@/components/team/TeamCareerPathsPanel';
import { log } from '@/lib/log';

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
  const { fetchCategories } = useCategoriesStore();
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
  const [teamSettings, setTeamSettings] = useState<TeamSettings>({});
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [editLearnPathCategory, setEditLearnPathCategory] = useState<string>('SYSTEM_DESIGN');
  const [editLearnPathTopics, setEditLearnPathTopics] = useState<LearningTopic[]>([]);
  const [adrExploring, setAdrExploring] = useState(false);
  const [showNewDesign, setShowNewDesign] = useState(false);
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);
  const createSession = useChatStore((s) => s.createSession);
  // Comments panel
  const [commentsSessionId, setCommentsSessionId] = useState<string | null>(null);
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
        log.error('Failed to load team', err);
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

  const handleCreateDecision = async (input: {
    title: string;
    context: string;
    decision: string;
    alternatives: string[];
    consequences: string[];
    linkedSessionId?: string;
  }) => {
    if (!id) return;
    try {
      const d = await teamService.createDecision(id, {
        title: input.title,
        context: input.context,
        decision: input.decision,
        alternatives: input.alternatives,
        consequences: input.consequences,
        sessionId: input.linkedSessionId,
      });
      setDecisions((prev) => [d, ...prev]);
    } catch (err) {
      const raw = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const msg = Array.isArray(raw) ? raw.join(', ') : raw || 'Failed to create ADR.';
      setError({ title: 'Validation Error', message: msg });
    }
  };

  const handleExploreAdrWithAi = async (title: string, context: string) => {
    if (!id || !title.trim()) return;
    try {
      setAdrExploring(true);
      const initialMessage = [
        `I need help making an architecture decision for my team.`,
        ``,
        `**Decision Title:** ${title.trim()}`,
        context.trim() ? `**Context:** ${context.trim()}` : '',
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
        `ADR: ${title.trim()}`,
        initialMessage,
        `Architecture decision record exploration for: ${title.trim()}`,
        'DESIGN',
      );

      // Auto-share with team
      try { await teamService.shareSession(id, sessionId); } catch { /* non-critical */ }

      navigate(`/session/${sessionId}`, {
        state: {
          adrContext: {
            teamId: id,
            teamName: team?.name,
            title: title.trim(),
            context: context.trim(),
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

  const handleSaveAdr = async (
    decisionId: string,
    input: {
      title: string;
      context: string;
      decision: string;
      alternatives: string[];
      consequences: string[];
    },
  ) => {
    try {
      const updated = await teamService.updateDecision(decisionId, input);
      setDecisions((prev) => prev.map((d) => (d.id === decisionId ? updated : d)));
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

  const handleCreateCareerPath = async (input: {
    name: string;
    description: string;
    topics: CareerPathTopic[];
  }) => {
    if (!id) return;
    try {
      const path = await careerPathService.createCareerPath({
        name: input.name,
        description: input.description || undefined,
        teamId: id,
        topics: input.topics,
      });
      setTeamCareerPaths((prev) => [path, ...prev]);
    } catch {
      /* ignore */
    }
  };

  const handleSaveCareerPathEdit = async (
    pathId: string,
    input: { name: string; description: string; topics: CareerPathTopic[] },
  ) => {
    try {
      await careerPathService.updateCareerPath(pathId, {
        name: input.name,
        description: input.description || undefined,
      });
      await careerPathService.updateTopics(pathId, input.topics);
      setTeamCareerPaths((prev) =>
        prev.map((p) =>
          p.id === pathId
            ? {
                ...p,
                name: input.name,
                description: input.description || null,
                topics: input.topics,
              }
            : p,
        ),
      );
    } catch {
      /* ignore */
    }
  };

  const handleSaveCareerPathAssignments = async (
    pathId: string,
    userIds: Set<string>,
  ) => {
    if (!id) return;
    try {
      const path = teamCareerPaths.find((p) => p.id === pathId);
      const prevAssigned = new Set(
        (path?.assignments ?? []).map((a) => a.userId),
      );
      const toAssign = [...userIds].filter((uid) => !prevAssigned.has(uid));
      const toUnassign = [...prevAssigned].filter((uid) => !userIds.has(uid));
      if (toAssign.length > 0)
        await careerPathService.assignUsers(pathId, toAssign);
      for (const uid of toUnassign)
        await careerPathService.unassignUser(pathId, uid);
      const updated = await careerPathService.getTeamCareerPaths(id);
      setTeamCareerPaths(updated);
    } catch {
      /* ignore */
    }
  };

  const handleDeleteCareerPath = async (pathId: string) => {
    try {
      await careerPathService.deleteCareerPath(pathId);
      setTeamCareerPaths((prev) => prev.filter((p) => p.id !== pathId));
    } catch {
      /* ignore */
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
  };

  const handleResetLearnPath = async () => {
    const existingPaths = teamSettings.learningPath?.filter((p) => p.category !== editLearnPathCategory) ?? [];
    const updatedSettings: TeamSettings = { ...teamSettings, learningPath: existingPaths };
    await handleSaveTeamSettings(updatedSettings);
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
        <TeamSessionsPanel
          sessions={sessions}
          filteredSessions={filteredSessions}
          sessionFilter={sessionFilter}
          onSessionFilterChange={setSessionFilter}
          sessionSort={sessionSort}
          onSessionSortChange={setSessionSort}
          isOwnerOrAdmin={isOwnerOrAdmin}
          currentUserId={currentUser?.id}
          commentsSessionId={commentsSessionId}
          onOpenComments={setCommentsSessionId}
          onNewDesign={() => setShowNewDesign(true)}
          onNavigateToSession={(sessionId: string) => navigate(`/session/${sessionId}`)}
          onRequestReview={handleRequestReview}
          onReviewAction={handleReviewAction}
        />
      )}

      {/* ─── ADRs TAB ──────────────────────────────────────────────── */}
      {tab === 'decisions' && (
        <TeamDecisionsPanel
          decisions={decisions}
          sessions={sessions}
          isOwnerOrAdmin={isOwnerOrAdmin}
          currentUserId={currentUser?.id}
          adrExploring={adrExploring}
          onCreate={handleCreateDecision}
          onSaveEdit={handleSaveAdr}
          onUpdateStatus={handleUpdateDecisionStatus}
          onExploreWithAi={handleExploreAdrWithAi}
          onNavigateToSession={(sessionId: string) => navigate(`/session/${sessionId}`)}
        />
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
        <TeamMembersPanel
          members={team!.members}
          isOwnerOrAdmin={isOwnerOrAdmin}
          currentUserId={currentUser?.id}
          onRoleChange={handleRoleChange}
          onRemoveMember={handleRemoveMember}
        />
      )}

      {/* ─── CAREER PATHS TAB ────────────────────────────────────────── */}
      {tab === 'career-paths' && team && (
        <TeamCareerPathsPanel
          teamCareerPaths={teamCareerPaths}
          team={team}
          isOwnerOrAdmin={isOwnerOrAdmin}
          loadingCareerPaths={loadingCareerPaths}
          cpAllTopics={cpAllTopics}
          cpTopicsLoaded={cpTopicsLoaded}
          onEnsureTopicsLoaded={ensureCpTopicsLoaded}
          onCreatePath={handleCreateCareerPath}
          onSavePathEdit={handleSaveCareerPathEdit}
          onSaveAssignments={handleSaveCareerPathAssignments}
          onDeletePath={handleDeleteCareerPath}
          onNavigateToGenerate={() => navigate(`/learn/paths/generate?teamId=`)}
        />
      )}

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
      {tab === 'settings' && isOwnerOrAdmin && team && (
        <TeamSettingsPanel
          team={team}
          teamSettings={teamSettings}
          settingsLoading={settingsLoading}
          settingsSaving={settingsSaving}
          editLearnPathTopics={editLearnPathTopics}
          editLearnPathCategory={editLearnPathCategory}
          onLoadTopicsForCategory={handleLoadTopicsForCategory}
          onReorderTopics={setEditLearnPathTopics}
          onToggleHideInterview={handleToggleHideInterview}
          onSaveLearnPath={handleSaveLearnPath}
          onResetLearnPath={handleResetLearnPath}
          onSyncEnterpriseCredits={() => teamService.syncEnterpriseCredits(id!)}
          onError={(message) => setError({ title: 'Sync Failed', message })}
        />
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
