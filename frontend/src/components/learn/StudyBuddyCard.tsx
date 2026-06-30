import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Loader2, UserPlus, Copy, Check, Bell, Flame, Users } from 'lucide-react';
import { learnService, type StudyBuddy } from '@/services/learn.service';

export function StudyBuddyCard() {
  const [buddies, setBuddies] = useState<StudyBuddy[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchBuddies = () =>
    learnService
      .getBuddies()
      .then(setBuddies)
      .catch(() => setBuddies([]))
      .finally(() => setLoading(false));

  useEffect(() => {
    void fetchBuddies();
  }, []);

  const invite = async () => {
    setBusy(true);
    try {
      const { link } = await learnService.inviteBuddy();
      setInviteLink(link);
    } finally {
      setBusy(false);
    }
  };

  const accept = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    // Accept either a raw code or a pasted invite link.
    const inviteCode = trimmed.split('/').pop() || trimmed;
    setBusy(true);
    try {
      await learnService.acceptBuddy(inviteCode);
      setCode('');
      setLoading(true);
      await fetchBuddies();
    } finally {
      setBusy(false);
    }
  };

  const nudge = async (id: string) => {
    await learnService.nudgeBuddy(id).catch(() => undefined);
    setLoading(true);
    await fetchBuddies();
  };

  const remove = async (id: string) => {
    await learnService.removeBuddy(id).catch(() => undefined);
    setLoading(true);
    await fetchBuddies();
  };

  const copyLink = () => {
    if (!inviteLink) return;
    void navigator.clipboard?.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  const accepted = buddies.filter((b) => b.status === 'ACCEPTED');
  const pending = buddies.filter((b) => b.status === 'PENDING');

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" /> Study Buddies
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Link up with a friend. Your shared streak grows on any day you{' '}
            <em>both</em> learn — and you tackle a weekly quest together.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={invite} disabled={busy} className="gap-1.5">
              <UserPlus className="h-3.5 w-3.5" /> Invite a buddy
            </Button>
            <div className="flex items-center gap-1.5">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste an invite link"
                className="h-8 w-44 text-xs"
              />
              <Button size="sm" variant="secondary" onClick={accept} disabled={busy || !code.trim()}>
                Join
              </Button>
            </div>
          </div>
          {inviteLink && (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2">
              <code className="flex-1 truncate text-[11px] text-muted-foreground">{inviteLink}</code>
              <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={copyLink}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {accepted.map((b) => (
        <Card key={b.id}>
          <CardContent className="py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">{b.buddyName || 'Study buddy'}</span>
              <div className="flex items-center gap-2">
                {b.sharedStreak && b.sharedStreak.current > 0 && (
                  <span className="flex items-center gap-0.5 text-xs font-bold text-orange-500">
                    <Flame className="h-3.5 w-3.5" /> {b.sharedStreak.current}d shared
                  </span>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 gap-1 text-xs"
                  disabled={!b.canNudge}
                  onClick={() => nudge(b.id)}
                  title={b.canNudge ? 'Send an encouraging nudge' : 'Already nudged today'}
                >
                  <Bell className="h-3.5 w-3.5" /> Nudge
                </Button>
              </div>
            </div>
            {b.coopQuest && (
              <div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                  <span>
                    {b.coopQuest.completed ? '✅ Weekly quest complete!' : 'Weekly quest: learn together'}
                  </span>
                  <span>
                    {Math.min(b.coopQuest.progress, b.coopQuest.goalTarget)}/{b.coopQuest.goalTarget}
                  </span>
                </div>
                <Progress
                  value={Math.min(100, (b.coopQuest.progress / b.coopQuest.goalTarget) * 100)}
                  className="h-1.5"
                />
              </div>
            )}
            <button
              onClick={() => remove(b.id)}
              className="text-[11px] text-muted-foreground hover:text-destructive"
            >
              Remove
            </button>
          </CardContent>
        </Card>
      ))}

      {pending.map((b) => (
        <Card key={b.id}>
          <CardContent className="py-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Invite sent — waiting for your buddy to join.
            </span>
            <button
              onClick={() => remove(b.id)}
              className="text-[11px] text-muted-foreground hover:text-destructive"
            >
              Cancel
            </button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
