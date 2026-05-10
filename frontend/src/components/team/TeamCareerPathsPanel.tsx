import { useEffect, useState } from 'react';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  BookOpen,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Edit3,
  Loader2,
  Plus,
  Route,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CATEGORY_BADGE_COLORS } from '@/lib/learn-categories';
import { useCategoriesStore } from '@/store/categories.store';
import type {
  CareerPath,
  CareerPathTopic,
  LearningTopic,
  Team,
} from '@/types';

interface PathCreateInput {
  name: string;
  description: string;
  topics: CareerPathTopic[];
}

interface PathEditInput {
  name: string;
  description: string;
  topics: CareerPathTopic[];
}

interface Props {
  teamCareerPaths: CareerPath[];
  team: Team;
  isOwnerOrAdmin: boolean;
  loadingCareerPaths: boolean;
  cpAllTopics: LearningTopic[];
  cpTopicsLoaded: boolean;
  onEnsureTopicsLoaded: () => Promise<void> | void;
  onCreatePath: (input: PathCreateInput) => Promise<void>;
  onSavePathEdit: (pathId: string, input: PathEditInput) => Promise<void>;
  onSaveAssignments: (pathId: string, userIds: Set<string>) => Promise<void>;
  onDeletePath: (pathId: string) => Promise<void>;
  onNavigateToGenerate: () => void;
}

