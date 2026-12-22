import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Gift,
  LogOut,
  MessageSquareWarning,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserX,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PageHeader, StatGrid, StatCell, StatusChip } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import type { LammaUserDetail, QuizRow } from '@/types/lamma';
import type { ModerationCard } from '@/types/lamma-moderation';
import { useAction } from '@/components/admin/lamma/useAction';
import { useModeration } from '@/components/admin/lamma/moderation/useModeration';
import { UserBadges } from '@/components/admin/lamma/UserBadges';
import { ListFooter, QuizStatusChip, Spinner } from '@/components/admin/lamma/ui';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { fmtDate, formatLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const TRUST_LEVELS: Array<[number, string]> = [
  [0, 'New: the lowest publish and AI limits'],
  [1, 'Trusted: higher publish and AI limits'],
  [2, 'Curator level (set when assigned a subcategory)'],
  [3, 'Editor level (set when assigned a category)'],
];

export default function LammaUserDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const user = useAsyncData((s) => lammaService.user(id, s), [id], { cacheKey: lammaKey('user', id) });
  const quizzes = usePagedList<QuizRow>(
    (page, signal) => lammaQuizService.list({ authorId: id, page, pageSize: 10 }, signal),
    [id],
    { cacheKey: lammaKey('user-quizzes', id) },
  );
  const card = useAsyncData((s) => lammaModerationService.card(id, s), [id], {
    cacheKey: lammaKey('moderation-card', id),
  });
  const { ask, dialog } = useAction();
  const moderation = useModeration({
    onChange: () => {
      void user.refetch();
      void card.refetch();
    },
  });
  const [granting, setGranting] = useState(false);

  const u = user.data;
  if (user.isLoading && !u) return <Spinner />;
  if (!u) {
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="text-sm text-muted-foreground">This player was not found.</p>
      </div>
    );
  }

  const protectedAccount = u.kind === 'house' || u.kind === 'staff';
  const reload = () => void user.refetch();
  const target = { id: u.id, name: u.name, warningCount: card.data?.warningCount ?? u.warningCount ?? 0 };

  const toggleSuperAdmin = () =>
    ask({
      title: u.isSuperAdmin ? `Take super admin away from ${u.name}?` : `Make ${u.name} a super admin?`,
      description: u.isSuperAdmin
        ? 'They lose the moderator tools in the app.'
        : 'They get the moderator tools in the app: every room, private ones included, watched without anyone seeing them, and Warn and Block on any player. Every watch is in the audit log.',
      confirmLabel: u.isSuperAdmin ? 'Remove super admin' : 'Make super admin',
      destructive: !u.isSuperAdmin,
      run: async () => {
        await lammaService.updateUser(u.id, { isSuperAdmin: !u.isSuperAdmin });
        reload();
      },
    });

  const setTrust = async (trustLevel: number) => {
    await lammaService.updateUser(u.id, { trustLevel });
    toast.success(`Trust level ${trustLevel}`);
    reload();
  };

  const toggleAdmin = () =>
    ask({
      title: u.isAdmin ? `Take Lamma admin away from ${u.name}?` : `Make ${u.name} a Lamma admin?`,
      description: u.isAdmin
        ? 'They lose the admin screens in the app.'
        : 'They see the admin screens in the app (review queue, curation) and can act on every pack.',
      confirmLabel: u.isAdmin ? 'Remove admin' : 'Make admin',
      destructive: !u.isAdmin,
      run: async () => {
        await lammaService.updateUser(u.id, { isAdmin: !u.isAdmin });
        reload();
      },
    });

  const togglePreview = () =>
    ask({
      title: u.paymentsPreview ? 'Turn off the store preview?' : 'Let this account use the store?',
      description:
        'While payments are off for everyone, a preview account still sees the plans and can buy through the App Store: testers and the store review account.',
      confirmLabel: u.paymentsPreview ? 'Turn off' : 'Turn on',
      run: async () => {
        await lammaService.setPaymentsPreview(u.id, !u.paymentsPreview);
        reload();
      },
    });

  const signOut = () =>
    ask({
      title: `Sign ${u.name} out everywhere?`,
      description: 'Every session on every phone ends; they sign in again to keep playing.',
      confirmLabel: 'Sign out',
      run: async () => {
        await lammaService.revokeSessions(u.id);
        toast.success('Signed out everywhere');
      },
    });

  const remove = () =>
    ask({
      title: `Delete ${u.name}'s account?`,
      description:
        'This is the same deletion the app offers: the account and everything it made (its packs, comments and plays) go for good. It cannot be undone.',
      reason: 'required',
      reasonLabel: 'Why (support ticket, store request…)',
      typeToConfirm: 'DELETE',
      confirmLabel: 'Delete account',
      destructive: true,
      run: async (reason) => {
        await lammaService.deleteUser(u.id, reason ?? '');
        toast.success('Account deleted');
        navigate('/admin/lamma/users');
      },
    });

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        eyebrow="Lamma player"
        title={u.name}
        description={`${u.username ? `@${u.username} · ` : ''}${u.email ?? 'no email'}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <UserBadges user={u} />
        {u.isBanned && (
          <span className="text-xs text-muted-foreground">
            Blocked {fmtDate(u.bannedAt)}
            {u.bannedBy && <> by <bdi>{u.bannedBy.name}</bdi></>}
            {u.banReason && (
              <>
                : <bdi>{u.banReason}</bdi>
              </>
            )}
          </span>
        )}
      </div>

      {!protectedAccount && (
        <Card className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            {u.isBanned ? (
              <Button size="sm" variant="outline" onClick={() => moderation.unblock(target)}>
                <UserCheck className="h-3.5 w-3.5" /> Unblock
              </Button>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={() => moderation.warn(target)}>
                  <MessageSquareWarning className="h-3.5 w-3.5" /> Warn…
                </Button>
                <Button size="sm" variant="destructive" onClick={() => moderation.block(target)}>
                  <UserX className="h-3.5 w-3.5" /> Block…
                </Button>
              </>
            )}
            <Button size="sm" variant="outline" onClick={() => setGranting(true)} disabled={u.isGuest}>
              <Gift className="h-3.5 w-3.5" /> Grant Pro days…
            </Button>
            <Button size="sm" variant="outline" onClick={togglePreview} disabled={u.isGuest}>
              Store preview: {u.paymentsPreview ? 'on' : 'off'}
            </Button>
            <Button size="sm" variant="outline" onClick={toggleAdmin}>
              {u.isAdmin ? <ShieldOff className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              {u.isAdmin ? 'Remove Lamma admin' : 'Make Lamma admin'}
            </Button>
            <Button size="sm" variant="outline" onClick={toggleSuperAdmin} disabled={u.isGuest}>
              {u.isSuperAdmin ? <ShieldOff className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              {u.isSuperAdmin ? 'Remove super admin' : 'Make super admin'}
            </Button>
            <Button size="sm" variant="outline" onClick={signOut}>
              <LogOut className="h-3.5 w-3.5" /> Sign out everywhere
            </Button>
            <label className="ms-auto flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Trust level</span>
              <select
                className="h-8 rounded-md border border-input bg-background px-2 text-sm"
                value={u.trustLevel}
                onChange={(e) => void setTrust(Number(e.target.value))}
              >
                {TRUST_LEVELS.map(([n, label]) => (
                  <option key={n} value={n} title={label}>
                    {n} — {label.split(':')[0]}
                  </option>
                ))}
              </select>
            </label>
            {!u.isAdmin && (
              <Button size="sm" variant="ghost" className="text-destructive" onClick={remove}>
                <Trash2 className="h-3.5 w-3.5" /> Delete account…
              </Button>
            )}
          </div>
        </Card>
      )}
      {protectedAccount && (
        <p className="text-sm text-muted-foreground">
          {u.kind === 'house'
            ? 'This is Lamma’s own account: the author of the catalogue and of the packs admins make.'
            : 'This account stands for an Architecto admin on Lamma. Ban it here to stop that admin from acting on Lamma.'}
        </p>
      )}

      <StatGrid cols={6}>
        <StatCell label="Quizzes" value={u._count.quizzes} />
        <StatCell label="Plays" value={u._count.plays} />
        <StatCell label="Comments" value={u._count.comments} />
        <StatCell label="Reports filed" value={u._count.reports} />
        <StatCell label="Rooms hosted" value={u._count.hostedRooms} />
        <StatCell label="XP" value={u.xp} />
      </StatGrid>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-2 text-sm">
          <h3 className="text-base font-semibold">Account</h3>
          <Row label="Joined">{fmtDate(u.createdAt)}</Row>
          <Row label="Last sign-in">{fmtDate(u.lastLoginAt)}</Row>
          <Row label="Last seen">{fmtDate(u.lastSeenAt)}</Row>
          <Row label="Language">{u.locale}</Row>
          <Row label="Country">{u.country ?? '—'}</Row>
          <Row label="Coins">{u.coins}</Row>
          {u.signupSource && <Row label="Signed up from">{u.signupSource}</Row>}
          {u._count.deviceTokens !== undefined && <Row label="Phones with push">{u._count.deviceTokens}</Row>}
        </Card>
        <Card className="p-5 space-y-2 text-sm">
          <h3 className="text-base font-semibold">Plan</h3>
          {u.subscription ? (
            <>
              <Row label="Plan">{u.subscription.planSlug}</Row>
              <Row label="Status">{u.subscription.status}</Row>
              <Row label="Store">{u.subscription.provider}</Row>
              <Row label="Period ends">{fmtDate(u.subscription.currentPeriodEnd)}</Row>
              {u.subscription.passUntil && <Row label="Pass / granted days until">{fmtDate(u.subscription.passUntil)}</Row>}
            </>
          ) : (
            <p className="text-muted-foreground">Free plan.</p>
          )}
        </Card>
      </div>

      <WarningsCard card={card.data} loading={card.isLoading && !card.data} />

      <Card className="p-5 space-y-3">
        <h3 className="text-base font-semibold">Their quizzes</h3>
        <ul className="divide-y divide-border">
          {quizzes.items.map((q) => (
            <li key={q.id} className="py-2 flex items-center gap-3 text-sm">
              <Link to={`/admin/lamma/quizzes/${encodeURIComponent(q.id)}`} className="flex-1 min-w-0 truncate hover:underline" dir="auto">
                {q.title}
              </Link>
              <span className="text-xs text-muted-foreground">{formatLabel(q.format)}</span>
              <QuizStatusChip status={q.status} />
            </li>
          ))}
        </ul>
        <ListFooter list={quizzes} empty="None." placement="stack" />
      </Card>

      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Recent activity in the audit log</h3>
          <Link to={`/admin/lamma/audit?userId=${encodeURIComponent(u.id)}`} className="text-xs text-muted-foreground hover:underline">
            Full log
          </Link>
        </div>
        {u.auditLogs.length === 0 && <p className="text-sm text-muted-foreground">Nothing recorded.</p>}
        <ul className="space-y-1 text-sm">
          {u.auditLogs.map((a, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-xs text-muted-foreground w-40 shrink-0">{fmtDate(a.createdAt)}</span>
              <span className="font-mono text-xs">{a.action}</span>
              {a.resource && <StatusChip className="normal-case">{a.resource}</StatusChip>}
            </li>
          ))}
        </ul>
      </Card>

      <GrantDaysDialog
        user={u}
        open={granting}
        onClose={() => setGranting(false)}
        onDone={() => {
          setGranting(false);
          reload();
        }}
      />
      {dialog}
      {moderation.dialogs}
    </div>
  );
}

function WarningsCard({ card, loading }: { card: ModerationCard | null | undefined; loading: boolean }) {
  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Warnings</h3>
        <Link to="/admin/lamma/moderation" className="text-xs text-muted-foreground hover:underline">
          Moderation
        </Link>
      </div>
      {loading && <Spinner />}
      {card && card.warnings.length === 0 && <p className="text-sm text-muted-foreground">Never warned.</p>}
      <ul className="divide-y divide-border">
        {card?.warnings.map((w) => (
          <li key={w.id} className="py-2 text-sm space-y-0.5">
            <div dir="auto">{w.reason}</div>
            <div className="text-xs text-muted-foreground">
              {fmtDate(w.createdAt)}
              {w.issuedBy && <> · by <bdi>{w.issuedBy.name}</bdi></>}
              {w.roomId && <> · in a room</>}
              {' · '}
              {w.acknowledgedAt ? `read ${fmtDate(w.acknowledgedAt)}` : 'not read yet'}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end">{children}</span>
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/admin/lamma/users" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-3 w-3" /> Players
    </Link>
  );
}

function GrantDaysDialog({
  user,
  open,
  onClose,
  onDone,
}: {
  user: LammaUserDetail;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [days, setDays] = useState('7');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const n = Number(days);
  const valid = Number.isInteger(n) && n >= 1 && n <= 365 && reason.trim().length > 0;

  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    try {
      await lammaService.grantDays(user.id, n, reason.trim());
      toast.success(`${n} Pro days granted`);
      setReason('');
      onDone();
    } catch {
      // the client already showed the error
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Grant Pro days to {user.name}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Days stack on top of what they have and cannot be taken back.
        </p>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="grant-days">Days (1–365)</Label>
            <Input id="grant-days" type="number" min={1} max={365} value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="grant-reason">Reason</Label>
            <Textarea id="grant-reason" dir="auto" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid || busy}>
            Grant
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
