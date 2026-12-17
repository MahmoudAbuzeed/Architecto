import { useCallback, useState } from 'react';
import { toast } from '@/lib/toast';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import { useAction } from '@/components/admin/lamma/useAction';
import { BLOCK_EFFECTS, BLOCK_MAX, type ModerationTarget } from './moderation-text';
import { WarnDialog } from './WarnDialog';

export type { ModerationTarget } from './moderation-text';


/**
 * Warn, Block and Unblock for the Lamma moderation pages, with their dialogs.
 * Nothing escalates by itself: a warning to someone warned before offers Block,
 * and the admin decides.
 */
export function useModeration(opts: { roomId?: string; onChange?: () => void } = {}) {
  const { roomId, onChange } = opts;
  const { ask, dialog: confirmDialog } = useAction();
  const [warning, setWarning] = useState<ModerationTarget | null>(null);

  const block = useCallback(
    (target: ModerationTarget, defaultReason?: string) =>
      ask({
        title: `Block ${target.name}?`,
        description: BLOCK_EFFECTS,
        reason: 'required',
        reasonLabel: 'Why (shown to the player)',
        defaultReason: defaultReason?.slice(0, BLOCK_MAX),
        maxLength: BLOCK_MAX,
        confirmLabel: 'Block',
        destructive: true,
        run: async (reason) => {
          await lammaModerationService.ban(target.id, reason ?? '', roomId);
          toast.success(`${target.name} is blocked`);
          onChange?.();
        },
      }),
    [ask, onChange, roomId],
  );

  const unblock = useCallback(
    (target: ModerationTarget) =>
      ask({
        title: `Unblock ${target.name}?`,
        description:
          'They can sign in again (every old session stays signed out), and their email, phone, Google and Apple account can make accounts again. Their warnings stay on record.',
        confirmLabel: 'Unblock',
        run: async () => {
          await lammaModerationService.unban(target.id);
          toast.success(`${target.name} is unblocked`);
          onChange?.();
        },
      }),
    [ask, onChange],
  );

  const warn = useCallback((target: ModerationTarget) => setWarning(target), []);

  const dialogs = (
    <>
      <WarnDialog
        target={warning}
        roomId={roomId}
        onClose={() => setWarning(null)}
        onWarned={() => {
          setWarning(null);
          onChange?.();
        }}
        onBlockInstead={(target, reason) => {
          setWarning(null);
          void block(target, reason);
        }}
      />
      {confirmDialog}
    </>
  );

  return { warn, block, unblock, dialogs };
}
