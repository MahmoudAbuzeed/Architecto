import { useState } from 'react';
import { Send, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FilterPills, PageHeader } from '@/components/admin/primitives';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import type { BroadcastLang, BroadcastRecord, BroadcastResult } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { usePagedList } from '@/components/admin/lamma/usePagedList';
import { ListFooter } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const TITLE_MAX = 65;
const BODY_MAX = 240;
const HISTORY_PAGE = 10;

/**
 * A notification on every player's phone. It goes out for real, so the
 * admin counts the recipients first and types SEND to confirm.
 */
export default function LammaPushPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [lang, setLang] = useState<BroadcastLang>('ar');
  const [count, setCount] = useState<BroadcastResult | null>(null);
  const [counting, setCounting] = useState(false);
  const history = usePagedList<BroadcastRecord>(
    (page, signal) => lammaOpsService.broadcasts({ page, pageSize: HISTORY_PAGE }, signal),
    [],
    { cacheKey: lammaKey('broadcasts') },
  );
  const { ask, dialog } = useAction();

  const valid = title.trim().length >= 2 && body.trim().length >= 2;

  const dryRun = async () => {
    setCounting(true);
    try {
      setCount(await lammaOpsService.broadcast({ title: title.trim(), body: body.trim(), lang, dryRun: true }));
    } finally {
      setCounting(false);
    }
  };

  const send = () =>
    ask({
      title: 'Send this to every player?',
      description: (
        <>
          It goes to {count ? count.recipients.toLocaleString() : 'every'} phone{count?.recipients === 1 ? '' : 's'}{' '}
          {lang === 'all' ? 'in every language' : lang === 'ar' ? 'set to Arabic' : 'set to English'} and cannot be called
          back. One broadcast every 10 minutes at most.
        </>
      ),
      typeToConfirm: 'SEND',
      confirmLabel: 'Send now',
      destructive: true,
      run: async () => {
        const res = await lammaOpsService.broadcast({ title: title.trim(), body: body.trim(), lang });
        toast.success(`Sending to ${res.recipients.toLocaleString()} players`);
        setTitle('');
        setBody('');
        setCount(null);
        if (history.page === 0) history.reload();
        else history.setPage(0);
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Push to all players"
        description="A notification on the phone of every player who allowed them. Use it rarely: new packs, an event, a fix they need."
      />
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
        <Card className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="push-title">Title</Label>
            <Input
              id="push-title"
              dir="auto"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => {
                setTitle(e.target.value);
                setCount(null);
              }}
            />
            <div className="text-xs text-muted-foreground text-end">
              {title.length}/{TITLE_MAX}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="push-body">Message</Label>
            <Textarea
              id="push-body"
              dir="auto"
              rows={3}
              value={body}
              maxLength={BODY_MAX}
              onChange={(e) => {
                setBody(e.target.value);
                setCount(null);
              }}
            />
            <div className="text-xs text-muted-foreground text-end">
              {body.length}/{BODY_MAX}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Phones set to</Label>
            <FilterPills<BroadcastLang>
              value={lang}
              onChange={(v) => {
                setLang(v);
                setCount(null);
              }}
              options={[
                { value: 'ar', label: 'Arabic' },
                { value: 'en', label: 'English' },
                { value: 'all', label: 'Every language' },
              ]}
            />
          </div>
          {count && (
            <p className="text-sm">
              {count.recipients.toLocaleString()} players would get it.
              {!count.ready && (
                <span className="text-destructive">
                  {' '}
                  Push is off or not set up on the server (the push flag and Firebase), so it cannot be sent now.
                </span>
              )}
            </p>
          )}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" disabled={!valid || counting} onClick={dryRun}>
              <Users className="h-4 w-4" /> Count recipients
            </Button>
            <Button variant="destructive" disabled={!valid || !count?.ready} onClick={send}>
              <Send className="h-4 w-4" /> Send…
            </Button>
          </div>
        </Card>
        <Card className="p-5 space-y-3">
          <h3 className="text-base font-semibold">Preview</h3>
          <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-0.5">
            <div className="text-xs text-muted-foreground">Lamma · now</div>
            <div className="font-semibold text-sm" dir="auto">
              {title || 'Title'}
            </div>
            <div className="text-sm" dir="auto">
              {body || 'Message'}
            </div>
          </div>
          <h3 className="text-base font-semibold pt-2">Sent before</h3>
          <ul className="space-y-2 text-sm">
            {history.items.map((h) => (
              <li key={h.id} className="border-b border-border pb-2">
                <div className="font-medium" dir="auto">
                  {h.metadata?.title}
                </div>
                <div className="text-muted-foreground" dir="auto">
                  {h.metadata?.body}
                </div>
                <div className="text-xs text-muted-foreground">
                  {fmtDate(h.createdAt)} · {h.user?.name ?? '—'} · {h.metadata?.lang} ·{' '}
                  {h.metadata?.recipients?.toLocaleString()} phones
                </div>
              </li>
            ))}
          </ul>
          <ListFooter list={history} empty="Nothing yet." placement="stack" />
        </Card>
      </div>
      {dialog}
    </div>
  );
}
