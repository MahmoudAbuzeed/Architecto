export interface WalkthroughNodePalette {
  key: string;
  accent: string;
  accentSoft: string;
  tintedBg: string;
  glow: string;
}

const PALETTES: Record<string, WalkthroughNodePalette> = {
  sky: {
    key: 'sky',
    accent: 'oklch(0.70 0.14 230)',
    accentSoft: 'oklch(0.85 0.08 230)',
    tintedBg: 'color-mix(in oklab, oklch(0.70 0.14 230) 10%, var(--card))',
    glow: 'oklch(0.70 0.14 230 / 0.35)',
  },
  violet: {
    key: 'violet',
    accent: 'oklch(0.63 0.22 295)',
    accentSoft: 'oklch(0.80 0.12 295)',
    tintedBg: 'color-mix(in oklab, oklch(0.63 0.22 295) 10%, var(--card))',
    glow: 'oklch(0.63 0.22 295 / 0.35)',
  },
  emerald: {
    key: 'emerald',
    accent: 'oklch(0.65 0.17 160)',
    accentSoft: 'oklch(0.82 0.10 160)',
    tintedBg: 'color-mix(in oklab, oklch(0.65 0.17 160) 10%, var(--card))',
    glow: 'oklch(0.65 0.17 160 / 0.35)',
  },
  amber: {
    key: 'amber',
    accent: 'oklch(0.74 0.17 70)',
    accentSoft: 'oklch(0.86 0.10 70)',
    tintedBg: 'color-mix(in oklab, oklch(0.74 0.17 70) 10%, var(--card))',
    glow: 'oklch(0.74 0.17 70 / 0.38)',
  },
  rose: {
    key: 'rose',
    accent: 'oklch(0.67 0.20 15)',
    accentSoft: 'oklch(0.82 0.11 15)',
    tintedBg: 'color-mix(in oklab, oklch(0.67 0.20 15) 10%, var(--card))',
    glow: 'oklch(0.67 0.20 15 / 0.35)',
  },
  teal: {
    key: 'teal',
    accent: 'oklch(0.68 0.12 195)',
    accentSoft: 'oklch(0.83 0.08 195)',
    tintedBg: 'color-mix(in oklab, oklch(0.68 0.12 195) 10%, var(--card))',
    glow: 'oklch(0.68 0.12 195 / 0.35)',
  },
  indigo: {
    key: 'indigo',
    accent: 'oklch(0.58 0.19 270)',
    accentSoft: 'oklch(0.78 0.12 270)',
    tintedBg: 'color-mix(in oklab, oklch(0.58 0.19 270) 10%, var(--card))',
    glow: 'oklch(0.58 0.19 270 / 0.35)',
  },
  lime: {
    key: 'lime',
    accent: 'oklch(0.75 0.17 130)',
    accentSoft: 'oklch(0.87 0.10 130)',
    tintedBg: 'color-mix(in oklab, oklch(0.75 0.17 130) 10%, var(--card))',
    glow: 'oklch(0.75 0.17 130 / 0.35)',
  },
  slate: {
    key: 'slate',
    accent: 'oklch(0.58 0.02 260)',
    accentSoft: 'oklch(0.78 0.01 260)',
    tintedBg: 'var(--card)',
    glow: 'oklch(0.58 0.02 260 / 0.28)',
  },
};

export function getPaletteForGroup(group?: string): WalkthroughNodePalette {
  if (!group) return PALETTES.slate;
  const g = group.toLowerCase();
  if (/(client|edge|user|browser|mobile|device)/.test(g)) return PALETTES.sky;
  if (/(gateway|lb|load.?balanc|proxy|cdn|dns|ingress)/.test(g)) return PALETTES.teal;
  if (/(api|app|service|server|backend|worker|compute|fn|function)/.test(g)) return PALETTES.violet;
  if (/(db|database|store|sql|nosql|storage|warehouse|lake|blob|s3)/.test(g)) return PALETTES.emerald;
  if (/(cache|memory|redis|memcache|hot)/.test(g)) return PALETTES.amber;
  if (/(queue|stream|kafka|pubsub|topic|event|bus|mq)/.test(g)) return PALETTES.rose;
  if (/(auth|security|token|oauth|jwt|identity|rbac)/.test(g)) return PALETTES.indigo;
  if (/(metric|log|trace|observ|monitor|alert|telemetry)/.test(g)) return PALETTES.lime;
  return PALETTES.slate;
}
