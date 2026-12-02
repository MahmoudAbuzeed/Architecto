import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { ChevronRight, SearchIcon, UsersIcon } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { ADMIN_SECTIONS } from './admin-nav';

interface UserHit {
  id: string;
  email: string;
  name?: string | null;
}

export function AdminCommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<UserHit[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setUsers([]);
    }
  }, [open]);

  // Debounced user search
  useEffect(() => {
    if (!query || query.length < 2 || !open) {
      setUsers([]);
      return;
    }
    const t = setTimeout(async () => {
      setLoadingUsers(true);
      try {
        const res = await adminService.getUsers({ search: query, limit: 5 });
        setUsers(res.users ?? res.data ?? []);
      } catch {
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query, open]);

  const groups = ADMIN_SECTIONS.flatMap((section) =>
    section.groups.map((group) => ({
      name: group.items.length === 1 && section.key === 'architecto' ? group.label : `${section.label} · ${group.label}`,
      items: group.items,
    })),
  );

  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-[20%] z-50 w-[92vw] max-w-xl -translate-x-1/2 rounded-md border border-border bg-background shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          aria-label="Admin command palette"
        >
          <DialogPrimitive.Title className="sr-only">Admin Command Palette</DialogPrimitive.Title>
          <Command shouldFilter label="Admin search">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <SearchIcon className="h-4 w-4 text-muted-foreground shrink-0" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Jump to page or find user by email…"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <span className="text-xs text-muted-foreground/70">⌘K</span>
            </div>
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                No matches.
              </Command.Empty>

              {users.length > 0 && (
                <Command.Group
                  heading={
                    <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                      Users {loadingUsers && '· searching…'}
                    </div>
                  }
                >
                  {users.map((u) => (
                    <Command.Item
                      key={u.id}
                      value={`user-${u.email}-${u.id}`}
                      onSelect={() => go(`/admin/users/${u.id}`)}
                      className="flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer aria-selected:bg-muted"
                    >
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm truncate">{u.email}</div>
                        {u.name && (
                          <div className="text-xs text-muted-foreground truncate">{u.name}</div>
                        )}
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              {groups.map((g) => (
                <Command.Group
                  key={g.name}
                  heading={
                    <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                      {g.name}
                    </div>
                  }
                >
                  {g.items.map((item) => (
                    <Command.Item
                      key={item.to}
                      value={`${g.name} ${item.label} ${item.keywords ?? ''}`}
                      onSelect={() => go(item.to)}
                      className="flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer aria-selected:bg-muted"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm flex-1">{item.label}</span>
                      <span className="text-xs text-muted-foreground/60 hidden sm:inline font-mono">
                        {item.to}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
