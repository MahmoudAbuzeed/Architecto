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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CategoryMeta, LearnCategory } from '@/types';
import {
  CATEGORY_HEX_COLORS,
  CATEGORY_ICON_COLORS,
} from '@/lib/learn-categories';

// ─── Icon Map ────────────────────────────────────────────────────────────────

const CATEGORY_ICONS: Record<string, React.ElementType> = {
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
  categories,
  onSelect,
}: {
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
}) {
  return (
    <div className="px-4 pb-10 pt-4">
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 relative">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping opacity-30" />
          <GraduationCap className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Learn Mode</h1>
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
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
          const hex = CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1';
          const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';
          return (
            <motion.button
              key={cat.slug}
              variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(cat.slug)}
              className="flex items-center gap-4 p-4 rounded-2xl border border-border/60 bg-card hover:border-primary/40 hover:bg-muted/40 transition-colors text-left w-full group"
              style={{ borderLeftColor: hex, borderLeftWidth: 3 }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${hex}20` }}
              >
                <Icon className={`h-5 w-5 ${iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{cat.name}</p>
                <p className="text-xs text-muted-foreground truncate">{cat.tutorName} · {cat.tutorTitle}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </motion.button>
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

interface OrbitalProps {
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
  hubLabel?: string;
  hubSubtitle?: string;
  HubIcon?: React.ElementType;
}

export function OrbitalCategorySelector({
  categories,
  onSelect,
  hubLabel = 'Learn Mode',
  // hubSubtitle = 'Hover a track to explore · Click to start',
  HubIcon,
}: OrbitalProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return <MobileCategoryList categories={categories} onSelect={onSelect} />;
  }

  return (
    <OrbitalDesktop
      categories={categories}
      onSelect={onSelect}
      hubLabel={hubLabel}
      // hubSubtitle={hubSubtitle}
      HubIcon={HubIcon}
    />
  );
}

// ─── Desktop Orbital ─────────────────────────────────────────────────────────

function OrbitalDesktop({
  categories,
  onSelect,
  hubLabel,
  // hubSubtitle,
  HubIcon,
}: OrbitalProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [hubHovered, setHubHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState(CANVAS_SIZE_LG);
  const [radius, setRadius] = useState(ORBITAL_RADIUS_LG);

  // Adjust size on resize (width and height so it fits without page scroll)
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
  const total = categories.length;

  const nodes = categories.map((cat, i) => {
    const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return { cat, x, y, angle, i };
  });

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-4 select-none overflow-hidden">
      {/* Page heading */}
      <motion.div
        className="text-center mb-4 shrink-0"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-0">{hubLabel}</h1>
        {/* <p className="text-muted-foreground mt-1.5 text-base">
          {hubSubtitle}
        </p> */}
      </motion.div>

      {/* Orbital canvas */}
      <div
        ref={containerRef}
        className="relative shrink-0"
        style={{ width: canvasSize, height: canvasSize }}
      >
        {/* ── SVG connector lines ── */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={canvasSize}
          height={canvasSize}
        >
          <defs>
            {nodes.map(({ cat }) => (
              <radialGradient
                key={`grad-${cat.slug}`}
                id={`line-grad-${cat.slug}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1'} stopOpacity="0.6" />
                <stop offset="100%" stopColor={CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1'} stopOpacity="0.15" />
              </radialGradient>
            ))}
          </defs>

          {nodes.map(({ cat, x, y }, i) => {
            const isHovered = hoveredSlug === cat.slug;
            const isHubHovered = hubHovered;
            return (
              <motion.line
                key={cat.slug}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke={CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1'}
                strokeWidth={isHovered ? 2.5 : isHubHovered ? 1.5 : 1}
                strokeOpacity={isHovered ? 0.9 : isHubHovered ? 0.6 : 0.3}
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.6 + i * 0.05, duration: 0.6, ease: 'easeOut' }}
                style={{ transition: 'stroke-width 0.2s, stroke-opacity 0.2s' }}
              />
            );
          })}
        </svg>

        {/* ── Ambient glow rings ── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            className="absolute rounded-full border border-primary/8"
            style={{ width: radius * 2 + NODE_SIZE, height: radius * 2 + NODE_SIZE }}
            animate={{ rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute rounded-full border border-primary/5"
            style={{ width: radius * 2 + NODE_SIZE * 2.5, height: radius * 2 + NODE_SIZE * 2.5 }}
            animate={{ rotate: -360 }}
            transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* ── Central hub ── */}
        <motion.div
          className="absolute cursor-pointer"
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
          {/* Outer pulse rings */}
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
          {/* Main hub circle */}
          <motion.div
            className="relative w-full h-full rounded-full flex flex-col items-center justify-center overflow-hidden shadow-2xl"
            style={{
              background: 'radial-gradient(circle at 35% 35%, hsl(var(--primary) / 0.25), hsl(var(--primary) / 0.08))',
              border: '1.5px solid hsl(var(--primary) / 0.35)',
              backdropFilter: 'blur(12px)',
            }}
            whileHover={{ scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            {/* Inner glow */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary/20 to-transparent" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-3 rounded-full border border-dashed border-primary/20"
            />
            {HubIcon
              ? <HubIcon className="h-10 w-10 text-primary relative z-10" />
              : <GraduationCap className="h-10 w-10 text-primary relative z-10" />
            }
          </motion.div>
        </motion.div>

        {/* ── Category nodes ── */}
        {nodes.map(({ cat, x, y, i }) => {
          const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
          const hex = CATEGORY_HEX_COLORS[cat.slug] ?? '#6366f1';
          const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';
          const isHovered = hoveredSlug === cat.slug;

          // Determine which side of the circle (for tooltip positioning)
          const isRightHalf = x > cx;
          const isTopHalf = y < cy;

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
              transition={{
                delay: 0.9 + i * 0.07,
                type: 'spring',
                stiffness: 220,
                damping: 16,
              }}
              onMouseLeave={() => setHoveredSlug(null)}
            >
              {/* Node button */}
            <motion.div
              className="relative cursor-pointer"
              style={{ width: NODE_SIZE }}
              onMouseEnter={() => setHoveredSlug(cat.slug)}
              onClick={() => onSelect(cat.slug)}
              whileHover={{ scale: 1.18 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 350, damping: 18 }}
            >
                {/* Glow behind node when hovered */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      className="absolute inset-0 rounded-full blur-md"
                      style={{ background: hex, opacity: 0.35 }}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1.4, opacity: 0.35 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </AnimatePresence>

                {/* Icon circle */}
                <div
                  className="w-full aspect-square rounded-full flex items-center justify-center border-2 relative overflow-hidden shadow-lg"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${hex}33, ${hex}11)`,
                    borderColor: `${hex}${isHovered ? 'cc' : '66'}`,
                    transition: 'border-color 0.2s',
                  }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `radial-gradient(circle at 60% 70%, ${hex}22, transparent)`,
                    }}
                  />
                  <Icon className={`h-7 w-7 ${iconColor} relative z-10`} />
                </div>

                {/* Label */}
                <motion.p
                  className="text-center text-xs font-semibold mt-1.5 leading-tight"
                  animate={{ color: isHovered ? hex : 'hsl(var(--foreground))' }}
                  transition={{ duration: 0.15 }}
                >
                  {cat.name.split(' ').slice(0, 2).join('\n')}
                </motion.p>
              </motion.div>

              {/* ── Hover tooltip card ── */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    className="absolute z-50 w-56"
                    style={{
                      // Position tooltip away from center to avoid overlap
                      [isRightHalf ? 'left' : 'right']: NODE_SIZE + 8,
                      [isTopHalf ? 'top' : 'bottom']: 0,
                    }}
                    initial={{ opacity: 0, scale: 0.92, y: isTopHalf ? 6 : -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: isTopHalf ? 6 : -6 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div
                      className="rounded-2xl border bg-card/95 backdrop-blur-xl shadow-2xl p-4 text-left pointer-events-auto"
                      style={{ borderColor: `${hex}40` }}
                    >
                      {/* Color stripe at top */}
                      <div
                        className="h-0.5 w-10 rounded-full mb-3"
                        style={{ background: hex }}
                      />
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
          );
        })}
      </div>
    </div>
  );
}
