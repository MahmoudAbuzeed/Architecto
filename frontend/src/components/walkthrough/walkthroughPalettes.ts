import type { LucideIcon } from 'lucide-react';
import {
  // Infrastructure
  Database,
  Server,
  Zap,
  MessageSquare,
  Shield,
  Activity,
  Globe,
  Network,
  HardDrive,
  Cloud,
  Cpu,
  Key,
  Mail,
  Bell,
  Lock,
  Search,
  Webhook,
  // Product & management
  Package,
  Rocket,
  Target,
  Flag,
  Trophy,
  Calendar,
  ClipboardList,
  TrendingUp,
  BarChart3,
  LineChart,
  PieChart,
  Users,
  UserCircle,
  Briefcase,
  DollarSign,
  ShoppingCart,
  Tag,
  // Design
  Palette,
  Brush,
  Layout,
  Image,
  Sparkles,
  PenTool,
  Type,
  // Testing & quality
  TestTube,
  Bug,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  ClipboardCheck,
  // Dev & tooling
  Code,
  Terminal,
  GitBranch,
  GitMerge,
  GitPullRequest,
  FileCode,
  // Docs & knowledge
  FileText,
  BookOpen,
  NotebookPen,
  ScrollText,
  // AI / ML
  Brain,
  Bot,
  Wand2,
  // Generic fallbacks
  Box,
  Layers,
  Workflow,
  Settings,
  MapPin,
} from 'lucide-react';

export interface WalkthroughNodePalette {
  key: string;
  accent: string;
  accentSoft: string;
  tintedBg: string;
  glow: string;
  /** Fallback icon when no keyword in label/group matches the richer resolver. */
  icon: LucideIcon;
}

const PALETTES: Record<string, WalkthroughNodePalette> = {
  sky: {
    key: 'sky',
    accent: 'oklch(0.70 0.14 230)',
    accentSoft: 'oklch(0.85 0.08 230)',
    tintedBg: 'color-mix(in oklab, oklch(0.70 0.14 230) 10%, var(--card))',
    glow: 'oklch(0.70 0.14 230 / 0.35)',
    icon: Globe,
  },
  violet: {
    key: 'violet',
    accent: 'oklch(0.63 0.22 295)',
    accentSoft: 'oklch(0.80 0.12 295)',
    tintedBg: 'color-mix(in oklab, oklch(0.63 0.22 295) 10%, var(--card))',
    glow: 'oklch(0.63 0.22 295 / 0.35)',
    icon: Server,
  },
  emerald: {
    key: 'emerald',
    accent: 'oklch(0.65 0.17 160)',
    accentSoft: 'oklch(0.82 0.10 160)',
    tintedBg: 'color-mix(in oklab, oklch(0.65 0.17 160) 10%, var(--card))',
    glow: 'oklch(0.65 0.17 160 / 0.35)',
    icon: Database,
  },
  amber: {
    key: 'amber',
    accent: 'oklch(0.74 0.17 70)',
    accentSoft: 'oklch(0.86 0.10 70)',
    tintedBg: 'color-mix(in oklab, oklch(0.74 0.17 70) 10%, var(--card))',
    glow: 'oklch(0.74 0.17 70 / 0.38)',
    icon: Zap,
  },
  rose: {
    key: 'rose',
    accent: 'oklch(0.67 0.20 15)',
    accentSoft: 'oklch(0.82 0.11 15)',
    tintedBg: 'color-mix(in oklab, oklch(0.67 0.20 15) 10%, var(--card))',
    glow: 'oklch(0.67 0.20 15 / 0.35)',
    icon: MessageSquare,
  },
  teal: {
    key: 'teal',
    accent: 'oklch(0.68 0.12 195)',
    accentSoft: 'oklch(0.83 0.08 195)',
    tintedBg: 'color-mix(in oklab, oklch(0.68 0.12 195) 10%, var(--card))',
    glow: 'oklch(0.68 0.12 195 / 0.35)',
    icon: Network,
  },
  indigo: {
    key: 'indigo',
    accent: 'oklch(0.58 0.19 270)',
    accentSoft: 'oklch(0.78 0.12 270)',
    tintedBg: 'color-mix(in oklab, oklch(0.58 0.19 270) 10%, var(--card))',
    glow: 'oklch(0.58 0.19 270 / 0.35)',
    icon: Shield,
  },
  lime: {
    key: 'lime',
    accent: 'oklch(0.75 0.17 130)',
    accentSoft: 'oklch(0.87 0.10 130)',
    tintedBg: 'color-mix(in oklab, oklch(0.75 0.17 130) 10%, var(--card))',
    glow: 'oklch(0.75 0.17 130 / 0.35)',
    icon: Activity,
  },
  fuchsia: {
    key: 'fuchsia',
    accent: 'oklch(0.66 0.25 330)',
    accentSoft: 'oklch(0.82 0.14 330)',
    tintedBg: 'color-mix(in oklab, oklch(0.66 0.25 330) 10%, var(--card))',
    glow: 'oklch(0.66 0.25 330 / 0.35)',
    icon: Palette,
  },
  orange: {
    key: 'orange',
    accent: 'oklch(0.70 0.18 45)',
    accentSoft: 'oklch(0.84 0.11 45)',
    tintedBg: 'color-mix(in oklab, oklch(0.70 0.18 45) 10%, var(--card))',
    glow: 'oklch(0.70 0.18 45 / 0.35)',
    icon: Rocket,
  },
  slate: {
    key: 'slate',
    accent: 'oklch(0.58 0.02 260)',
    accentSoft: 'oklch(0.78 0.01 260)',
    tintedBg: 'var(--card)',
    glow: 'oklch(0.58 0.02 260 / 0.28)',
    icon: Box,
  },
};

