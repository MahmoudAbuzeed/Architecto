import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertTriangle,
  Archive,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  MoreVertical,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  ArchitectureDecision,
  DecisionStatus,
  TeamSession,
} from '@/types';

const STATUS_ICONS: Record<DecisionStatus, typeof CheckCircle> = {
  PROPOSED: Clock,
  ACCEPTED: CheckCircle,
  DEPRECATED: AlertTriangle,
  SUPERSEDED: Archive,
};

const STATUS_BADGE_COLORS: Record<DecisionStatus, string> = {
  PROPOSED: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  ACCEPTED: 'bg-green-500/10 text-green-600 dark:text-green-400',
  DEPRECATED: 'bg-red-500/10 text-red-600 dark:text-red-400',
  SUPERSEDED: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
};

interface CreateDecisionInput {
  title: string;
  context: string;
  decision: string;
  alternatives: string[];
  consequences: string[];
  linkedSessionId?: string;
}

interface EditDecisionInput {
  title: string;
  context: string;
  decision: string;
  alternatives: string[];
  consequences: string[];
}

interface Props {
  decisions: ArchitectureDecision[];
  sessions: TeamSession[];
  isOwnerOrAdmin: boolean;
  currentUserId: string | undefined;
  adrExploring: boolean;
  onCreate: (input: CreateDecisionInput) => Promise<void> | void;
  onSaveEdit: (
    decisionId: string,
    input: EditDecisionInput,
  ) => Promise<void> | void;
  onUpdateStatus: (decisionId: string, status: DecisionStatus) => void;
  onExploreWithAi: (title: string, context: string) => Promise<void> | void;
  onNavigateToSession: (sessionId: string) => void;
}

