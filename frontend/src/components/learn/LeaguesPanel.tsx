import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Trophy, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { learnService, type MyLeagueResponse } from '@/services/learn.service';

const TIER_META: Record<string, { label: string; emoji: string; color: string }> = {
  BRONZE: { label: 'Bronze', emoji: '🥉', color: 'text-amber-700' },
  SILVER: { label: 'Silver', emoji: '🥈', color: 'text-zinc-400' },
  GOLD: { label: 'Gold', emoji: '🥇', color: 'text-yellow-500' },
  PLATINUM: { label: 'Platinum', emoji: '💠', color: 'text-cyan-400' },
  DIAMOND: { label: 'Diamond', emoji: '💎', color: 'text-violet-400' },
};

export function LeaguesPanel() {
  const [data, setData] = useState<MyLeagueResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLeague = () =>
    learnService
      .getMyLeague()
      .then(setData)
      .catch(() => setData({ enabled: true, league: null }))
      .finally(() => setLoading(false));

  useEffect(() => {
    void fetchLeague();
  }, []);

  const reload = () => {
    setLoading(true);
    void fetchLeague();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (data && data.enabled === false) {
    return (
      <Card>
        <CardContent className="py-8 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Leagues are off. Compete in a weekly cohort matched to your level —
            climb from Bronze to Diamond.
          </p>
          <Button
            size="sm"
            onClick={async () => {
              await learnService.setLeaguesEnabled(true);
              reload();
            }}
          >
            Join the league
          </Button>
        </CardContent>
      </Card>
    );
  }

  const league = data?.league;
  if (!league) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Earn XP this week to join a weekly league.
        </CardContent>
      </Card>
    );
  }

  const tier = TIER_META[league.tier] ?? TIER_META.BRONZE;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="text-lg">{tier.emoji}</span>
            <span className={cn('font-bold', tier.color)}>{tier.label} League</span>
          </span>
          {league.myRank && (
            <span className="text-xs text-muted-foreground">
              You&apos;re #{league.myRank} of {league.size}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500 pb-1">
          <ChevronUp className="h-3 w-3" /> Promotion zone
        </div>
        {league.members.map((m, i) => {
          const promoting = m.rank <= league.promoteCutoff;
          const demoting = m.rank > league.demoteCutoff;
          const showDemoteDivider =
            i > 0 && m.rank === league.demoteCutoff + 1 && demoting;
          return (
            <div key={m.userId}>
              {showDemoteDivider && (
                <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-500 py-1">
                  <ChevronDown className="h-3 w-3" /> Demotion zone
                </div>
              )}
              <div
                className={cn(
                  'flex items-center gap-3 py-1.5 px-2 rounded-lg',
                  m.isMe && 'bg-primary/10 ring-1 ring-primary/30',
                  !m.isMe && promoting && 'bg-emerald-500/5',
                  !m.isMe && demoting && 'bg-rose-500/5',
                )}
              >
                <span
                  className={cn(
                    'w-7 text-center font-bold text-sm',
                    m.rank <= 3 ? 'text-yellow-500' : 'text-muted-foreground',
                  )}
                >
                  {m.rank === 1 ? '🥇' : m.rank === 2 ? '🥈' : m.rank === 3 ? '🥉' : `#${m.rank}`}
                </span>
                <span className={cn('flex-1 text-sm truncate', m.isMe && 'font-semibold')}>
                  {m.isMe ? 'You' : m.name}
                </span>
                <span className="text-sm font-bold text-yellow-600">
                  {m.weeklyXp.toLocaleString()} XP
                </span>
              </div>
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground pt-2 flex items-center gap-1">
          <Trophy className="h-3 w-3" /> Top {league.promoteCutoff} promote · bottom{' '}
          {league.size - league.demoteCutoff} demote · resets Monday.
        </p>
      </CardContent>
    </Card>
  );
}
