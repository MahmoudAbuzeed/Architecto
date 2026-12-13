import { useMemo, useState } from 'react';
import { ToggleLeft, ToggleRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import type { AdminBadge } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { Spinner } from '@/components/admin/lamma/ui';
import { lammaKey } from '@/services/lamma/client';

export default function LammaBadgesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Badges and missions"
        description="Badges players earn, and the daily missions the server makes each day."
      />
      <Tabs defaultValue="badges">
        <TabsList>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="missions">Missions</TabsTrigger>
        </TabsList>
        <TabsContent value="badges" className="pt-4">
          <Badges />
        </TabsContent>
        <TabsContent value="missions" className="pt-4">
          <Missions />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Badges() {
  const badges = useAsyncData((s) => lammaOpsService.badges(s), [], { cacheKey: lammaKey('badges') });
  const [rows, setRows] = useState<AdminBadge[] | null>(null);
  const { ask, dialog } = useAction();
  const list = useMemo(() => rows ?? badges.data ?? [], [rows, badges.data]);
  const grouped = useMemo(() => {
    const m = new Map<string, AdminBadge[]>();
    for (const b of list) m.set(b.category, [...(m.get(b.category) ?? []), b]);
    return [...m.entries()];
  }, [list]);

  const toggle = (b: AdminBadge) =>
    ask({
      title: `${b.isActive ? 'Turn off' : 'Turn on'} “${b.nameEn}”?`,
      description: b.isActive
        ? 'Players stop earning it; those who have it keep it.'
        : 'Players start earning it again.',
      confirmLabel: b.isActive ? 'Turn off' : 'Turn on',
      run: async () => {
        await lammaOpsService.setBadge(b.slug, !b.isActive);
        setRows(list.map((x) => (x.slug === b.slug ? { ...x, isActive: !b.isActive } : x)));
        toast.success('Saved');
      },
    });

  if (!badges.data && badges.isLoading) return <Spinner />;
  return (
    <div className="space-y-4">
      {grouped.map(([category, items]) => (
        <Card key={category} className="p-5 space-y-2">
          <h3 className="text-sm font-semibold capitalize">{category.toLowerCase()}</h3>
          <ul className="divide-y divide-border">
            {items.map((b) => (
              <li key={b.slug} className="flex items-center gap-3 py-2 text-sm">
                <span className="text-xl w-8 text-center">{b.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">
                    {b.nameEn} <span className="text-muted-foreground" dir="rtl">· {b.nameAr}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {b.descriptionEn} · {b.maxLevel} level{b.maxLevel > 1 ? 's' : ''} · {b.xpReward} XP
                  </div>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums w-24 text-end">
                  {b.earnedBy.toLocaleString()} earned
                </span>
                <button type="button" onClick={() => toggle(b)} aria-label={`Toggle ${b.slug}`}>
                  {b.isActive ? (
                    <ToggleRight className="h-7 w-7 text-emerald-500" />
                  ) : (
                    <ToggleLeft className="h-7 w-7 text-muted-foreground" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      ))}
      {dialog}
    </div>
  );
}

function Missions() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const missions = useAsyncData((s) => lammaOpsService.missions({ date }, s), [date], {
    cacheKey: lammaKey('missions', date),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <label className="text-sm text-muted-foreground" htmlFor="mission-day">
          Day (UTC)
        </label>
        <Input id="mission-day" type="date" className="w-44" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      {missions.isLoading && !missions.data && <Spinner />}
      {missions.data && missions.data.items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No missions for this day yet. The server makes them when the first player opens the day.
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {missions.data?.items.map((m) => (
          <Card key={m.id} className="p-4 space-y-1 text-sm">
            <div className="font-medium">{m.titleEn}</div>
            <div className="text-muted-foreground" dir="rtl">
              {m.titleAr}
            </div>
            <div className="text-xs text-muted-foreground">
              {m.lang} · {m.rewardXp} XP · {m.rewardCoins} coins
            </div>
            <div className="text-xs">
              {m.completed.toLocaleString()} finished of {m.started.toLocaleString()} started
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
