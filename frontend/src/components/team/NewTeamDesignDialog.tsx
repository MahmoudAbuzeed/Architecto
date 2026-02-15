import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { teamService } from '@/services/team.service';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, PenTool, Wrench } from 'lucide-react';

interface NewTeamDesignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
}

type DesignType = 'scratch' | 'issue' | null;

export function NewTeamDesignDialog({
  open,
  onOpenChange,
  teamId,
}: NewTeamDesignDialogProps) {
  const navigate = useNavigate();
  const { createSession } = useChatStore();
  const [designType, setDesignType] = useState<DesignType>(null);
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!description.trim()) return;
    setCreating(true);
    try {
      const title =
        designType === 'scratch'
          ? 'New Team Design'
          : 'System Issue Resolution';
      const sessionId = await createSession(title, description, 'DESIGN');
      // Auto-share with team
      try {
        await teamService.shareSession(teamId, sessionId);
      } catch {
        // Session created but sharing failed -- user can share manually
      }
      onOpenChange(false);
      setDescription('');
      setDesignType(null);
      // Small delay to ensure session is fully created before navigation
      setTimeout(() => {
        navigate(`/session/${sessionId}`);
      }, 100);
    } finally {
      setCreating(false);
    }
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setDesignType(null);
      setDescription('');
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Team Design</DialogTitle>
          <DialogDescription>
            Start a design session that will be automatically shared with the team.
          </DialogDescription>
        </DialogHeader>

        {!designType ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4">
            <button
              onClick={() => setDesignType('scratch')}
              className="flex flex-col items-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-xl border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-all cursor-pointer"
            >
              <PenTool className="h-6 sm:h-8 w-6 sm:w-8 text-primary" />
              <div className="text-center">
                <p className="font-semibold text-sm">Design from Scratch</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Create a new system architecture design
                </p>
              </div>
            </button>
            <button
              onClick={() => setDesignType('issue')}
              className="flex flex-col items-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-xl border-2 border-dashed hover:border-orange-500 hover:bg-orange-500/5 transition-all cursor-pointer"
            >
              <Wrench className="h-6 sm:h-8 w-6 sm:w-8 text-orange-500" />
              <div className="text-center">
                <p className="font-semibold text-sm">Solve an Issue</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Fix an existing architecture problem
                </p>
              </div>
            </button>
          </div>
        ) : (
          <div className="space-y-4 py-6">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
              {designType === 'scratch' ? (
                <PenTool className="h-4 w-4 text-primary" />
              ) : (
                <Wrench className="h-4 w-4 text-orange-500" />
              )}
              <span className="font-medium">
                {designType === 'scratch'
                  ? 'Design from Scratch'
                  : 'Solve an Issue'}
              </span>
              <button
                onClick={() => setDesignType(null)}
                className="ml-auto text-xs text-muted-foreground hover:text-foreground"
              >
                Change
              </button>
            </div>

            <div className="space-y-2">
              <Label>
                {designType === 'scratch'
                  ? 'Describe the system you want to design'
                  : 'Describe the architecture issue you need to solve'}
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  designType === 'scratch'
                    ? 'e.g., Design a real-time chat system that supports 1M concurrent users with message persistence...'
                    : 'e.g., Our API gateway is becoming a bottleneck with 5000 rps, we need to redesign the routing layer...'
                }
                rows={4}
              />
            </div>

            <DialogFooter>
              <Button
                onClick={handleCreate}
                disabled={creating || !description.trim()}
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Start Design
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
