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
import { Eye, Pencil, Loader2, ArrowRightLeft } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';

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
  const currentUser = useAuthStore((s) => s.user);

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

  const currentEditor = members.find((m) => m.whiteboardPermission === 'EDIT');

  const handleGrantEdit = async (member: WhiteboardMember) => {
    // Grant EDIT to this member (backend will demote the current editor)
    setUpdating(member.userId);
    try {
      await whiteboardService.setAccess(whiteboardId, member.userId, 'EDIT');

      setMembers((prev) =>
        prev.map((m) => {
          if (m.userId === member.userId) return { ...m, whiteboardPermission: 'EDIT' };
          // Demote previous editor to VIEW
          if (m.whiteboardPermission === 'EDIT') return { ...m, whiteboardPermission: 'VIEW' };
          return m;
        }),
      );

      // Notify via socket about the new editor
      onPermissionChanged(member.userId, 'EDIT');

      // Also notify about the demoted editor
      if (currentEditor && currentEditor.userId !== member.userId) {
        onPermissionChanged(currentEditor.userId, 'VIEW');
      }
    } catch {
      // Error handling
    } finally {
      setUpdating(null);
    }
  };

  const handleReclaimEdit = async () => {
    if (!currentUser?.id) return;
    // Owner reclaims edit — same as granting to self
    setUpdating(currentUser.id);
    try {
      await whiteboardService.setAccess(whiteboardId, currentUser.id, 'EDIT');

      setMembers((prev) =>
        prev.map((m) => {
          if (m.userId === currentUser.id) return { ...m, whiteboardPermission: 'EDIT' };
          if (m.whiteboardPermission === 'EDIT') return { ...m, whiteboardPermission: 'VIEW' };
          return m;
        }),
      );

      onPermissionChanged(currentUser.id, 'EDIT');
      if (currentEditor && currentEditor.userId !== currentUser.id) {
        onPermissionChanged(currentEditor.userId, 'VIEW');
      }
    } catch {
      // Error handling
    } finally {
      setUpdating(null);
    }
  };

  const isCurrentUserCreator = members.find((m) => m.userId === currentUser?.id)?.isCreator;
  const currentUserHasEdit = currentEditor?.userId === currentUser?.id;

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
          <>
            {/* Current editor banner */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-primary/5 border border-primary/10 text-sm">
              <Pencil className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="text-muted-foreground">Currently editing:</span>
              <span className="font-medium truncate">
                {currentEditor?.name || 'No one'}
              </span>
              {isCurrentUserCreator && !currentUserHasEdit && currentEditor && (
                <button
                  onClick={handleReclaimEdit}
                  disabled={updating !== null}
                  className="ml-auto flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors shrink-0"
                >
                  {updating === currentUser?.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <ArrowRightLeft className="h-3 w-3" />
                  )}
                  Reclaim
                </button>
              )}
            </div>

            <ScrollArea className="max-h-80">
              <div className="space-y-1 pr-2">
                {members.map((member) => {
                  const isEditor = member.whiteboardPermission === 'EDIT';
                  const canGrantEdit =
                    isCurrentUserCreator && !isEditor && member.userId !== currentUser?.id;

                  return (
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
                              Owner
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {member.email}
                        </p>
                      </div>

                      {isEditor ? (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary">
                          <Pencil className="h-3 w-3" />
                          Editing
                        </span>
                      ) : canGrantEdit ? (
                        <button
                          onClick={() => handleGrantEdit(member)}
                          disabled={updating !== null}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer transition-colors"
                        >
                          {updating === member.userId ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Pencil className="h-3 w-3" />
                          )}
                          Grant Edit
                        </button>
                      ) : (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground">
                          <Eye className="h-3 w-3" />
                          View
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </>
        )}

        <p className="text-xs text-muted-foreground mt-2">
          Only one person can edit at a time. Grant edit access to a team member, or reclaim it for yourself.
        </p>
      </DialogContent>
    </Dialog>
  );
}
