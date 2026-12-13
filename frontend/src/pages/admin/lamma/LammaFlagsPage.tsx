import { useMemo, useState } from 'react';
import { Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaService } from '@/services/lamma/lamma.service';
import type { LammaFlag } from '@/types/lamma';
import { useAction } from '@/components/admin/lamma/useAction';
import { Spinner } from '@/components/admin/lamma/ui';
import { lammaKey } from '@/services/lamma/client';

/** Flags that charge money or call a paid provider stay off unless set on (fail-closed). */
const FAIL_CLOSED = new Set([
  'subscription',
  'payment_revenuecat',
  'payment_paymob',
  'coins_store',
  'gifting',
  'ai_packs',
]);

export default function LammaFlagsPage() {
  const flags = useAsyncData((s) => lammaService.flags(s), [], { cacheKey: lammaKey('flags') });
  const [rows, setRows] = useState<LammaFlag[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const { ask, dialog } = useAction();
  const list = useMemo(() => rows ?? flags.data ?? [], [rows, flags.data]);

  const grouped = useMemo(() => {
    const out = new Map<string, LammaFlag[]>();
    for (const f of [...list].sort((a, b) => a.key.localeCompare(b.key))) {
      const cat = f.category || 'general';
      out.set(cat, [...(out.get(cat) ?? []), f]);
    }
    return [...out.entries()];
  }, [list]);

  const toggle = (f: LammaFlag) =>
    ask({
      title: `${f.enabled ? 'Turn off' : 'Turn on'} ${f.label || f.key}?`,
      description: (
        <>
          Players see the change within about 30 seconds (the server caches flags).
          {FAIL_CLOSED.has(f.key) && !f.enabled && ' This flag charges money or calls a paid service.'}
        </>
      ),
      confirmLabel: f.enabled ? 'Turn off' : 'Turn on',
      destructive: FAIL_CLOSED.has(f.key) && !f.enabled,
      run: async () => {
        setBusy(f.key);
        try {
          const saved = await lammaService.setFlag(f.key, !f.enabled);
          setRows(list.map((x) => (x.key === f.key ? { ...x, enabled: saved?.enabled ?? !f.enabled } : x)));
          toast.success(`${f.key} ${!f.enabled ? 'on' : 'off'}`);
        } finally {
          setBusy(null);
        }
      },
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Feature flags"
        description="Switch parts of the app on or off for every player. A flag that is missing counts as on, except the money ones."
      />
      {flags.isLoading && !flags.data && <Spinner />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {grouped.map(([cat, items]) => (
          <Card key={cat} className="p-5 space-y-2">
            <h3 className="text-sm font-semibold capitalize">{cat}</h3>
            <ul className="divide-y divide-border">
              {items.map((f) => (
                <li key={f.key} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{f.label || f.key}</div>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-mono">{f.key}</span>
                      {f.description && ` · ${f.description}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(f)}
                    disabled={busy === f.key}
                    aria-label={`${f.enabled ? 'Turn off' : 'Turn on'} ${f.key}`}
                    className="shrink-0"
                  >
                    {busy === f.key ? (
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    ) : f.enabled ? (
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
      </div>
      {dialog}
    </div>
  );
}
