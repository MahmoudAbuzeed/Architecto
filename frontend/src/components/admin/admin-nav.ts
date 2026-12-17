import {
  ActivityIcon,
  BellRingIcon,
  BotIcon,
  BrainIcon,
  Building2Icon,
  CalendarDaysIcon,
  ChartColumnIcon,
  ChartLineIcon,
  CreditCardIcon,
  CrownIcon,
  DatabaseIcon,
  FileQuestionIcon,
  FileTextIcon,
  FlagIcon,
  FlameIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  HeartPulseIcon,
  HistoryIcon,
  InboxIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  MailIcon,
  MedalIcon,
  MessageCircleIcon,
  MessageSquareIcon,
  PlugIcon,
  RadioIcon,
  ScrollTextIcon,
  Settings2Icon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TargetIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  TrophyIcon,
  UploadIcon,
  UserRoundIcon,
  Users2Icon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';

type Icon = React.ComponentType<{ className?: string }>;

export interface NavItem {
  to: string;
  label: string;
  icon: Icon;
  keywords?: string;
  /** Active only on this exact path, not on the pages below it. */
  end?: boolean;
}

/** A sub-menu: a group of pages. A group of one page shows as a plain link. */
export interface NavGroup {
  key: string;
  label: string;
  icon: Icon;
  items: NavItem[];
}

/** A top-level menu: one product the admin area manages. */
export interface NavSection {
  key: string;
  label: string;
  icon: Icon;
  groups: NavGroup[];
}

export const ADMIN_SECTIONS: NavSection[] = [
  {
    key: 'architecto',
    label: 'Architecto',
    icon: LayoutDashboardIcon,
    groups: [
      {
        key: 'overview',
        label: 'Overview',
        icon: LayoutDashboardIcon,
        items: [
          { to: '/admin', label: 'Dashboard', icon: LayoutDashboardIcon, end: true },
          {
            to: '/admin/user-analytics',
            label: 'User Analytics',
            icon: ChartLineIcon,
            keywords: 'dau mau wau pageviews page views sessions time engagement mixpanel tracking',
          },
          { to: '/admin/activity', label: 'Activity Feed', icon: ActivityIcon },
        ],
      },
      {
        key: 'people',
        label: 'People & Money',
        icon: UsersIcon,
        items: [
          { to: '/admin/users', label: 'Users', icon: UsersIcon },
          { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCardIcon },
          { to: '/admin/inquiries', label: 'Inquiries', icon: MailIcon },
          { to: '/admin/enterprise', label: 'Enterprise', icon: Building2Icon },
          { to: '/admin/bulk-ops', label: 'Bulk Operations', icon: UploadIcon },
        ],
      },
      {
        key: 'ai',
        label: 'AI & Usage',
        icon: BrainIcon,
        items: [
          { to: '/admin/ai-cost', label: 'AI Cost', icon: BrainIcon },
          { to: '/admin/ai-usage', label: 'AI Usage', icon: FlameIcon },
          { to: '/admin/learn-cache', label: 'Learn Cache', icon: DatabaseIcon },
        ],
      },
      {
        key: 'engagement',
        label: 'Engagement',
        icon: MessageSquareIcon,
        items: [
          { to: '/admin/sessions', label: 'Sessions', icon: MessageSquareIcon },
          { to: '/admin/learn', label: 'Learn Analytics', icon: GraduationCapIcon },
          { to: '/admin/interview', label: 'Interview Analytics', icon: TrophyIcon },
        ],
      },
      {
        key: 'teams',
        label: 'Teams & Screening',
        icon: Users2Icon,
        items: [
          { to: '/admin/teams', label: 'Teams', icon: Users2Icon },
          { to: '/admin/screening', label: 'Screening Pipeline', icon: TargetIcon },
        ],
      },
      {
        key: 'content',
        label: 'Content',
        icon: FileTextIcon,
        items: [{ to: '/admin/content', label: 'Content', icon: FileTextIcon }],
      },
      {
        key: 'system',
        label: 'System',
        icon: Settings2Icon,
        items: [
          { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollTextIcon },
          { to: '/admin/feature-flags', label: 'Feature Flags', icon: ToggleLeftIcon },
          {
            to: '/admin/plan-features',
            label: 'Plan Features',
            icon: LayersIcon,
            keywords: 'plans capabilities subscription tiers',
          },
          { to: '/admin/integrations', label: 'Integrations', icon: PlugIcon },
          { to: '/admin/health', label: 'System Health', icon: HeartPulseIcon },
        ],
      },
    ],
  },
  {
    key: 'lamma',
    label: 'Lamma',
    icon: Gamepad2Icon,
    groups: [
      {
        key: 'overview',
        label: 'Overview',
        icon: Gamepad2Icon,
        items: [
          {
            to: '/admin/lamma',
            label: 'Overview',
            icon: Gamepad2Icon,
            end: true,
            keywords: 'lamma trivia game لمة',
          },
        ],
      },
      {
        key: 'moderation',
        label: 'Moderation',
        icon: ShieldAlertIcon,
        items: [
          {
            to: '/admin/lamma/review',
            label: 'Packs to Review',
            icon: InboxIcon,
            keywords: 'lamma approve public packs quizzes review queue',
          },
          { to: '/admin/lamma/reports', label: 'Reports', icon: FlagIcon, keywords: 'lamma moderation reported' },
          {
            to: '/admin/lamma/comments',
            label: 'Comments',
            icon: MessageCircleIcon,
            keywords: 'lamma comments moderation',
          },
        ],
      },
      {
        key: 'content',
        label: 'Content',
        icon: LibraryIcon,
        items: [
          {
            to: '/admin/lamma/quizzes',
            label: 'Quizzes & Packs',
            icon: LibraryIcon,
            keywords: 'lamma quiz pack create new house editor catalogue',
          },
          {
            to: '/admin/lamma/premium',
            label: 'Premium Packs',
            icon: CrownIcon,
            keywords: 'lamma premium packs paid pro locked subscription مميز',
          },
          {
            to: '/admin/lamma/statistics',
            label: 'Statistics',
            icon: ChartColumnIcon,
            keywords: 'lamma content statistics stats count questions topics categories catalogue levels languages إحصائيات',
          },
          {
            to: '/admin/lamma/questions',
            label: 'Questions',
            icon: FileQuestionIcon,
            keywords: 'lamma questions search edit remove fix wrong silly catalogue topics bank أسئلة',
          },
          {
            to: '/admin/lamma/curators',
            label: 'Curators & Editors',
            icon: ShieldCheckIcon,
            keywords: 'lamma curator editor assign',
          },
          { to: '/admin/lamma/ai-packs', label: 'AI Packs', icon: BotIcon, keywords: 'lamma ai packs retract' },
        ],
      },
      {
        key: 'players',
        label: 'Players',
        icon: UserRoundIcon,
        items: [
          {
            to: '/admin/lamma/users',
            label: 'Players',
            icon: UserRoundIcon,
            keywords: 'lamma users ban trust pro days',
          },
          {
            to: '/admin/lamma/moderation',
            label: 'Moderation',
            icon: ShieldAlertIcon,
            keywords: 'lamma moderation block blocked ban banned warn warning unblock abuse حظر تحذير',
          },
          {
            to: '/admin/lamma/push',
            label: 'Push to Players',
            icon: BellRingIcon,
            keywords: 'lamma push notification broadcast',
          },
        ],
      },
      {
        key: 'engagement',
        label: 'Engagement',
        icon: SparklesIcon,
        items: [
          {
            to: '/admin/lamma/daily',
            label: 'Daily Quiz',
            icon: CalendarDaysIcon,
            keywords: 'lamma daily dose schedule',
          },
          {
            to: '/admin/lamma/badges',
            label: 'Badges & Missions',
            icon: MedalIcon,
            keywords: 'lamma badges missions',
          },
          {
            to: '/admin/lamma/live',
            label: 'Live Rooms',
            icon: RadioIcon,
            keywords: 'lamma rooms matches live close watch hidden listen moderation',
          },
        ],
      },
      {
        key: 'billing',
        label: 'Plans & Billing',
        icon: WalletIcon,
        items: [
          {
            to: '/admin/lamma/billing',
            label: 'Plans & Billing',
            icon: WalletIcon,
            keywords: 'lamma subscriptions plans capabilities store payments revenuecat',
          },
        ],
      },
      {
        key: 'system',
        label: 'System',
        icon: Settings2Icon,
        items: [
          {
            to: '/admin/lamma/flags',
            label: 'Feature Flags',
            icon: ToggleRightIcon,
            keywords: 'lamma feature flags',
          },
          { to: '/admin/lamma/audit', label: 'Audit Log', icon: HistoryIcon, keywords: 'lamma audit' },
        ],
      },
    ],
  },
];

/** One page with where it sits: what the palette searches and the breadcrumb names. */
export interface NavEntry extends NavItem {
  section: NavSection;
  group: NavGroup;
}

export const ADMIN_NAV: NavEntry[] = ADMIN_SECTIONS.flatMap((section) =>
  section.groups.flatMap((group) => group.items.map((item) => ({ ...item, section, group }))),
);

export const groupId = (section: NavSection, group: NavGroup) => `${section.key}/${group.key}`;

/** The page the path belongs to; the deepest match wins (/admin/lamma/users/1 is Players). */
export function activeNavEntry(pathname: string): NavEntry | undefined {
  return ADMIN_NAV.filter((item) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`),
  ).sort((a, b) => b.to.length - a.to.length)[0];
}