/**
 * Pick a palette (color) from the node's `group` keyword. If `group` is
 * missing or unrecognized, we still try the `label` as a last resort before
 * falling back to slate — this helps product/management/design topics where
 * Claude often leaves `group` blank but puts the domain in the label.
 */
export function getPaletteForGroup(
  group?: string,
  label?: string,
): WalkthroughNodePalette {
  const probe = `${group ?? ''} ${label ?? ''}`.toLowerCase().trim();
  if (!probe) return PALETTES.slate;
  // Infra
  if (/(client|edge|user|browser|mobile|device|visitor|customer)/.test(probe)) return PALETTES.sky;
  if (/(gateway|\blb\b|load.?balanc|proxy|cdn|dns|ingress|router)/.test(probe)) return PALETTES.teal;
  if (/(api|app|service|server|backend|worker|compute|\bfn\b|function|lambda|microservice)/.test(probe)) return PALETTES.violet;
  if (/(db|database|store|sql|nosql|storage|warehouse|lake|blob|\bs3\b|postgres|mysql|mongo)/.test(probe)) return PALETTES.emerald;
  if (/(cache|memory|redis|memcache|hot)/.test(probe)) return PALETTES.amber;
  if (/(queue|stream|kafka|pubsub|topic|event|bus|\bmq\b|rabbit|sqs)/.test(probe)) return PALETTES.rose;
  if (/(auth|security|token|oauth|jwt|identity|rbac|permission|password|secret|vault)/.test(probe)) return PALETTES.indigo;
  if (/(metric|log|trace|observ|monitor|alert|telemetry|dashboard|chart|graph|analytic|report|kpi)/.test(probe)) return PALETTES.lime;
  // Design / creative
  if (/(design|figma|wireframe|mockup|prototype|brand|typography|color|palette|asset|ui|ux)/.test(probe)) return PALETTES.fuchsia;
  // Product / PM / growth / launch
  if (/(product|launch|roadmap|release|sprint|backlog|feature|story|epic|growth|market|sales|revenue|pricing)/.test(probe)) return PALETTES.orange;
  // Conceptual / non-infra — good vs bad, principles, phases, rules
  if (/(good|\bdo\b|correct|right|recommended|best practice)/.test(probe)) return PALETTES.emerald;
  if (/(bad|\bdont\b|don.?t|wrong|incorrect|avoid|anti|pitfall|mistake)/.test(probe)) return PALETTES.rose;
  if (/(principle|rule|guideline|tenet|axiom|law|solid)/.test(probe)) return PALETTES.indigo;
  if (/(phase|stage|step\b|milestone|checkpoint)/.test(probe)) return PALETTES.teal;
  if (/(example|sample|case|scenario|demo)/.test(probe)) return PALETTES.violet;
  return PALETTES.slate;
}

