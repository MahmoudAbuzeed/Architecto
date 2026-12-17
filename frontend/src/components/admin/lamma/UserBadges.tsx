import { StatusChip } from '@/components/admin/primitives';
import type { LammaUser } from '@/types/lamma';

/** Admin, guest, blocked, staff: what kind of account this is, at a glance. */
export function UserBadges({
  user,
}: {
  user: Pick<LammaUser, 'isAdmin' | 'isGuest' | 'isBanned' | 'kind' | 'signupSource'> &
    Partial<Pick<LammaUser, 'isSuperAdmin' | 'warningCount'>>;
}) {
  const staff = user.kind === 'staff' || user.signupSource === 'architecto_staff';
  return (
    <span className="inline-flex flex-wrap gap-1">
      {user.kind === 'house' && (
        <StatusChip tone="green" className="normal-case">
          Lamma account
        </StatusChip>
      )}
      {staff && (
        <StatusChip tone="blue" className="normal-case">
          Architecto staff
        </StatusChip>
      )}
      {user.isAdmin && !staff && (
        <StatusChip tone="purple" className="normal-case">
          Admin
        </StatusChip>
      )}
      {user.isSuperAdmin && (
        <StatusChip tone="purple" className="normal-case">
          Super admin
        </StatusChip>
      )}
      {user.isGuest && <StatusChip className="normal-case">Guest</StatusChip>}
      {user.isBanned && (
        <StatusChip tone="red" className="normal-case">
          Blocked
        </StatusChip>
      )}
      {!!user.warningCount && (
        <StatusChip tone="amber" className="normal-case">
          {user.warningCount === 1 ? '1 warning' : `${user.warningCount} warnings`}
        </StatusChip>
      )}
      {!user.isAdmin &&
        !user.isSuperAdmin &&
        !user.isGuest &&
        !user.isBanned &&
        !staff &&
        user.kind !== 'house' && (
        <span className="text-xs text-muted-foreground">Player</span>
      )}
    </span>
  );
}
