import { useState, useEffect } from 'react';
import { whiteboardService, type WhiteboardMember } from '@/services/whiteboard.service';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Eye, Pencil, Loader2 } from 'lucide-react';

interface WhiteboardAccessManagerProps {
  whiteboardId: string;
  isOpen: boolean;
  onClose: () => void;
  onPermissionChanged: (targetUserId: string, permission: string) => void;
}

export function WhiteboardAccessManager({
  whiteboardId,
  isOpen,
  onClose,
  onPermissionChanged,
}: WhiteboardAccessManagerProps) {
  const [members, setMembers] = useState<WhiteboardMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && whiteboardId) {
      setLoading(true);
      whiteboardService
        .getMembers(whiteboardId)
        .then(setMembers)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isOpen, whiteboardId]);

  const handleTogglePermission = async (member: WhiteboardMember) => {
    if (member.isCreator) return;
    const newPermission = member.whiteboardPermission === 'EDIT' ? 'VIEW' : 'EDIT';
    setUpdating(member.userId);
    try {
      await whiteboardService.setAccess(whiteboardId, member.userId, newPermission);
      setMembers((prev) =>
        prev.map((m) =>
          m.userId === member.userId
            ? { ...m, whiteboardPermission: newPermission }
            : m,
        ),
      );
      onPermissionChanged(member.userId, newPermission);
    } catch {
      // Error handling - silently fail
    } finally {
      setUpdating(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Whiteboard Access</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="max-h-80">
            <div className="space-y-1 pr-2">
              {members.map((member) => (
                <div
                  key={member.userId}
                  className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-muted/50"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.avatarUrl || undefined} />
                    <AvatarFallback className="text-xs">
                      {member.name?.charAt(0)?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium truncate">
                        {member.name}
                      </span>
                      {member.isCreator && (
                        <Badge variant="outline" className="text-[10px] px-1 py-0">
                          Creator
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.email}
                    </p>
                  </div>

                  <button
                    onClick={() => handleTogglePermission(member)}
                    disabled={member.isCreator || updating === member.userId}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      member.isCreator
                        ? 'bg-muted text-muted-foreground cursor-not-allowed'
                        : member.whiteboardPermission === 'EDIT'
                          ? 'bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80 cursor-pointer'
                    }`}
                  >
                    {updating === member.userId ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : member.whiteboardPermission === 'EDIT' ? (
                      <Pencil className="h-3 w-3" />
                    ) : (
                      <Eye className="h-3 w-3" />
                    )}
                    {member.whiteboardPermission}
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        <p className="text-xs text-muted-foreground mt-2">
          Click on a member's permission to toggle between View and Edit access.
        </p>
      </DialogContent>
    </Dialog>
  );
}
