import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, MoreVertical, Shield, UserMinus, Users } from 'lucide-react';
import type { TeamMember, TeamRole } from '@/types';

const ROLE_BADGE_COLORS: Record<TeamRole, string> = {
  OWNER: 'bg-amber-500/10 text-amber-600',
  ADMIN: 'bg-blue-500/10 text-blue-600',
  MEMBER: 'bg-green-500/10 text-green-600',
  VIEWER: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
};

interface Props {
  members: TeamMember[];
  isOwnerOrAdmin: boolean;
  currentUserId: string | undefined;
  onRoleChange: (userId: string, role: TeamRole) => void;
  onRemoveMember: (userId: string) => void;
}

export function TeamMembersPanel({
  members,
  isOwnerOrAdmin,
  currentUserId,
  onRoleChange,
  onRemoveMember,
}: Props) {
  return (
    <div className="space-y-2">
      {members.map((m) => (
        <Card key={m.id}>
          <CardContent className="py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
                {m.user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{m.user.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {m.user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Badge className={`text-[10px] ${ROLE_BADGE_COLORS[m.role]}`}>
                <Shield className="h-2.5 w-2.5 mr-0.5" />
                {m.role}
              </Badge>
              {/* Owner can manage roles of non-owners */}
              {isOwnerOrAdmin &&
                m.role !== 'OWNER' &&
                m.userId !== currentUserId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {m.role !== 'ADMIN' && (
                        <DropdownMenuItem
                          onClick={() => onRoleChange(m.userId, 'ADMIN')}
                        >
                          <Shield className="h-3 w-3 mr-2" /> Make Admin
                        </DropdownMenuItem>
                      )}
                      {m.role !== 'MEMBER' && (
                        <DropdownMenuItem
                          onClick={() => onRoleChange(m.userId, 'MEMBER')}
                        >
                          <Users className="h-3 w-3 mr-2" /> Make Member
                        </DropdownMenuItem>
                      )}
                      {m.role !== 'VIEWER' && (
                        <DropdownMenuItem
                          onClick={() => onRoleChange(m.userId, 'VIEWER')}
                        >
                          <Eye className="h-3 w-3 mr-2" /> Make Viewer
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => onRemoveMember(m.userId)}
                      >
                        <UserMinus className="h-3 w-3 mr-2" /> Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
