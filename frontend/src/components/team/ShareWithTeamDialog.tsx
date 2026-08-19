import { useEffect, useState } from 'react';
import { teamService } from '@/services/team.service';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Loader2, CheckCircle, Share2 } from 'lucide-react';
import type { Team } from '@/types';

interface ShareWithTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string;
  sessionTitle: string;
}

export function ShareWithTeamDialog({
  open,
  onOpenChange,
  sessionId,
  sessionTitle,
}: ShareWithTeamDialogProps) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [shared, setShared] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    teamService
      .getMyTeams({ suppressErrorToast: true })
      .then(setTeams)
      .catch(() => setError('Failed to load teams'))
      .finally(() => setLoading(false));
  }, [open]);

  const handleShare = async (teamId: string) => {
    setSharing(teamId);
    setError(null);
    try {
      await teamService.shareSession(teamId, sessionId, { suppressErrorToast: true });
      setShared((prev) => new Set(prev).add(teamId));
    } catch (err) {
      setError(getApiErrorMessage(err).message);
    } finally {
      setSharing(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" />
            Share with Team
          </DialogTitle>
          <DialogDescription>
            Share &ldquo;{sessionTitle}&rdquo; with one of your teams for review and collaboration.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4 max-h-64 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : teams.length === 0 ? (
            <div className="text-center py-6">
              <Users className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">
                No teams yet. Create a team first to start sharing designs.
              </p>
            </div>
          ) : (
            teams.map((team) => {
              const isShared = shared.has(team.id);
              return (
                <div
                  key={team.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{team.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {team._count.members} member{team._count.members !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  {isShared ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Shared
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShare(team.id)}
                      disabled={sharing === team.id}
                    >
                      {sharing === team.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        'Share'
                      )}
                    </Button>
                  )}
                </div>
              );
            })
          )}

          {error && (
            <p className="text-xs text-destructive text-center pt-2">{error}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