export function TeamCareerPathsPanel({
  teamCareerPaths,
  team,
  isOwnerOrAdmin,
  loadingCareerPaths,
  cpAllTopics,
  cpTopicsLoaded,
  onEnsureTopicsLoaded,
  onCreatePath,
  onSavePathEdit,
  onSaveAssignments,
  onDeletePath,
  onNavigateToGenerate,
}: Props) {
  const [cpExpandedId, setCpExpandedId] = useState<string | null>(null);

  // Create state
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<CareerPathTopic[]>([]);
  const [topicSearch, setTopicSearch] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Edit state
  const [editingPath, setEditingPath] = useState<CareerPath | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTopics, setEditTopics] = useState<CareerPathTopic[]>([]);
  const [editTopicSearch, setEditTopicSearch] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Assign state
  const [assignPathId, setAssignPathId] = useState<string | null>(null);
  const [assignedIds, setAssignedIds] = useState<Set<string>>(new Set());
  const [memberSearch, setMemberSearch] = useState('');
  const [savingAssign, setSavingAssign] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<CareerPath | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = async () => {
    setShowCreate(true);
    await onEnsureTopicsLoaded();
  };

  const openEdit = async (path: CareerPath) => {
    setEditingPath(path);
    setEditName(path.name);
    setEditDescription(path.description ?? '');
    setEditTopics([...path.topics]);
    await onEnsureTopicsLoaded();
  };

  const openAssign = (path: CareerPath) => {
    setAssignPathId(path.id);
    const alreadyAssigned = new Set(
      (path.assignments ?? []).map((a) => a.userId),
    );
    setAssignedIds(alreadyAssigned);
    setMemberSearch('');
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    setCreateLoading(true);
    try {
      await onCreatePath({
        name: name.trim(),
        description: description.trim(),
        topics: selectedTopics.map((t, i) => ({ ...t, order: i })),
      });
      setShowCreate(false);
      setName('');
      setDescription('');
      setSelectedTopics([]);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingPath || !editName.trim()) return;
    setSavingEdit(true);
    try {
      await onSavePathEdit(editingPath.id, {
        name: editName.trim(),
        description: editDescription.trim(),
        topics: editTopics.map((t, i) => ({ ...t, order: i })),
      });
      setEditingPath(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveAssign = async () => {
    if (!assignPathId) return;
    setSavingAssign(true);
    try {
      await onSaveAssignments(assignPathId, assignedIds);
      setAssignPathId(null);
    } finally {
      setSavingAssign(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeletePath(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const toggleTopicInList = (
    topic: LearningTopic,
    list: CareerPathTopic[],
    setter: React.Dispatch<React.SetStateAction<CareerPathTopic[]>>,
  ) => {
    const exists = list.find((t) => t.topicSlug === topic.slug);
    if (exists) {
      setter((prev) => prev.filter((t) => t.topicSlug !== topic.slug));
    } else {
      setter((prev) => [
        ...prev,
        {
          id: '',
          careerPathId: '',
          topicSlug: topic.slug,
          topicTitle: topic.title,
          topicCategory: topic.category,
          order: prev.length,
          isGenerated: false,
          createdAt: '',
        },
      ]);
    }
  };

  const assignPath = teamCareerPaths.find((p) => p.id === assignPathId);
  const filteredMembers = (team.members ?? []).filter((m) => {
    const q = memberSearch.toLowerCase();
    return (
      !q ||
      m.user.name.toLowerCase().includes(q) ||
      m.user.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {isOwnerOrAdmin && (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={onNavigateToGenerate}>
            <Sparkles className="h-4 w-4 mr-2" />
            AI Generate
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Career Path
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
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onNavigateToGenerate}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI Generate
                </Button>
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Path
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
                <div
                  className="p-4 sm:p-5 cursor-pointer hover:bg-muted/30 transition-colors select-none"
                  onClick={() =>
                    setCpExpandedId(isExpanded ? null : path.id)
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                        ) : (
                          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 rotate-180" />
                        )}
                        <h3 className="font-semibold truncate">{path.name}</h3>
                      </div>
                      {path.description && (
                        <p className="text-xs text-muted-foreground ml-6 mb-1.5 line-clamp-1">
                          {path.description}
                        </p>
                      )}
                      <div className="ml-6 flex flex-wrap items-center gap-3">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          {path.topics.length} topics
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {assignedCount} assigned
                        </span>
                      </div>
                    </div>
                    {isOwnerOrAdmin && (
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="Edit path"
                          onClick={() => openEdit(path)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="Manage members"
                          onClick={() => openAssign(path)}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          title="Delete path"
                          onClick={() => setDeleteTarget(path)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t">
                    {path.topics.length > 0 ? (
                      <div className="px-5 py-3 space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                          Topics ({path.topics.length})
                        </p>
                        {path.topics.map((topic, idx) => (
                          <TopicRow key={topic.topicSlug} idx={idx} topic={topic} />
                        ))}
                      </div>
                    ) : (
                      <div className="px-5 py-4 text-sm text-muted-foreground">
                        No topics —{' '}
                        <button
                          className="text-primary hover:underline"
                          onClick={() => openEdit(path)}
                        >
                          edit to add topics
                        </button>
                      </div>
                    )}

                    <div className="border-t px-5 py-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Assigned Members ({assignedCount})
                        </p>
                        {isOwnerOrAdmin && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => openAssign(path)}
                          >
                            <UserPlus className="h-3 w-3 mr-1" />
                            Manage
                          </Button>
                        )}
                      </div>
                      {assignedCount === 0 ? (
                        <p className="text-xs text-muted-foreground italic">
                          No members assigned yet
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {(path.assignments ?? []).map((a) => {
                            const member = team.members.find(
                              (m) => m.userId === a.userId,
                            );
                            const name =
                              a.user?.name ?? member?.user?.name ?? 'Unknown';
                            const email =
                              a.user?.email ?? member?.user?.email ?? '';
                            const completed =
                              a.progress?.completedTopics?.length ?? 0;
                            const pct =
                              path.topics.length > 0
                                ? Math.round(
                                    (completed / path.topics.length) * 100,
                                  )
                                : 0;
                            return (
                              <div
                                key={a.id}
                                className="flex items-center gap-3 py-1.5 px-2 rounded-lg border bg-muted/20"
                              >
                                <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                                  {name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">
                                    {name}
                                  </p>
                                  {email && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {email}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-xs font-medium">{pct}%</p>
                                  <p className="text-xs text-muted-foreground">
                                    {completed}/{path.topics.length}
                                  </p>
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

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Team Career Path</DialogTitle>
            <DialogDescription>
              Build a structured learning journey for your team members.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Path Name *
              </label>
              <Input
                placeholder="e.g. Backend Engineer Onboarding"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Description
              </label>
              <Textarea
                placeholder="What will learners achieve?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Topics
                {!cpTopicsLoaded && cpAllTopics.length === 0 && (
                  <span className="ml-2 text-xs text-muted-foreground font-normal">
                    <Loader2 className="h-3 w-3 inline animate-spin mr-1" />
                    Loading…
                  </span>
                )}
              </label>
              {!cpTopicsLoaded && cpAllTopics.length === 0 ? (
                <div className="border rounded-lg py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading topics from all categories…
                </div>
              ) : (
                <TeamTopicPickerList
                  topics={cpAllTopics}
                  selected={selectedTopics}
                  search={topicSearch}
                  onSearch={setTopicSearch}
                  onToggle={(t) =>
                    toggleTopicInList(t, selectedTopics, setSelectedTopics)
                  }
                  onRemove={(slug) =>
                    setSelectedTopics((prev) =>
                      prev.filter((t) => t.topicSlug !== slug),
                    )
                  }
                />
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createLoading || !name.trim()}
            >
              {createLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Create Path
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingPath}
        onOpenChange={(open: boolean) => {
          if (!open) setEditingPath(null);
        }}
      >
        <DialogContent className="max-w-5xl w-[calc(100vw-2rem)] max-h-[90vh] overflow-y-auto overflow-x-auto">
          <DialogHeader>
            <DialogTitle>Edit Career Path</DialogTitle>
            <DialogDescription>
              Update name, description, and topic list.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 min-w-0 pr-8">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Path Name *
              </label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Description
              </label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Topics</label>
              <TeamTopicPickerList
                topics={cpAllTopics}
                selected={editTopics}
                search={editTopicSearch}
                onSearch={setEditTopicSearch}
                onToggle={(t) => toggleTopicInList(t, editTopics, setEditTopics)}
                onRemove={(slug) =>
                  setEditTopics((prev) =>
                    prev.filter((t) => t.topicSlug !== slug),
                  )
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPath(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={savingEdit || !editName.trim()}
            >
              {savingEdit ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Members Dialog */}
      <Dialog
        open={!!assignPathId}
        onOpenChange={(open: boolean) => {
          if (!open) setAssignPathId(null);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Members</DialogTitle>
            <DialogDescription>
              Select which team members are assigned to{' '}
              <strong>{assignPath?.name}</strong>. Unchecked members will be
              unassigned.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Input
              placeholder="Search members…"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
            />

            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span>
                {assignedIds.size} of {team.members.length} selected
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() =>
                    setAssignedIds(new Set(team.members.map((m) => m.userId)))
                  }
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="text-muted-foreground hover:underline"
                  onClick={() => setAssignedIds(new Set())}
                >
                  Clear all
                </button>
              </div>
            </div>

            <div className="border rounded-lg divide-y max-h-72 overflow-y-auto">
              {filteredMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No members found
                </p>
              ) : (
                filteredMembers.map((m) => {
                  const isChecked = assignedIds.has(m.userId);
                  const toggle = () =>
                    setAssignedIds((prev) => {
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
                      <div
                        className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors ${isChecked ? 'bg-primary border-primary' : 'border-muted-foreground'}`}
                      >
                        {isChecked && (
                          <CheckCircle className="h-3 w-3 text-primary-foreground" />
                        )}
                      </div>
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {m.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {m.user.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {m.user.email}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-xs shrink-0 ${
                          m.role === 'OWNER'
                            ? 'text-amber-600 border-amber-500/30'
                            : m.role === 'ADMIN'
                              ? 'text-blue-600 border-blue-500/30'
                              : ''
                        }`}
                      >
                        {m.role.charAt(0) + m.role.slice(1).toLowerCase()}
                      </Badge>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignPathId(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAssign} disabled={savingAssign}>
              {savingAssign ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4 mr-2" />
              )}
              Save Assignments
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open: boolean) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Career Path?</DialogTitle>
            <DialogDescription>
              This will permanently delete{' '}
              <strong>"{deleteTarget?.name}"</strong> and remove all member
              assignments. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TopicRow({ idx, topic }: { idx: number; topic: CareerPathTopic }) {
  const { labels: categoryLabels } = useCategoriesStore();
  return (
    <div className="flex items-center gap-3 text-sm py-1.5 px-2 rounded-lg bg-muted/30">
      <span className="text-xs font-mono text-muted-foreground w-5 text-center shrink-0">
        {idx + 1}
      </span>
      {topic.isGenerated && (
        <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />
      )}
      <span className="truncate flex-1 font-medium">{topic.topicTitle}</span>
      <span
        className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${
          CATEGORY_BADGE_COLORS[topic.topicCategory] ??
          'bg-muted text-muted-foreground'
        }`}
      >
        {categoryLabels[topic.topicCategory] ?? topic.topicCategory}
      </span>
    </div>
  );
}

function TeamTopicPickerList({
  topics,
  selected,
  search,
  onSearch,
  onToggle,
  onRemove,
}: {
  topics: LearningTopic[];
  selected: CareerPathTopic[];
  search: string;
  onSearch: (v: string) => void;
  onToggle: (t: LearningTopic) => void;
  onRemove: (slug: string) => void;
}) {
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const [catFilter, setCatFilter] = useState('ALL');
  const selectedSet = new Set(selected.map((s) => s.topicSlug));
  const filtered = topics.filter((t) => {
    const q = search.toLowerCase();
    const matchCat = catFilter === 'ALL' || t.category === catFilter;
    return matchCat && (!q || t.title.toLowerCase().includes(q));
  });
  return (
    <div className="space-y-2 min-w-0">
      <div className="flex gap-2 min-w-0">
        <Input
          placeholder="Search…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="flex-1 min-w-0 h-8 text-sm"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="shrink-0 w-36 text-xs border rounded-md px-2 py-1 h-8 bg-background"
        >
          {Object.entries(categoryLabels).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="border rounded-lg max-h-44 overflow-y-auto overflow-x-hidden divide-y min-w-0">
        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-5">
            No topics found
          </p>
        ) : (
          filtered.map((t) => {
            const isSel = selectedSet.has(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => onToggle(t)}
                className={`w-full min-w-0 flex items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/50 text-sm transition-colors ${isSel ? 'bg-primary/5' : ''}`}
              >
                <div
                  className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${isSel ? 'bg-primary border-primary' : 'border-muted-foreground'}`}
                >
                  {isSel && (
                    <CheckCircle className="h-3 w-3 text-primary-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0 overflow-hidden">
                  <span className="font-medium truncate block">{t.title}</span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded inline-block truncate max-w-full ${CATEGORY_BADGE_COLORS[t.category] ?? ''}`}
                  >
                    {categoryLabels[t.category] ?? t.category}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
      {selected.length > 0 && (
        <div className="space-y-1 max-h-28 overflow-y-auto overflow-x-hidden min-w-0">
          <p className="text-xs text-muted-foreground font-medium">
            {selected.length} selected (in order):
          </p>
          {selected.map((t, i) => (
            <div
              key={t.topicSlug}
              className="flex items-center gap-2 min-w-0 text-xs p-1.5 rounded border bg-muted/30"
            >
              <span className="font-mono text-muted-foreground w-4 shrink-0">
                {i + 1}
              </span>
              <span className="flex-1 min-w-0 truncate">{t.topicTitle}</span>
              <button
                type="button"
                onClick={() => onRemove(t.topicSlug)}
                className="text-muted-foreground hover:text-destructive shrink-0 p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