export function TeamDecisionsPanel({
  decisions,
  sessions,
  isOwnerOrAdmin,
  currentUserId,
  adrExploring,
  onCreate,
  onSaveEdit,
  onUpdateStatus,
  onExploreWithAi,
  onNavigateToSession,
}: Props) {
  const [showNewDecision, setShowNewDecision] = useState(false);
  const [adrStep, setAdrStep] = useState<'initial' | 'manual'>('initial');
  const [adrTitle, setAdrTitle] = useState('');
  const [adrContext, setAdrContext] = useState('');

  const [newDecision, setNewDecision] = useState({
    title: '',
    context: '',
    decision: '',
    alternatives: '',
    consequences: '',
    linkedSessionId: '',
  });

  const [expandedAdr, setExpandedAdr] = useState<string | null>(null);
  const [editingAdr, setEditingAdr] = useState<string | null>(null);
  const [editAdrData, setEditAdrData] = useState({
    title: '',
    context: '',
    decision: '',
    alternatives: '',
    consequences: '',
  });

  const resetCreateForm = () => {
    setAdrStep('initial');
    setAdrTitle('');
    setAdrContext('');
    setNewDecision({
      title: '',
      context: '',
      decision: '',
      alternatives: '',
      consequences: '',
      linkedSessionId: '',
    });
  };

  const handleCreate = async () => {
    if (!newDecision.title.trim()) return;
    await onCreate({
      title: newDecision.title,
      context: newDecision.context,
      decision: newDecision.decision,
      alternatives: newDecision.alternatives.split('\n').filter(Boolean),
      consequences: newDecision.consequences.split('\n').filter(Boolean),
      linkedSessionId: newDecision.linkedSessionId || undefined,
    });
    setShowNewDecision(false);
    resetCreateForm();
  };

  const handleSave = async (decisionId: string) => {
    await onSaveEdit(decisionId, {
      title: editAdrData.title,
      context: editAdrData.context,
      decision: editAdrData.decision,
      alternatives: editAdrData.alternatives.split('\n').filter(Boolean),
      consequences: editAdrData.consequences.split('\n').filter(Boolean),
    });
    setEditingAdr(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-xs text-muted-foreground">
          Document architecture decisions for the team to reference.
        </p>
        <Dialog
          open={showNewDecision}
          onOpenChange={(open) => {
            setShowNewDecision(open);
            if (!open) resetCreateForm();
          }}
        >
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

            {/* Step 1: title + context */}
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
                    <Label>
                      Context{' '}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      value={adrContext}
                      onChange={(e) => setAdrContext(e.target.value)}
                      placeholder="What problem are you solving? What constraints exist? Why does this decision matter now?"
                      rows={4}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Explore with AI</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        The AI will analyze your decision, present all
                        alternatives with pros &amp; cons, recommend the best
                        approach, and draw architecture diagrams — then you
                        save it as an ADR.
                      </p>
                    </div>
                  </div>
                  <Button
                    className="w-full gap-2"
                    disabled={!adrTitle.trim() || adrExploring}
                    onClick={() => onExploreWithAi(adrTitle, adrContext)}
                  >
                    {adrExploring ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Starting session…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Explore with AI &rarr;
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">
                    or fill in manually
                  </span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  disabled={!adrTitle.trim()}
                  onClick={() => {
                    setNewDecision((p) => ({
                      ...p,
                      title: adrTitle,
                      context: adrContext,
                    }));
                    setAdrStep('manual');
                  }}
                >
                  Fill in Manually
                </Button>
              </>
            )}

            {/* Step 2: manual form */}
            {adrStep === 'manual' && (
              <>
                <div className="space-y-4 py-2 max-h-[55vh] overflow-y-auto">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={newDecision.title}
                      onChange={(e) =>
                        setNewDecision((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Context</Label>
                    <Textarea
                      value={newDecision.context}
                      onChange={(e) =>
                        setNewDecision((p) => ({
                          ...p,
                          context: e.target.value,
                        }))
                      }
                      placeholder="Why are we making this decision?"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Decision</Label>
                    <Textarea
                      value={newDecision.decision}
                      onChange={(e) =>
                        setNewDecision((p) => ({
                          ...p,
                          decision: e.target.value,
                        }))
                      }
                      placeholder="What was decided?"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Alternatives{' '}
                      <span className="text-muted-foreground font-normal text-xs">
                        (one per line)
                      </span>
                    </Label>
                    <Textarea
                      value={newDecision.alternatives}
                      onChange={(e) =>
                        setNewDecision((p) => ({
                          ...p,
                          alternatives: e.target.value,
                        }))
                      }
                      placeholder="What other options were considered?"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Consequences{' '}
                      <span className="text-muted-foreground font-normal text-xs">
                        (one per line)
                      </span>
                    </Label>
                    <Textarea
                      value={newDecision.consequences}
                      onChange={(e) =>
                        setNewDecision((p) => ({
                          ...p,
                          consequences: e.target.value,
                        }))
                      }
                      placeholder="What are the implications?"
                      rows={2}
                    />
                  </div>
                  {sessions.length > 0 && (
                    <div className="space-y-2">
                      <Label>
                        Link to Design{' '}
                        <span className="text-muted-foreground font-normal text-xs">
                          (optional)
                        </span>
                      </Label>
                      <select
                        value={newDecision.linkedSessionId}
                        onChange={(e) =>
                          setNewDecision((p) => ({
                            ...p,
                            linkedSessionId: e.target.value,
                          }))
                        }
                        className="w-full text-sm border rounded px-2 py-1.5 bg-background"
                      >
                        <option value="">No linked design</option>
                        {sessions.map((s) => (
                          <option key={s.sessionId} value={s.sessionId}>
                            {s.session.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button
                    variant="ghost"
                    onClick={() => setAdrStep('initial')}
                  >
                    ← Back
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={!newDecision.title.trim()}
                  >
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
            No architecture decisions yet. Create an ADR to document team
            decisions.
          </CardContent>
        </Card>
      ) : (
        decisions.map((d) => {
          const StatusIcon = STATUS_ICONS[d.status] || Clock;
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
                      <Badge
                        className={`text-[10px] ${STATUS_BADGE_COLORS[d.status]}`}
                      >
                        <StatusIcon className="h-2.5 w-2.5 mr-0.5" />
                        {d.status}
                      </Badge>
                      {d.sessionId && (
                        <Badge
                          variant="outline"
                          className="text-[10px] gap-0.5"
                        >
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
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {d.context}
                      </p>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {currentUserId === d.authorId && (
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
                            <DropdownMenuItem
                              onClick={() =>
                                onUpdateStatus(d.id, 'ACCEPTED')
                              }
                            >
                              <CheckCircle className="h-3 w-3 mr-2" /> Accept
                            </DropdownMenuItem>
                          )}
                          {d.status !== 'DEPRECATED' && (
                            <DropdownMenuItem
                              onClick={() =>
                                onUpdateStatus(d.id, 'DEPRECATED')
                              }
                            >
                              <AlertTriangle className="h-3 w-3 mr-2" />{' '}
                              Deprecate
                            </DropdownMenuItem>
                          )}
                          {d.status !== 'SUPERSEDED' && (
                            <DropdownMenuItem
                              onClick={() =>
                                onUpdateStatus(d.id, 'SUPERSEDED')
                              }
                            >
                              <Archive className="h-3 w-3 mr-2" /> Supersede
                            </DropdownMenuItem>
                          )}
                        </>
                      )}
                      {d.sessionId && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() =>
                              onNavigateToSession(d.sessionId as string)
                            }
                          >
                            <ExternalLink className="h-3 w-3 mr-2" /> View
                            Linked Design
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
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                        Context
                      </h4>
                      <p className="text-xs whitespace-pre-wrap">{d.context}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                        Decision
                      </h4>
                      <p className="text-xs whitespace-pre-wrap">
                        {d.decision}
                      </p>
                    </div>
                    {d.alternatives.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                          Alternatives Considered
                        </h4>
                        <ul className="list-disc list-inside text-xs space-y-0.5">
                          {d.alternatives.map((a, i) => (
                            <li key={i}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {d.consequences.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                          Consequences
                        </h4>
                        <ul className="list-disc list-inside text-xs space-y-0.5">
                          {d.consequences.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {d.sessionId && currentUserId === d.authorId && (
                      <div className="pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                          onClick={() =>
                            onNavigateToSession(d.sessionId as string)
                          }
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Continue in AI
                        </Button>
                      </div>
                    )}
                    {d.sessionId && currentUserId !== d.authorId && (
                      <div className="pt-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="gap-1.5 text-xs"
                          onClick={() =>
                            onNavigateToSession(d.sessionId as string)
                          }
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
                      onChange={(e) =>
                        setEditAdrData((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="Title"
                    />
                    <Textarea
                      value={editAdrData.context}
                      onChange={(e) =>
                        setEditAdrData((p) => ({
                          ...p,
                          context: e.target.value,
                        }))
                      }
                      placeholder="Context"
                      rows={2}
                    />
                    <Textarea
                      value={editAdrData.decision}
                      onChange={(e) =>
                        setEditAdrData((p) => ({
                          ...p,
                          decision: e.target.value,
                        }))
                      }
                      placeholder="Decision"
                      rows={2}
                    />
                    <Textarea
                      value={editAdrData.alternatives}
                      onChange={(e) =>
                        setEditAdrData((p) => ({
                          ...p,
                          alternatives: e.target.value,
                        }))
                      }
                      placeholder="Alternatives (one per line)"
                      rows={2}
                    />
                    <Textarea
                      value={editAdrData.consequences}
                      onChange={(e) =>
                        setEditAdrData((p) => ({
                          ...p,
                          consequences: e.target.value,
                        }))
                      }
                      placeholder="Consequences (one per line)"
                      rows={2}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingAdr(null)}
                      >
                        Cancel
                      </Button>
                      <Button size="sm" onClick={() => handleSave(d.id)}>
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
  );
}
