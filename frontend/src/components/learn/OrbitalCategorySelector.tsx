import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  BookOpen,
  Server,
  Puzzle,
  Boxes,
  Blocks,
  Container,
  Monitor,
  Smartphone,
  Brain,
  Shield,
  Database,
  ArrowRight,
  Globe,
  Cloud,
  BarChart3,
  Component,
  FlaskConical,
  Layers,
  Bot,
  Network,
  ChevronLeft,
  GitBranch,
  Code2,
  Cpu,
  FileCode,
  Workflow,
  Gauge,
  Accessibility,
  Braces,
  Layout,
  Radio,
  Wind,
  Repeat,
  Activity,
  Eye,
  Package,
  Terminal,
  Settings,
  Share2,
  Microscope,
  MessageSquare,
  LineChart,
  Shuffle,
  HardDrive,
  Wifi,
  TestTube,
  Bug,
  CheckSquare,
  Wrench,
  ClipboardList,
  Zap,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CategoryMeta, LearnCategory } from '@/types';
import type { CategoryBranch } from '@/lib/learn-categories';
import {
  CATEGORY_HEX_COLORS,
  CATEGORY_ICON_COLORS,
} from '@/lib/learn-categories';

// ─── Icon Map ────────────────────────────────────────────────────────────────

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  // Original icons
  Server,
  Puzzle,
  Boxes,
  Blocks,
  Container,
  Monitor,
  Smartphone,
  Brain,
  Shield,
  Database,
  Globe,
  Cloud,
  BarChart3,
  Component,
  FlaskConical,
  Layers,
  Bot,
  Network,
  BookOpen,
  // Extended icons for new categories
  GitBranch,
  Code2,
  Cpu,
  FileCode,
  Workflow,
  Gauge,
  Accessibility,
  Braces,
  Layout,
  Radio,
  Wind,
  Repeat,
  Activity,
  Eye,
  Package,
  Terminal,
  Settings,
  Share2,
  Microscope,
  MessageSquare,
  LineChart,
  Shuffle,
  HardDrive,
  Wifi,
  TestTube,
  Bug,
  CheckSquare,
  Wrench,
  ClipboardList,
  GraduationCap,
  Zap,
  Target,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

// ─── Mobile Fallback ─────────────────────────────────────────────────────────

