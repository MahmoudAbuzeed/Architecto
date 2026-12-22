import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterPills, PageHeader, StatusChip, type ChipTone } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import type { AiPack } from '@/types/lamma';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { useAction } from '@/components/admin/lamma/useAction';
import { ListFooter, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate, formatLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

type Status = '' | AiPack['status'];

const TONE: Record<AiPack['status'], ChipTone> = {
  PENDING: 'amber',
  READY: 'green',
  FAILED: 'red',
  EXPIRED: 'neutral',
};

/** Packs the AI (or the rules fallback) put together for one player. */
export default function LammaAiPacksPage() {
  const [status, setStatus] = useState<Status>('');
  const list = usePagedList<AiPack>(
    (page, signal) => lammaService.aiPacks({ status, page }, signal),
    [status],
    { cacheKey: lammaKey('ai-packs', status) },
  );
  const { ask, dialog } = useAction();

  const retract = (p: AiPack) =>
    ask({
      title: 'Retract this pack?',
      description: 'It expires now and the quiz it generated is removed for everyone.',
      confirmLabel: 'Retract',
      destructive: true,
      run: async () => {
        await lammaService.retractPack(p.id);
        list.update(p.id, { status: 'EXPIRED' });
        toast.success('Retracted');
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="AI packs"
        description="Themed packs made for single players. Turn the ai_packs flag on to let players ask for them."
        actions={
          <FilterPills<Status>
            value={status}
            onChange={setStatus}
            options={[
              { value: '', label: 'All' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'READY', label: 'Ready' },
              { value: 'FAILED', label: 'Failed' },
              { value: 'EXPIRED', label: 'Expired' },
            ]}
          />
        }
      />
      <div className="space-y-3">
        {list.items.map((p) => (
          <Card key={p.id} className="p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip tone={TONE[p.status]} className="normal-case">
                {p.status.toLowerCase()}
              </StatusChip>
              <span className="font-semibold" dir="auto">
                {p.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {p.generator === 'AI' ? 'AI' : 'rules'} · {p.lang} ·{' '}
                {p.theme.subcategory?.nameEn ?? p.theme.category?.nameEn ?? 'any theme'} · for{' '}
                <UserLink user={p.user} /> · {fmtDate(p.createdAt)}
              </span>
              {p.status !== 'EXPIRED' && (
                <Button size="sm" variant="outline" className="ms-auto" onClick={() => retract(p)}>
                  Retract…
                </Button>
              )}
            </div>
            <ol className="list-decimal ps-6 text-sm space-y-0.5">
              {p.items.map((it) => (
                <li key={it.order}>
                  <Link to={`/admin/lamma/quizzes/${encodeURIComponent(it.quiz.id)}`} className="hover:underline" dir="auto">
                    {it.quiz.title}
                  </Link>{' '}
                  <span className="text-xs text-muted-foreground">
                    {formatLabel(it.quiz.format)} · {it.source.toLowerCase()}
                    {it.played ? ' · played' : ''}
                    {it.reaction ? ` · ${it.reaction}` : ''}
                  </span>
                </li>
              ))}
            </ol>
            {(p.degradedReason || p.failReason) && (
              <p className="text-xs text-muted-foreground">
                {p.failReason ? `Failed: ${p.failReason}` : `Fell back to rules: ${p.degradedReason}`}
              </p>
            )}
            {p.usage && (
              <p className="text-xs text-muted-foreground">
                {p.usage.calls} AI calls · {p.usage.inputTokens.toLocaleString()} in ·{' '}
                {p.usage.outputTokens.toLocaleString()} out
              </p>
            )}
          </Card>
        ))}
        <ListFooter list={list} empty="No packs." placement="stack" />
      </div>
      {dialog}
    </div>
  );
}
