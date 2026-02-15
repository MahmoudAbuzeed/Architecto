import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { teamService } from '@/services/team.service';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ErrorDialog } from '@/components/ui/error-dialog';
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
} from 'lucide-react';
import type {
  Team,
  TeamSession,
  ArchitectureDecision,
} from '@/types';

const roleColors: Record<string, string> = {
  OWNER: 'bg-amber-500/10 text-amber-600',
  ADMIN: 'bg-blue-500/10 text-blue-600',
  MEMBER: 'bg-green-500/10 text-green-600',
  VIEWER: 'bg-gray-500/10 text-gray-600',
};

const statusIcons: Record<string, typeof CheckCircle> = {
  PROPOSED: Clock,
  ACCEPTED: CheckCircle,
  DEPRECATED: AlertTriangle,
  SUPERSEDED: Archive,
};

const statusColors: Record<string, string> = {
  PROPOSED: 'bg-yellow-500/10 text-yellow-600',
  ACCEPTED: 'bg-green-500/10 text-green-600',
  DEPRECATED: 'bg-red-500/10 text-red-600',
  SUPERSEDED: 'bg-gray-500/10 text-gray-600',
};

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
      const team = await teamService.createTeam(newTeamName, newTeamDesc || undefined);
      setTeams((prev) => [team, ...prev]);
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
      <ErrorDialog
        open={!!error}
        onOpenChange={() => setError(null)}
        title={error?.title}
        message={error?.message || ''}
      />
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            Team Workspaces
          </h1>
          <p className="text-muted-foreground mt-1">
            Collaborate on architecture designs with your team
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <UserPlus className="h-4 w-4" />
                Join Team
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join a Team</DialogTitle>
                <DialogDescription>Enter the invite code to join an existing team</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-4">
                <Label>Invite Code</Label>
                <Input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Paste invite code here..."
                />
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
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Create Team
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a Team</DialogTitle>
                <DialogDescription>Create a new team workspace for architecture collaboration</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-4">
                <div>
                  <Label>Team Name</Label>
                  <Input
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g., Backend Team"
                  />
                </div>
                <div>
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
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  {team.name}
                </CardTitle>
                {team.description && (
                  <CardDescription className="line-clamp-2">{team.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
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
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [team, setTeam] = useState<Team | null>(null);
  const [sessions, setSessions] = useState<TeamSession[]>([]);
  const [decisions, setDecisions] = useState<ArchitectureDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'sessions' | 'decisions' | 'members'>('sessions');
  const [showNewDecision, setShowNewDecision] = useState(false);
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);
  const [newDecision, setNewDecision] = useState({
    title: '',
    context: '',
    decision: '',
    alternatives: '',
    consequences: '',
  });

  useEffect(() => {
    if (!id) return;
    Promise.all([
      teamService.getTeam(id),
      teamService.getTeamSessions(id),
      teamService.getDecisions(id),
    ])
      .then(([t, s, d]) => {
        setTeam(t);
        setSessions(s);
        setDecisions(d);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCopyInvite = async () => {
    if (!id) return;
    try {
      const { inviteCode } = await teamService.getInviteLink(id);
      // Copy full invite URL, not just the code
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
      });
      setDecisions((prev) => [d, ...prev]);
      setShowNewDecision(false);
      setNewDecision({ title: '', context: '', decision: '', alternatives: '', consequences: '' });
    } catch {
      setError({
        title: 'Creation Failed',
        message: 'Failed to create architecture decision record. Please try again.',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="text-center py-20 text-muted-foreground">Team not found</div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <ErrorDialog
        open={!!error}
        onOpenChange={() => setError(null)}
        title={error?.title}
        message={error?.message || ''}
      />
      
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            {team.name}
          </h1>
          {team.description && (
            <p className="text-muted-foreground text-sm mt-1">{team.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={handleCopyInvite}
          >
            {copied ? <CheckCircle className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy Invite'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/teams')}>
            All Teams
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {(['sessions', 'decisions', 'members'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'sessions' ? `Shared Designs (${sessions.length})` : t === 'decisions' ? `ADRs (${decisions.length})` : `Members (${team.members.length})`}
          </button>
        ))}
      </div>

      {/* Shared Sessions Tab */}
      {tab === 'sessions' && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No shared designs yet. Share a design from your dashboard to collaborate.
              </CardContent>
            </Card>
          ) : (
            sessions.map((ts) => (
              <Card
                key={ts.id}
                className="hover:shadow-sm transition-shadow cursor-pointer"
                onClick={() => navigate(`/session/${ts.session.id}`)}
              >
                <CardContent className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{ts.session.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>by {ts.session.user.name}</span>
                      <Badge variant="outline" className="text-[10px]">{ts.session.mode}</Badge>
                      <span>{ts.session._count.messages} messages</span>
                      {ts.session._count.comments > 0 && (
                        <span className="flex items-center gap-0.5">
                          <MessageSquare className="h-3 w-3" />
                          {ts.session._count.comments}
                        </span>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Architecture Decisions Tab */}
      {tab === 'decisions' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Dialog open={showNewDecision} onOpenChange={setShowNewDecision}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <Plus className="h-4 w-4" />
                  New ADR
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>New Architecture Decision Record</DialogTitle>
                  <DialogDescription>Document a key architecture decision for the team</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <div>
                    <Label>Title</Label>
                    <Input
                      value={newDecision.title}
                      onChange={(e) => setNewDecision((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., Use PostgreSQL for primary database"
                    />
                  </div>
                  <div>
                    <Label>Context</Label>
                    <Textarea
                      value={newDecision.context}
                      onChange={(e) => setNewDecision((p) => ({ ...p, context: e.target.value }))}
                      placeholder="Why are we making this decision? What problem does it solve?"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Decision</Label>
                    <Textarea
                      value={newDecision.decision}
                      onChange={(e) => setNewDecision((p) => ({ ...p, decision: e.target.value }))}
                      placeholder="What was decided?"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Alternatives (one per line)</Label>
                    <Textarea
                      value={newDecision.alternatives}
                      onChange={(e) => setNewDecision((p) => ({ ...p, alternatives: e.target.value }))}
                      placeholder="What other options were considered?"
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Consequences (one per line)</Label>
                    <Textarea
                      value={newDecision.consequences}
                      onChange={(e) => setNewDecision((p) => ({ ...p, consequences: e.target.value }))}
                      placeholder="What are the implications of this decision?"
                      rows={2}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateDecision} disabled={!newDecision.title.trim()}>
                    Create ADR
                  </Button>
                </DialogFooter>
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
              return (
                <Card key={d.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-sm">{d.title}</h3>
                          <Badge className={`text-[10px] ${statusColors[d.status]}`}>
                            <StatusIcon className="h-2.5 w-2.5 mr-0.5" />
                            {d.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{d.context}</p>
                        <p className="text-xs"><strong>Decision:</strong> {d.decision}</p>
                        {d.alternatives.length > 0 && (
                          <div className="mt-1">
                            <span className="text-[10px] text-muted-foreground">
                              Alternatives: {d.alternatives.join(' · ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Members Tab */}
      {tab === 'members' && (
        <div className="space-y-2">
          {team.members.map((m) => (
            <Card key={m.id}>
              <CardContent className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                    {m.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                  </div>
                </div>
                <Badge className={`text-[10px] ${roleColors[m.role]}`}>
                  <Shield className="h-2.5 w-2.5 mr-0.5" />
                  {m.role}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
