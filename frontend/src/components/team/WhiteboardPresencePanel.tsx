import { useState } from 'react';
import type { ActiveUser } from '@/hooks/useWhiteboardSocket';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Settings2, Users } from 'lucide-react';

interface WhiteboardPresencePanelProps {
  activeUsers: ActiveUser[];
  isAdmin: boolean;
  onManageAccess: () => void;
}

const MAX_VISIBLE_AVATARS = 5;

function getInitial(name: string): string {
  return name?.charAt(0)?.toUpperCase() || '?';
}

export function WhiteboardPresencePanel({
  activeUsers,
  isAdmin,
  onManageAccess,
}: WhiteboardPresencePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleUsers = activeUsers.slice(0, MAX_VISIBLE_AVATARS);
  const overflowCount = activeUsers.length - MAX_VISIBLE_AVATARS;

  return (
    <TooltipProvider>
      <div className="relative">
        {/* Avatar stack */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center -space-x-2 hover:opacity-80 transition-opacity"
        >
          {visibleUsers.map((user) => (
            <Tooltip key={user.userId}>
              <TooltipTrigger asChild>
                <Avatar
                  className="h-7 w-7 border-2 border-background ring-2 ring-transparent hover:ring-primary/20 transition-all"
                  style={{ borderColor: user.color }}
                >
                  <AvatarImage src={user.avatarUrl || undefined} alt={user.name} />
                  <AvatarFallback
                    className="text-[10px] font-medium text-white"
                    style={{ backgroundColor: user.color }}
                  >
                    {getInitial(user.name)}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {user.name} ({user.permission})
              </TooltipContent>
            </Tooltip>
          ))}
          {overflowCount > 0 && (
            <div className="h-7 w-7 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px] font-medium text-muted-foreground">
              +{overflowCount}
            </div>
          )}
          <div className="pl-3">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </button>

        {/* Expanded popover */}
        {expanded && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setExpanded(false)}
            />
            <div className="absolute right-0 top-full mt-2 z-50 w-64 rounded-lg border bg-popover shadow-lg">
              <div className="px-3 py-2 border-b">
                <p className="text-sm font-medium">
                  Online ({activeUsers.length})
                </p>
              </div>
              <div className="max-h-48 overflow-y-auto p-1">
                {activeUsers.map((user) => (
                  <div
                    key={user.userId}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md"
                  >
                    <div className="relative">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user.avatarUrl || undefined} />
                        <AvatarFallback
                          className="text-[9px] text-white"
                          style={{ backgroundColor: user.color }}
                        >
                          {getInitial(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-popover"
                        style={{ backgroundColor: user.color }}
                      />
                    </div>
                    <span className="text-sm truncate flex-1">{user.name}</span>
                    <Badge
                      variant={user.permission === 'EDIT' ? 'default' : 'secondary'}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {user.permission}
                    </Badge>
                  </div>
                ))}
              </div>
              {isAdmin && (
                <div className="border-t px-2 py-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start gap-2 text-xs"
                    onClick={() => {
                      setExpanded(false);
                      onManageAccess();
                    }}
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    Manage Access
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </TooltipProvider>
  );
}
