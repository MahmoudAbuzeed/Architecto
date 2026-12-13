import { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FilterPills, PageHeader, StatusChip } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { toast } from '@/lib/toast';
import { lammaOpsService } from '@/services/lamma/ops.service';
import type { AdminSubscription } from '@/types/lamma-ops';
import { useAction } from '@/components/admin/lamma/useAction';
import { useCursorList } from '@/components/admin/lamma/useCursorList';
import { ListFooter, Spinner, UserLink } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

/**
 * Plans are the server's and the store only takes the payment: this is where
 * an admin sees what each plan opens and what the stores reported.
 */
export default function LammaBillingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Plans and billing"
        description="What each plan opens, who pays, and every event the stores sent. Payments stay off until their flags are on."
      />
      <Tabs defaultValue="capabilities">
        <TabsList>
          <TabsTrigger value="capabilities">What plans open</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="events">Store events</TabsTrigger>
          <TabsTrigger value="monetization">Monetization report</TabsTrigger>
        </TabsList>
        <TabsContent value="capabilities" className="pt-4">
          <Capabilities />
        </TabsContent>
        <TabsContent value="subscriptions" className="pt-4">
          <Subscriptions />
        </TabsContent>
        <TabsContent value="events" className="pt-4">
          <Events />
        </TabsContent>
        <TabsContent value="monetization" className="pt-4">
          <Monetization />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Capabilities() {
  const matrix = useAsyncData((s) => lammaOpsService.capabilities(s), [], { cacheKey: lammaKey('capabilities') });
  const { ask, dialog } = useAction();
  const m = matrix.data;
  if (!m) return <Spinner />;

  const toggle = (planSlug: string, key: string, label: string) => {
    const on = m.matrix[planSlug]?.[key];
    return ask({
      title: `${on ? 'Take' : 'Give'} “${label}” ${on ? 'from' : 'to'} ${planSlug}?`,
      description: 'Players on that plan see the change within about 30 seconds.',
      confirmLabel: on ? 'Take away' : 'Give',
      run: async () => {
        await lammaOpsService.setCapability(planSlug, key, !on);
        toast.success('Saved');
        void matrix.refetch();
      },
    });
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="text-start font-medium px-4 py-2">Capability</th>
              {m.plans.map((p) => (
                <th key={p.slug} className="text-center font-medium px-4 py-2">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.capabilities.map((c) => (
              <tr key={c.key} className="border-t border-border">
                <td className="px-4 py-2">
                  <div className="font-medium">{c.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {c.description}
                    {c.featureFlagKey && ` · needs the ${c.featureFlagKey} flag`}
                  </div>
                </td>
                {m.plans.map((p) => {
                  const on = m.matrix[p.slug]?.[c.key];
                  return (
                    <td key={p.slug} className="px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => toggle(p.slug, c.key, c.label)}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${
                          on ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600' : 'border-border text-muted-foreground'
                        }`}
                        aria-label={`${c.key} on ${p.slug}`}
                      >
                        {on ? <Check className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialog}
    </Card>
  );
}

function Subscriptions() {
  const [status, setStatus] = useState('');
  const list = useCursorList<AdminSubscription>(
    (cursor, signal) => lammaOpsService.subscriptions({ status, cursor }, signal),
    [status],
    { cacheKey: lammaKey('subscriptions', status) },
  );
  return (
    <div className="space-y-3">
      <FilterPills
        value={status}
        onChange={setStatus}
        options={[
          { value: '', label: 'All' },
          { value: 'ACTIVE', label: 'Active' },
          { value: 'PAST_DUE', label: 'Past due' },
          { value: 'CANCELLED', label: 'Cancelled' },
          { value: 'EXPIRED', label: 'Expired' },
        ]}
      />
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="text-start font-medium px-4 py-2">Player</th>
                <th className="text-start font-medium px-4 py-2">Plan</th>
                <th className="text-start font-medium px-4 py-2">Store</th>
                <th className="text-start font-medium px-4 py-2">Ends</th>
                <th className="text-start font-medium px-4 py-2">Changed</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-4 py-2">
                    <UserLink user={s.user} />
                    <div className="text-xs text-muted-foreground">{s.user.email}</div>
                  </td>
                  <td className="px-4 py-2">
                    <StatusChip tone={s.status === 'ACTIVE' ? 'green' : s.status === 'PAST_DUE' ? 'amber' : 'neutral'} className="normal-case">
                      {s.planSlug} · {s.status.toLowerCase()}
                    </StatusChip>
                    <div className="text-xs text-muted-foreground">{s.billingCycle.toLowerCase()}</div>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{s.provider.toLowerCase()}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {fmtDate(s.passUntil ?? s.currentPeriodEnd)}
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{fmtDate(s.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListFooter list={list} empty="No subscriptions." />
      </Card>
    </div>
  );
}

function Events() {
  const events = useAsyncData((s) => lammaOpsService.paymentEvents({ limit: 100 }, s), [], {
    cacheKey: lammaKey('payment-events'),
  });
  if (!events.data) return <Spinner />;
  if (events.data.length === 0) return <p className="text-sm text-muted-foreground">No store events yet.</p>;
  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="text-start font-medium px-4 py-2">When</th>
              <th className="text-start font-medium px-4 py-2">Store</th>
              <th className="text-start font-medium px-4 py-2">Event</th>
              <th className="text-start font-medium px-4 py-2">Outcome</th>
              <th className="text-start font-medium px-4 py-2">Details</th>
            </tr>
          </thead>
          <tbody>
            {events.data.map((e) => (
              <tr key={e.id} className="border-t border-border align-top">
                <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">{fmtDate(e.createdAt)}</td>
                <td className="px-4 py-2">
                  {e.provider.toLowerCase()}
                  {e.environment && <div className="text-xs text-muted-foreground">{e.environment}</div>}
                </td>
                <td className="px-4 py-2">
                  <div className="font-mono text-xs">{e.type}</div>
                  <div className="text-xs text-muted-foreground">
                    {e.productId}
                    {e.price != null && ` · ${e.price} ${e.currency ?? ''}`}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <StatusChip
                    tone={e.outcome === 'applied' ? 'green' : e.outcome.startsWith('failed') ? 'red' : 'neutral'}
                    className="normal-case"
                  >
                    {e.outcome}
                  </StatusChip>
                </td>
                <td className="px-4 py-2">
                  <details className="text-xs">
                    <summary className="cursor-pointer text-muted-foreground">payload</summary>
                    <pre className="mt-1 max-w-md max-h-40 overflow-auto rounded bg-muted p-2">
                      {JSON.stringify(e.payload, null, 2)}
                    </pre>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function Monetization() {
  const [days, setDays] = useState('28');
  const report = useAsyncData((s) => lammaOpsService.monetization(Number(days), s), [days], {
    cacheKey: lammaKey('monetization', days),
  });
  return (
    <div className="space-y-3">
      <FilterPills
        value={days}
        onChange={setDays}
        options={[
          { value: '7', label: '7 days' },
          { value: '28', label: '28 days' },
          { value: '90', label: '90 days' },
        ]}
      />
      {!report.data && <Spinner />}
      {report.data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(report.data)
            .filter(([k]) => k !== 'days')
            .map(([section, value]) => (
              <Card key={section} className="p-4 space-y-2">
                <h3 className="text-sm font-semibold capitalize">{section}</h3>
                <pre className="text-xs whitespace-pre-wrap text-muted-foreground">
                  {JSON.stringify(value, null, 2)}
                </pre>
              </Card>
            ))}
        </div>
      )}
    </div>
  );
}