function MobileCategoryList({
  branches,
  categories,
  onSelect,
  hubLabel = 'Learn Mode',
  HubIcon,
}: {
  branches: CategoryBranch[];
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
  hubLabel?: string;
  HubIcon?: React.ElementType;
}) {
  const [expandedBranch, setExpandedBranch] = useState<string | null>(null);
  const IconComponent = HubIcon ?? GraduationCap;

  const catMap = new Map(categories.map((c) => [c.slug, c]));

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 relative">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping opacity-30" />
          <IconComponent className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{hubLabel}</h1>
        <p className="text-muted-foreground text-sm mt-1 max-w-xs mx-auto">
          Choose a track and learn from expert AI tutors
        </p>
      </motion.div>

      <motion.div
        className="flex flex-col gap-3"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
      >
        {branches.map((branch) => {
          const BranchIcon = CATEGORY_ICONS[branch.icon] ?? BookOpen;
          const isOpen = expandedBranch === branch.slug;

          return (
            <motion.div
              key={branch.slug}
              variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
            >
              {/* Branch header */}
              <button
                onClick={() => setExpandedBranch(isOpen ? null : branch.slug)}
                className="flex items-center gap-4 p-4 rounded-2xl border border-border/60 bg-card hover:border-primary/40 hover:bg-muted/40 transition-colors text-left w-full group"
                style={{ borderLeftColor: branch.hex, borderLeftWidth: 3 }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${branch.hex}20` }}
                >
                  <BranchIcon className="h-5 w-5" style={{ color: branch.hex }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{branch.label}</p>
                  <p className="text-xs text-muted-foreground">{branch.categories.length} tracks</p>
                </div>
                <motion.div
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </motion.div>
              </button>

              {/* Sub-category list */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-2 ml-4 mt-2 pl-3 border-l-2" style={{ borderColor: `${branch.hex}40` }}>
                      {branch.categories.map((catSlug) => {
                        const cat = catMap.get(catSlug);
                        if (!cat) return null;
                        const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                        const hex = CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1';
                        const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';
                        return (
                          <motion.button
                            key={cat.slug}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onSelect(cat.slug)}
                            className="flex items-center gap-3 p-3 rounded-xl border border-border/40 bg-card/50 hover:border-primary/40 hover:bg-muted/40 transition-colors text-left w-full group"
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: `${hex}20` }}
                            >
                              <Icon className={`h-4 w-4 ${iconColor}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{cat.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{cat.tutorName} · {cat.tutorTitle}</p>
                            </div>
                            <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ─── Orbital Layout ───────────────────────────────────────────────────────────

const ORBITAL_RADIUS_LG = 300;
const ORBITAL_RADIUS_MD = 220;
const CENTER_SIZE = 120;
const NODE_SIZE = 72;
const CANVAS_SIZE_LG = 760;
const CANVAS_SIZE_MD = 560;

const springConfig = { stiffness: 260, damping: 20, mass: 0.8 };
const staggerDelay = 0.08;

interface OrbitalProps {
  branches: CategoryBranch[];
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
  hubLabel?: string;
  HubIcon?: React.ElementType;
}

export function OrbitalCategorySelector({
  branches,
  categories,
  onSelect,
  hubLabel = 'Learn Mode',
  HubIcon,
}: OrbitalProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileCategoryList
        branches={branches}
        categories={categories}
        onSelect={onSelect}
        hubLabel={hubLabel}
        HubIcon={HubIcon}
      />
    );
  }

  return (
    <OrbitalDesktop
      branches={branches}
      categories={categories}
      onSelect={onSelect}
      hubLabel={hubLabel}
      HubIcon={HubIcon}
    />
  );
}

// ─── Desktop Orbital ─────────────────────────────────────────────────────────

function OrbitalDesktop({
  branches,
  categories,
  onSelect,
  hubLabel,
  HubIcon,
}: OrbitalProps) {
  const [selectedBranch, setSelectedBranch] = useState<CategoryBranch | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [hubHovered, setHubHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState(CANVAS_SIZE_LG);
  const [radius, setRadius] = useState(ORBITAL_RADIUS_LG);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const shortViewport = h < 800;
      if (w < 900 || shortViewport) {
        setCanvasSize(CANVAS_SIZE_MD);
        setRadius(ORBITAL_RADIUS_MD);
      } else {
        setCanvasSize(CANVAS_SIZE_LG);
        setRadius(ORBITAL_RADIUS_LG);
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const cx = canvasSize / 2;
  const cy = canvasSize / 2;

  const catMap = new Map(categories.map((c) => [c.slug, c]));

  // Level 1: branch nodes
  const branchNodes = branches.map((branch, i) => {
    const total = branches.length;
    const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return { branch, x, y, i };
  });

  // Level 2: category nodes for selected branch
  const subCategoryNodes = selectedBranch
    ? selectedBranch.categories
        .map((slug) => catMap.get(slug))
        .filter(Boolean)
        .map((cat, i) => {
          const total = selectedBranch.categories.length;
          const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
          const x = cx + radius * Math.cos(angle);
          const y = cy + radius * Math.sin(angle);
          return { cat: cat!, x, y, i };
        })
    : [];

  const HubBranchIcon = selectedBranch ? (CATEGORY_ICONS[selectedBranch.icon] ?? BookOpen) : null;
  const effectiveHubIcon = HubBranchIcon ?? HubIcon ?? null;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-4 select-none overflow-hidden">
      {/* Page heading — above the outer ring */}
      <motion.div
        className="text-center mb-6 shrink-0"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-0">{hubLabel}</h1>
      </motion.div>

      {/* Back button */}
      <AnimatePresence>
        {selectedBranch && (
          <motion.button
            key="back-btn"
            initial={{ opacity: 0, x: -24, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            onClick={() => { setSelectedBranch(null); setHoveredSlug(null); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border/60 bg-card/80 hover:bg-muted/60 hover:border-primary/40 transition-colors text-sm font-medium mb-2 shrink-0 group"
          >
            <motion.div
              whileHover={{ x: -2 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <ChevronLeft className="h-4 w-4 group-hover:text-primary transition-colors" />
            </motion.div>
            All Branches
          </motion.button>
        )}
      </AnimatePresence>

      {/* Orbital canvas */}
      <div
        ref={containerRef}
        className="relative shrink-0"
        style={{ width: canvasSize, height: canvasSize }}
      >
        {/* SVG glow filter for hover effects */}
        <svg className="absolute" width={0} height={0}>
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>

        {/* ── Ambient glow rings (symmetric around node circle only) ── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            className="absolute rounded-full border border-primary/8"
            style={{ width: (radius - NODE_SIZE / 2 - 8) * 2, height: (radius - NODE_SIZE / 2 - 8) * 2 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute rounded-full border border-primary/5"
            style={{ width: (radius + NODE_SIZE / 2 + 8) * 2, height: (radius + NODE_SIZE / 2 + 8) * 2 }}
            animate={{ rotate: -360 }}
            transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* ── Central hub ── */}
        <motion.div
          className="absolute"
          style={{
            left: cx - CENTER_SIZE / 2,
            top: cy - CENTER_SIZE / 2,
            width: CENTER_SIZE,
            height: CENTER_SIZE,
          }}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, type: 'spring', stiffness: 160, damping: 14 }}
          onHoverStart={() => setHubHovered(true)}
          onHoverEnd={() => setHubHovered(false)}
        >
          <motion.div
            className="absolute inset-0 rounded-full bg-primary/15"
            animate={{ scale: hubHovered ? [1, 1.5, 1] : [1, 1.25, 1], opacity: hubHovered ? [0.5, 0, 0.5] : [0.4, 0, 0.4] }}
            transition={{ duration: hubHovered ? 1.2 : 2.5, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-primary/10"
            animate={{ scale: hubHovered ? [1, 1.8, 1] : [1, 1.5, 1], opacity: hubHovered ? [0.3, 0, 0.3] : [0.25, 0, 0.25] }}
            transition={{ duration: hubHovered ? 1.5 : 3, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
          />
          <motion.div
            className="relative w-full h-full rounded-full flex flex-col items-center justify-center overflow-hidden shadow-2xl"
            style={{
              background: selectedBranch
                ? `radial-gradient(circle at 35% 35%, ${selectedBranch.hex}40, ${selectedBranch.hex}15)`
                : 'radial-gradient(circle at 35% 35%, hsl(var(--primary) / 0.25), hsl(var(--primary) / 0.08))',
              border: `1.5px solid ${selectedBranch ? selectedBranch.hex + '60' : 'hsl(var(--primary) / 0.35)'}`,
              backdropFilter: 'blur(12px)',
            }}
            whileHover={{ scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary/20 to-transparent" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-3 rounded-full border border-dashed border-primary/20"
            />
            <AnimatePresence mode="wait">
              {selectedBranch && effectiveHubIcon ? (
                <motion.div
                  key={selectedBranch.slug}
                  initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0, rotate: 45, transition: { duration: 0.2 } }}
                  transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                  className="relative z-10 flex flex-col items-center"
                >
                  {(() => {
                    const BIcon = effectiveHubIcon;
                    return <BIcon className="h-8 w-8 relative z-10" style={{ color: selectedBranch.hex }} />;
                  })()}
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.2 }}
                    className="text-[9px] font-bold mt-1 text-center leading-tight px-1"
                    style={{ color: selectedBranch.hex }}
                  >
                    {selectedBranch.label}
                  </motion.span>
                </motion.div>
              ) : (
                <motion.div
                  key="default-hub"
                  initial={{ scale: 0.5, opacity: 0, rotate: 45 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0, rotate: -45, transition: { duration: 0.2 } }}
                  transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                >
                  {HubIcon
                    ? <HubIcon className="h-10 w-10 text-primary relative z-10" />
                    : <GraduationCap className="h-10 w-10 text-primary relative z-10" />
                  }
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* ── Level 1: Branch nodes (orbiting) ── */}
        <AnimatePresence mode="popLayout">
          {!selectedBranch && (
            <motion.div
              key="branch-orbit"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, rotate: 360 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ rotate: { duration: 90, repeat: Infinity, ease: 'linear' }, opacity: { duration: 0.5 } }}
              style={{ willChange: 'transform' }}
            >
              {branchNodes.map(({ branch, x, y, i }) => {
                const BranchIcon = CATEGORY_ICONS[branch.icon] ?? BookOpen;
                const isHovered = hoveredSlug === branch.slug;
                const nodeDeg = (i / branches.length) * 360;

                return (
                  <motion.div
                    key={branch.slug}
                    className="absolute"
                    style={{
                      left: x - NODE_SIZE / 2,
                      top: y - NODE_SIZE / 2,
                      width: NODE_SIZE,
                      zIndex: isHovered ? 50 : 10,
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4 + i * staggerDelay, type: 'spring', ...springConfig }}
                    onMouseLeave={() => setHoveredSlug(null)}
                  >
                    {/* Counter-rotate so nodes stay upright */}
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                      style={{ willChange: 'transform' }}
                    >
                      <motion.div
                        className="relative cursor-pointer"
                        style={{ width: NODE_SIZE }}
                        onMouseEnter={() => setHoveredSlug(branch.slug)}
                        onClick={() => { setSelectedBranch(branch); setHoveredSlug(null); }}
                        whileHover={{ scale: 1.15, y: -4 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      >
                        <AnimatePresence>
                          {isHovered && (
                            <>
                              <motion.div
                                className="absolute inset-0 rounded-full blur-lg"
                                style={{ background: branch.hex }}
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1.6, opacity: 0.4 }}
                                exit={{ scale: 0.6, opacity: 0 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                              />
                              <motion.div
                                className="absolute inset-0 rounded-full"
                                style={{ background: `radial-gradient(circle, ${branch.hex}30, transparent 70%)` }}
                                initial={{ scale: 1, opacity: 0 }}
                                animate={{ scale: 2, opacity: 0.6 }}
                                exit={{ scale: 1, opacity: 0 }}
                                transition={{ duration: 0.3, ease: 'easeOut' }}
                              />
                            </>
                          )}
                        </AnimatePresence>

                        <div className="relative w-full aspect-square">
                          {/* Pulse rings (same style as central hub) */}
                          <motion.div
                            className="absolute inset-0 rounded-full"
                            style={{ background: `${branch.hex}25` }}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
                          />
                          <motion.div
                            className="absolute inset-0 rounded-full"
                            style={{ background: `${branch.hex}18` }}
                            animate={{ scale: [1, 1.8, 1], opacity: [0.25, 0, 0.25] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
                          />

                          <motion.div
                            className="w-full h-full rounded-full flex items-center justify-center border-2 relative overflow-hidden shadow-lg"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, ${branch.hex}33, ${branch.hex}11)`,
                            borderColor: `${branch.hex}${isHovered ? 'dd' : '66'}`,
                          }}
                          animate={{
                            boxShadow: isHovered
                              ? `0 8px 32px ${branch.hex}40, 0 0 0 2px ${branch.hex}20`
                              : `0 4px 16px ${branch.hex}20`,
                          }}
                          transition={{ duration: 0.2 }}
                        >
                          <div
                            className="absolute inset-0"
                            style={{ background: `radial-gradient(circle at 60% 70%, ${branch.hex}22, transparent)` }}
                          />
                          <BranchIcon className="h-7 w-7 relative z-10" style={{ color: branch.hex }} />
                          </motion.div>
                        </div>

                        <motion.p
                          className="text-center text-xs font-semibold mt-1.5 leading-tight whitespace-pre-line"
                          animate={{ color: isHovered ? branch.hex : 'hsl(var(--foreground))' }}
                          transition={{ duration: 0.15 }}
                        >
                          {branch.label.split(' ').join('\n')}
                        </motion.p>
                      </motion.div>

                      {/* Branch hover tooltip */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            className="absolute z-50 w-52"
                            style={{
                              [nodeDeg > 90 && nodeDeg < 270 ? 'right' : 'left']: NODE_SIZE + 8,
                              [nodeDeg < 180 ? 'top' : 'bottom']: 0,
                            }}
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <div
                              className="rounded-2xl border bg-card/95 backdrop-blur-xl shadow-2xl p-4 text-left pointer-events-auto"
                              style={{ borderColor: `${branch.hex}40` }}
                            >
                              <div className="h-0.5 w-10 rounded-full mb-3" style={{ background: branch.hex }} />
                              <p className="font-bold text-sm leading-tight mb-0.5">{branch.label}</p>
                              <p className="text-xs text-muted-foreground mb-2">{branch.categories.length} tracks</p>
                              <Button
                                size="sm"
                                className="w-full h-7 text-xs gap-1"
                                style={{ background: branch.hex, color: '#fff', border: 'none' }}
                                onClick={() => { setSelectedBranch(branch); setHoveredSlug(null); }}
                              >
                                Explore <ArrowRight className="h-3 w-3" />
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Level 2: Category nodes for selected branch (orbiting reverse) ── */}
        <AnimatePresence mode="popLayout">
          {selectedBranch && (
            <motion.div
              key="sub-orbit"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, rotate: -360 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ rotate: { duration: 70, repeat: Infinity, ease: 'linear' }, opacity: { duration: 0.4 } }}
              style={{ willChange: 'transform' }}
            >
              {subCategoryNodes.map(({ cat, x, y, i }) => {
                const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                const hex = CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1';
                const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';
                const isHovered = hoveredSlug === cat.slug;
                const nodeDeg = (i / subCategoryNodes.length) * 360;

                return (
                  <motion.div
                    key={cat.slug}
                    className="absolute"
                    style={{
                      left: x - NODE_SIZE / 2,
                      top: y - NODE_SIZE / 2,
                      width: NODE_SIZE,
                      zIndex: isHovered ? 50 : 10,
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 + i * staggerDelay, type: 'spring', ...springConfig }}
                    onMouseLeave={() => setHoveredSlug(null)}
                  >
                    {/* Counter-rotate so nodes stay upright */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}
                      style={{ willChange: 'transform' }}
                    >
                      <motion.div
                        className="relative cursor-pointer"
                        style={{ width: NODE_SIZE }}
                        onMouseEnter={() => setHoveredSlug(cat.slug)}
                        onClick={() => onSelect(cat.slug)}
                        whileHover={{ scale: 1.15, y: -4 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      >
                        <AnimatePresence>
                          {isHovered && (
                            <>
                              <motion.div
                                className="absolute inset-0 rounded-full blur-lg"
                                style={{ background: hex }}
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1.6, opacity: 0.4 }}
                                exit={{ scale: 0.6, opacity: 0 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                              />
                              <motion.div
                                className="absolute inset-0 rounded-full"
                                style={{ background: `radial-gradient(circle, ${hex}30, transparent 70%)` }}
                                initial={{ scale: 1, opacity: 0 }}
                                animate={{ scale: 2, opacity: 0.6 }}
                                exit={{ scale: 1, opacity: 0 }}
                                transition={{ duration: 0.3, ease: 'easeOut' }}
                              />
                            </>
                          )}
                        </AnimatePresence>

                        <div className="relative w-full aspect-square">
                          {/* Pulse rings (same style as central hub) */}
                          <motion.div
                            className="absolute inset-0 rounded-full"
                            style={{ background: `${hex}25` }}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
                          />
                          <motion.div
                            className="absolute inset-0 rounded-full"
                            style={{ background: `${hex}18` }}
                            animate={{ scale: [1, 1.8, 1], opacity: [0.25, 0, 0.25] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
                          />

                          <motion.div
                            className="w-full h-full rounded-full flex items-center justify-center border-2 relative overflow-hidden shadow-lg"
                            style={{
                              background: `radial-gradient(circle at 35% 30%, ${hex}33, ${hex}11)`,
                              borderColor: `${hex}${isHovered ? 'dd' : '66'}`,
                            }}
                            animate={{
                              boxShadow: isHovered
                                ? `0 8px 32px ${hex}40, 0 0 0 2px ${hex}20`
                                : `0 4px 16px ${hex}20`,
                            }}
                            transition={{ duration: 0.2 }}
                          >
                            <div
                              className="absolute inset-0"
                              style={{ background: `radial-gradient(circle at 60% 70%, ${hex}22, transparent)` }}
                            />
                            <Icon className={`h-7 w-7 ${iconColor} relative z-10`} />
                          </motion.div>
                        </div>

                        <motion.p
                          className="text-center text-xs font-semibold mt-1.5 leading-tight whitespace-pre-line"
                          animate={{ color: isHovered ? hex : 'hsl(var(--foreground))' }}
                          transition={{ duration: 0.15 }}
                        >
                          {cat.name.split(' ').slice(0, 2).join('\n')}
                        </motion.p>
                      </motion.div>

                      {/* Category hover tooltip */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            className="absolute z-50 w-56"
                            style={{
                              [nodeDeg > 90 && nodeDeg < 270 ? 'right' : 'left']: NODE_SIZE + 8,
                              [nodeDeg < 180 ? 'top' : 'bottom']: 0,
                            }}
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <div
                              className="rounded-2xl border bg-card/95 backdrop-blur-xl shadow-2xl p-4 text-left pointer-events-auto"
                              style={{ borderColor: `${hex}40` }}
                            >
                              <div className="h-0.5 w-10 rounded-full mb-3" style={{ background: hex }} />
                              <p className="font-bold text-sm leading-tight mb-0.5">{cat.name}</p>
                              <p className="text-[11px] text-muted-foreground mb-2">
                                {cat.tutorName} · <span className="text-foreground/70">{cat.tutorTitle}</span>
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-3 mb-3">
                                {cat.description}
                              </p>
                              <Button
                                size="sm"
                                className="w-full h-7 text-xs gap-1"
                                style={{ background: hex, color: '#fff', border: 'none' }}
                                onClick={() => onSelect(cat.slug)}
                              >
                                Start Learning <ArrowRight className="h-3 w-3" />
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

