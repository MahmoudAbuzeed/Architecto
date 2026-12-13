import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { lammaService } from '@/services/lamma/lamma.service';
import type { AuditRow } from '@/types/lamma';
import { useCursorList } from '@/components/admin/lamma/useCursorList';
import { ListFooter } from '@/components/admin/lamma/ui';
import { fmtDate } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

/** Groups the action list by its prefix (`admin.`, `curation.`…) for the filter. */
function groups(actions: string[]) {
  const out = new Map<string, string[]>();
  for (const a of actions) {
    const prefix = a.includes('.') ? a.slice(0, a.indexOf('.') + 1) : a;
    out.set(prefix, [...(out.get(prefix) ?? []), a]);
  }
  return [...out.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export default function LammaAuditPage() {
  const [params, setParams] = useSearchParams();
  const action = params.get('action') ?? '';
  const userId = params.get('userId') ?? '';
  const actions = useAsyncData((s) => lammaService.auditActions(s), [], { cacheKey: lammaKey('audit-actions') });
  const list = useCursorList<AuditRow>(
    (cursor, signal) => lammaService.audit({ action, userId, cursor }, signal),
    [action, userId],
    { cacheKey: lammaKey('audit', action, userId) },
  );

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Audit log"
        description="Everything admins, curators and the system recorded, newest first."
      />
      <div className="flex flex-wrap items-center gap-2">
        <select
          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          value={action}
          onChange={(e) => set('action', e.target.value)}
          aria-label="Action"
        >
          <option value="">Every action</option>
          {groups(actions.data ?? []).map(([prefix, items]) => (
            <optgroup key={prefix} label={prefix}>
              {items.length > 1 && <option value={prefix}>{prefix}* (all)</option>}
              {items.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {userId && (
          <Button size="sm" variant="outline" onClick={() => set('userId', '')}>
            User {userId.slice(0, 8)}… <X className="h-3 w-3" />
          </Button>
        )}
      </div>
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="text-start font-medium px-4 py-2">When</th>
                <th className="text-start font-medium px-4 py-2">Who</th>
                <th className="text-start font-medium px-4 py-2">Action</th>
                <th className="text-start font-medium px-4 py-2">On</th>
                <th className="text-start font-medium px-4 py-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((r) => (
                <tr key={r.id} className="border-t border-border align-top">
                  <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">{fmtDate(r.createdAt)}</td>
                  <td className="px-4 py-2">
                    {r.userId ? (
                      <button type="button" className="hover:underline text-start" onClick={() => set('userId', r.userId ?? '')}>
                        <bdi>{r.user?.name ?? r.userId.slice(0, 8)}</bdi>
                      </button>
                    ) : (
                      <span className="text-muted-foreground">system</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <button type="button" className="font-mono text-xs hover:underline" onClick={() => set('action', r.action)}>
                      {r.action}
                    </button>
                  </td>
                  <td className="px-4 py-2 text-xs text-muted-foreground">
                    {r.resource}
                    {r.resourceId && <div className="font-mono">{r.resourceId}</div>}
                  </td>
                  <td className="px-4 py-2">
                    {r.metadata != null && (
                      <details className="text-xs">
                        <summary className="cursor-pointer text-muted-foreground">metadata</summary>
                        <pre className="mt-1 max-w-md max-h-40 overflow-auto rounded bg-muted p-2" dir="auto">
                          {JSON.stringify(r.metadata, null, 2)}
                        </pre>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListFooter list={list} empty="Nothing recorded for this filter." />
      </Card>
    </div>
  );
}
