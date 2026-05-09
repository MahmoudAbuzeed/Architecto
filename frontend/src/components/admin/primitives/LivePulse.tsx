import { useEffect, useState } from 'react';

interface Props {
  syncedAt: number | null;
  label?: string;
}

export function LivePulse({ syncedAt, label = 'Live' }: Props) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const elapsed = syncedAt ? Math.max(0, Math.floor((now - syncedAt) / 1000)) : null;
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
      </span>
      <span>
        {label} · {elapsed === null ? '—' : `${elapsed}s ago`}
      </span>
    </div>
  );
}
