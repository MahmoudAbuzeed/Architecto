import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  ActivityIcon,
  BellRingIcon,
  BotIcon,
  CalendarDaysIcon,
  LibraryIcon,
  MedalIcon,
  MessageCircleIcon,
  RadioIcon,
  ShieldCheckIcon,
  WalletIcon,
  FlagIcon,
  Gamepad2Icon,
  HistoryIcon,
  InboxIcon,
  ToggleRightIcon,
  UserRoundIcon,
  BrainIcon,
  Building2Icon,
  ChartLineIcon,
  ChevronRight,
  CreditCardIcon,
  DatabaseIcon,
  FileTextIcon,
  FlameIcon,
  GraduationCapIcon,
  HeartPulseIcon,
  LayersIcon,
  LayoutDashboardIcon,
  MailIcon,
  MessageSquareIcon,
  PlugIcon,
  ScrollTextIcon,
  SearchIcon,
  TargetIcon,
  ToggleLeftIcon,
  TrophyIcon,
  UploadIcon,
  Users2Icon,
  UsersIcon,
} from 'lucide-react';
import { adminService } from '@/services/admin.service';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
  keywords?: string;
  /** Active only on this exact path, not on the pages below it. */
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboardIcon, group: 'Overview' },
  { to: '/admin/user-analytics', label: 'User Analytics', icon: ChartLineIcon, group: 'Overview', keywords: 'dau mau wau pageviews page views sessions time engagement mixpanel tracking' },
  { to: '/admin/activity', label: 'Activity Feed', icon: ActivityIcon, group: 'Overview' },
  { to: '/admin/users', label: 'Users', icon: UsersIcon, group: 'People & Money' },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCardIcon, group: 'People & Money' },
  { to: '/admin/inquiries', label: 'Inquiries', icon: MailIcon, group: 'People & Money' },
  { to: '/admin/enterprise', label: 'Enterprise', icon: Building2Icon, group: 'People & Money' },
  { to: '/admin/bulk-ops', label: 'Bulk Operations', icon: UploadIcon, group: 'People & Money' },
  { to: '/admin/ai-cost', label: 'AI Cost', icon: BrainIcon, group: 'AI & Usage'},
  { to: '/admin/ai-usage', label: 'AI Usage', icon: FlameIcon, group: 'AI & Usage'},
  { to: '/admin/learn-cache', label: 'Learn Cache', icon: DatabaseIcon, group: 'AI & Usage'},
  { to: '/admin/sessions', label: 'Sessions', icon: MessageSquareIcon, group: 'Engagement' },
  { to: '/admin/learn', label: 'Learn Analytics', icon: GraduationCapIcon, group: 'Engagement' },
  { to: '/admin/interview', label: 'Interview Analytics', icon: TrophyIcon, group: 'Engagement' },
  { to: '/admin/teams', label: 'Teams', icon: Users2Icon, group: 'Teams & Screening' },
  { to: '/admin/screening', label: 'Screening Pipeline', icon: TargetIcon, group: 'Teams & Screening' },
  { to: '/admin/content', label: 'Content', icon: FileTextIcon, group: 'Content' },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollTextIcon, group: 'System' },
  { to: '/admin/feature-flags', label: 'Feature Flags', icon: ToggleLeftIcon, group: 'System' },
  { to: '/admin/plan-features', label: 'Plan Features', icon: LayersIcon, group: 'System', keywords: 'plans capabilities subscription tiers' },
  { to: '/admin/integrations', label: 'Integrations', icon: PlugIcon, group: 'System' },
  { to: '/admin/health', label: 'System Health', icon: HeartPulseIcon, group: 'System' },
  { to: '/admin/lamma', label: 'Lamma Overview', icon: Gamepad2Icon, group: 'Lamma', end: true, keywords: 'lamma trivia game لمة' },
  { to: '/admin/lamma/review', label: 'Packs to Review', icon: InboxIcon, group: 'Lamma', keywords: 'lamma approve public packs quizzes review queue' },
  { to: '/admin/lamma/quizzes', label: 'Quizzes & Packs', icon: LibraryIcon, group: 'Lamma', keywords: 'lamma quiz pack create new house editor catalogue' },
  { to: '/admin/lamma/reports', label: 'Reports', icon: FlagIcon, group: 'Lamma', keywords: 'lamma moderation reported' },
  { to: '/admin/lamma/comments', label: 'Comments', icon: MessageCircleIcon, group: 'Lamma', keywords: 'lamma comments moderation' },
  { to: '/admin/lamma/users', label: 'Players', icon: UserRoundIcon, group: 'Lamma', keywords: 'lamma users ban trust pro days' },
  { to: '/admin/lamma/curators', label: 'Curators & Editors', icon: ShieldCheckIcon, group: 'Lamma', keywords: 'lamma curator editor assign' },
  { to: '/admin/lamma/daily', label: 'Daily Quiz', icon: CalendarDaysIcon, group: 'Lamma', keywords: 'lamma daily dose schedule' },
  { to: '/admin/lamma/badges', label: 'Badges & Missions', icon: MedalIcon, group: 'Lamma', keywords: 'lamma badges missions' },
  { to: '/admin/lamma/billing', label: 'Plans & Billing', icon: WalletIcon, group: 'Lamma', keywords: 'lamma subscriptions plans capabilities store payments revenuecat' },
  { to: '/admin/lamma/live', label: 'Live Rooms', icon: RadioIcon, group: 'Lamma', keywords: 'lamma rooms matches live close' },
  { to: '/admin/lamma/push', label: 'Push to Players', icon: BellRingIcon, group: 'Lamma', keywords: 'lamma push notification broadcast' },
  { to: '/admin/lamma/flags', label: 'Lamma Flags', icon: ToggleRightIcon, group: 'Lamma', keywords: 'lamma feature flags' },
  { to: '/admin/lamma/ai-packs', label: 'AI Packs', icon: BotIcon, group: 'Lamma', keywords: 'lamma ai packs retract' },
  { to: '/admin/lamma/audit', label: 'Lamma Audit Log', icon: HistoryIcon, group: 'Lamma', keywords: 'lamma audit' },
];

export const ADMIN_NAV = NAV;
export const NAV_GROUPS = Array.from(new Set(NAV.map((n) => n.group)));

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

  const groups = NAV_GROUPS.map((g) => ({
    name: g,
    items: NAV.filter((n) => n.group === g),
  }));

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
                      value={`${g.name}-${item.label}`}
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