/**
 * Keyword → icon map. Matched in insertion order, so put the more specific
 * keywords first (e.g. "circuit breaker" before "service"). Scans the
 * combined label + group text. Returns null when nothing hits — the caller
 * then falls back to the palette's default icon.
 */
const ICON_RULES: Array<{ pattern: RegExp; icon: LucideIcon }> = [
  // --- Infra (most specific first) ---
  { pattern: /(cache|redis|memcache)/, icon: Zap },
  { pattern: /(queue|kafka|pubsub|rabbit|\bsqs\b|event bus|message bus|\bmq\b)/, icon: MessageSquare },
  { pattern: /(webhook)/, icon: Webhook },
  { pattern: /(email|smtp|mail\b|inbox)/, icon: Mail },
  { pattern: /(notification|push|alert|bell)/, icon: Bell },
  { pattern: /(search|elastic|solr|lucene|index\b)/, icon: Search },
  { pattern: /(cdn|edge network|cloudfront)/, icon: Cloud },
  { pattern: /(db|database|postgres|mysql|mongo|dynamodb|sql|nosql|warehouse|datastore|\bstore\b)/, icon: Database },
  { pattern: /(object storage|\bs3\b|blob|file store|bucket)/, icon: HardDrive },
  { pattern: /(load balancer|\blb\b|load.?balanc|gateway|proxy|ingress|router|traffic)/, icon: Network },
  { pattern: /(auth|oauth|jwt|token|identity|session|sso|login)/, icon: Key },
  { pattern: /(security|firewall|waf|encryption)/, icon: Lock },
  { pattern: /(compliance|audit|policy)/, icon: ShieldCheck },
  { pattern: /(cpu|gpu|compute|processor|instance|vm\b|container|pod)/, icon: Cpu },
  { pattern: /(metric|prometheus|grafana|observability|telemetry|monitor)/, icon: Activity },
  { pattern: /(client|browser|mobile|device|app user)/, icon: Globe },
  { pattern: /(api|endpoint|rest|graphql|rpc|grpc|service|microservice|backend|server|worker|lambda|function)/, icon: Server },

  // --- Product / PM / management ---
  { pattern: /(roadmap|timeline|milestone)/, icon: MapPin },
  { pattern: /(backlog|story|epic|ticket|jira|issue tracker|task list|requirement)/, icon: ClipboardList },
  { pattern: /(sprint|standup|ceremony|retro|schedule|calendar)/, icon: Calendar },
  { pattern: /(launch|release|ship|rollout|\bgo\b.?live)/, icon: Rocket },
  { pattern: /(goal|objective|okr|target|kpi(?! dashboard))/, icon: Target },
  { pattern: /(priority|flag|label\b|tag)/, icon: Tag },
  { pattern: /(success|win|achievement|award|trophy)/, icon: Trophy },
  { pattern: /(revenue|pricing|billing|payment|invoice|money|cost|budget|financial)/, icon: DollarSign },
  { pattern: /(cart|checkout|order|purchase|ecommerce)/, icon: ShoppingCart },
  { pattern: /(growth|trend|upward|increase|improvement)/, icon: TrendingUp },
  { pattern: /(bar chart|histogram|analytics|report|insight)/, icon: BarChart3 },
  { pattern: /(line chart|trend line|time series)/, icon: LineChart },
  { pattern: /(pie chart|distribution|share)/, icon: PieChart },
  { pattern: /(persona|customer|stakeholder|team|audience|users?\b)/, icon: Users },
  { pattern: /(user profile|account|individual|person|owner|founder)/, icon: UserCircle },
  { pattern: /(business|company|org|department|role)/, icon: Briefcase },
  { pattern: /(product|feature|mvp|offering|package|sku|catalog)/, icon: Package },
  { pattern: /(milestone|achievement|flag\b)/, icon: Flag },

  // --- Design ---
  { pattern: /(figma|wireframe|mockup|prototype|layout|composition)/, icon: Layout },
  { pattern: /(brand|identity|style guide|palette|color)/, icon: Palette },
  { pattern: /(illustration|drawing|brush|paint)/, icon: Brush },
  { pattern: /(icon|asset|image|photo|media)/, icon: Image },
  { pattern: /(typography|font|type\b|text style)/, icon: Type },
  { pattern: /(pen|sketch|vector)/, icon: PenTool },
  { pattern: /(magic|sparkle|delight|moment|animation|effect)/, icon: Sparkles },

  // --- Testing / QA ---
  { pattern: /(unit test|integration test|e2e|end.?to.?end|test suite|test case|qa\b)/, icon: TestTube },
  { pattern: /(bug|defect|error case|regression)/, icon: Bug },
  { pattern: /(experiment|hypothesis|ab test|a\/b|lab|research)/, icon: FlaskConical },
  { pattern: /(acceptance|review|approval|sign.?off|checklist|definition of done)/, icon: ClipboardCheck },
  { pattern: /(pass|success criterion|validation|verified|check)/, icon: CheckCircle2 },

  // --- Dev / tooling ---
  { pattern: /(git\b|branch|fork\b)/, icon: GitBranch },
  { pattern: /(merge|pull request|\bpr\b)/, icon: GitPullRequest },
  { pattern: /(release branch|main branch|trunk|deploy branch)/, icon: GitMerge },
  { pattern: /(cli|terminal|shell|command)/, icon: Terminal },
  { pattern: /(code file|source file|\.ts|\.js|\.py|\.go|module\b)/, icon: FileCode },
  { pattern: /(code|snippet|function body|implementation)/, icon: Code },

  // --- Docs & knowledge ---
  { pattern: /(doc|documentation|spec|rfc|adr)/, icon: FileText },
  { pattern: /(guide|tutorial|lesson|book|knowledge base)/, icon: BookOpen },
  { pattern: /(notebook|journal|note|diary)/, icon: NotebookPen },
  { pattern: /(script|transcript|article|blog)/, icon: ScrollText },

  // --- AI / ML ---
  { pattern: /(ai agent|llm|assistant|chatbot|bot\b)/, icon: Bot },
  { pattern: /(ml|machine learning|model\b|neural|embedding|training)/, icon: Brain },
  { pattern: /(prompt|generation|generator|wizard|magic button)/, icon: Wand2 },

  // --- Conceptual (non-infra topics) ---
  { pattern: /(good|correct|recommended|best practice|do\b)/, icon: CheckCircle2 },
  { pattern: /(bad|wrong|incorrect|avoid|anti|pitfall|mistake|don.?t)/, icon: Bug },
  { pattern: /(principle|rule|guideline|tenet|axiom|law|solid)/, icon: ShieldCheck },
  { pattern: /(phase|stage|milestone|checkpoint)/, icon: Flag },
  { pattern: /(example|sample|case|scenario|demo)/, icon: FileText },

  // --- Generic fallbacks ---
  { pattern: /(workflow|pipeline|process|flow)/, icon: Workflow },
  { pattern: /(layer|tier|level|stack)/, icon: Layers },
  { pattern: /(config|setting|preference|admin panel)/, icon: Settings },
];

/**
 * Resolve an icon from the node's label and group text. Scans the keyword
 * registry and returns the first match. Falls back to the palette's default
 * icon when nothing matches. This is the public entry point used by
 * WalkthroughNode to stay decoupled from the palette system.
 */
export function resolveIconForNode(
  label: string | undefined,
  group: string | undefined,
  fallbackPalette: WalkthroughNodePalette,
): LucideIcon {
  const probe = `${group ?? ''} ${label ?? ''}`.toLowerCase().trim();
  if (!probe) return fallbackPalette.icon;
  for (const rule of ICON_RULES) {
    if (rule.pattern.test(probe)) return rule.icon;
  }
  return fallbackPalette.icon;
}
