import { useRef, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  GraduationCap,
  GripVertical,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
} from 'lucide-react';
import type { LearningTopic, Team, TeamSettings } from '@/types';

const LEARN_PATH_CATEGORIES = [
  'SYSTEM_DESIGN',
  'PROBLEM_SOLVING',
  'DATA_STRUCTURES',
  'DESIGN_PATTERNS',
] as const;

type LearnPathCategory = (typeof LEARN_PATH_CATEGORIES)[number] | string;

interface SyncResult {
  allocated: number;
  total: number;
  creditsPerSeat: number;
}

interface Props {
  team: Team;
  teamSettings: TeamSettings;
  settingsLoading: boolean;
  settingsSaving: boolean;
  /** Topics for the currently-selected learn-path category. */
  editLearnPathTopics: LearningTopic[];
  editLearnPathCategory: LearnPathCategory;
  onLoadTopicsForCategory: (category: LearnPathCategory) => Promise<void> | void;
  onReorderTopics: (topics: LearningTopic[]) => void;
  onToggleHideInterview: (value: boolean) => Promise<void> | void;
  onSaveLearnPath: () => Promise<void> | void;
  onResetLearnPath: () => Promise<void> | void;
  onSyncEnterpriseCredits: () => Promise<SyncResult>;
  onError: (message: string) => void;
}

export function TeamSettingsPanel({
  team,
  teamSettings,
  settingsLoading,
  settingsSaving,
  editLearnPathTopics,
  editLearnPathCategory,
  onLoadTopicsForCategory,
  onReorderTopics,
  onToggleHideInterview,
  onSaveLearnPath,
  onResetLearnPath,
  onSyncEnterpriseCredits,
  onError,
}: Props) {
  const [isEditingLearnPath, setIsEditingLearnPath] = useState(false);
  const [syncingCredits, setSyncingCredits] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const dragIndex = useRef<number | null>(null);

  const handleDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;
    const reordered = [...editLearnPathTopics];
    const [moved] = reordered.splice(dragIndex.current, 1);
    reordered.splice(index, 0, moved);
    dragIndex.current = index;
    onReorderTopics(reordered);
  };

  const handleSaveLearnPath = async () => {
    await onSaveLearnPath();
    setIsEditingLearnPath(false);
  };

  const handleResetLearnPath = async () => {
    await onResetLearnPath();
    setIsEditingLearnPath(false);
  };

  const handleSyncCredits = async () => {
    setSyncingCredits(true);
    setSyncResult(null);
    try {
      const result = await onSyncEnterpriseCredits();
      setSyncResult(result);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      onError(
        axiosErr.response?.data?.message ||
          axiosErr.message ||
          'Failed to sync credits',
      );
    } finally {
      setSyncingCredits(false);
    }
  };

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
                When enabled, team members won't see the Interview section.
                Useful for P2P learning teams.
              </p>
            </div>
            <button
              onClick={() => onToggleHideInterview(!teamSettings.hideInterview)}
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
            Set a custom topic order for your team members. They'll see topics
            in your curated sequence.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {LEARN_PATH_CATEGORIES.map((cat) => {
              const hasPath = teamSettings.learningPath?.some(
                (p) => p.category === cat && p.topicOrder.length > 0,
              );
              return (
                <button
                  key={cat}
                  onClick={() => onLoadTopicsForCategory(cat)}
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
                onClick={() => {
                  setIsEditingLearnPath(true);
                  void onLoadTopicsForCategory(editLearnPathCategory);
                }}
              >
                <GripVertical className="h-3.5 w-3.5 mr-1.5" />
                Edit Path for {editLearnPathCategory.replace('_', ' ')}
              </Button>
              {teamSettings.learningPath?.some(
                (p) =>
                  p.category === editLearnPathCategory &&
                  p.topicOrder.length > 0,
              ) && (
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
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    className="flex items-center gap-3 p-2.5 rounded-lg border bg-card hover:shadow-sm cursor-grab active:cursor-grabbing transition-shadow"
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-xs w-5 text-center text-muted-foreground font-mono">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs truncate">
                        {topic.title}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {topic.level}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSaveLearnPath}
                  disabled={settingsSaving}
                >
                  {settingsSaving ? (
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5 mr-1.5" />
                  )}
                  Save Path
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEditingLearnPath(false)}
                  disabled={settingsSaving}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enterprise Credit Sync */}
      {team.enterprise && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Enterprise Credit Sync
            </CardTitle>
            <CardDescription className="text-xs">
              Allocate enterprise credits to members who joined before the
              credit system was activated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {syncResult && (
              <div className="rounded-md bg-green-500/10 border border-green-500/20 p-3 text-sm text-green-700 dark:text-green-400 mb-3">
                Allocated credits to {syncResult.allocated} of{' '}
                {syncResult.total} members (
                {syncResult.creditsPerSeat.toLocaleString()} credits each).
              </div>
            )}
            <Button
              size="sm"
              disabled={syncingCredits}
              onClick={handleSyncCredits}
            >
              {syncingCredits ? (
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              )}
              Sync Member Credits
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
