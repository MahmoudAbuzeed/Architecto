import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { lammaService } from '@/services/lamma/lamma.service';
import type { LammaUser } from '@/types/lamma';

/** Find a Lamma player by email, name or @username and pick one. */
export function PlayerPicker({
  value,
  onChange,
}: {
  value: LammaUser | null;
  onChange: (user: LammaUser | null) => void;
}) {
  const [search, setSearch] = useState('');
  const [hits, setHits] = useState<LammaUser[]>([]);

  const term = search.trim();
  const shown = term.length >= 2 ? hits : [];

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      lammaService
        .users({ search: term }, ctrl.signal)
        .then((page) => setHits(page.items.filter((u) => !u.isGuest).slice(0, 8)))
        .catch(() => setHits([]));
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
        <span dir="auto">
          {value.name} <span className="text-muted-foreground">{value.email}</span>
        </span>
        <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => onChange(null)}>
          Change
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Email, name or @username" />
      {shown.length > 0 && (
        <ul className="rounded-md border border-border divide-y divide-border text-sm">
          {shown.map((u) => (
            <li key={u.id}>
              <button type="button" className="w-full text-start px-3 py-1.5 hover:bg-muted" onClick={() => onChange(u)}>
                <bdi>{u.name}</bdi> <span className="text-muted-foreground">{u.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
