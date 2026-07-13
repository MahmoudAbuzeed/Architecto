import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BookOpen, Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone,
  Brain, Shield, Database, Globe, Cloud, BarChart3, Component, FlaskConical,
  Layers, Bot, Network, GitBranch, Code2, Cpu, FileCode, Workflow, Gauge,
  Accessibility, Braces, Layout, Radio, Wind, Repeat, Activity, Eye,
  Package, Terminal, Settings, Share2, Microscope, MessageSquare, LineChart,
  Shuffle, HardDrive, Wifi, TestTube, Bug, CheckSquare, Wrench, ClipboardList,
  GraduationCap, Zap, Target, Lock, ChevronLeft, ChevronRight, CalendarDays, ArrowRight,
} from 'lucide-react';
import { CATEGORY_HEX_COLORS, CATEGORY_ICON_COLORS } from '@/lib/learn-categories';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { GradientText } from '@/components/animations/GradientText';
import { useDragScroll } from '@/hooks/useDragScroll';
import type { LearnCategory, CategoryBranchResponse } from '@/types';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone, Brain,
  Shield, Database, Globe, Cloud, BarChart3, Component, FlaskConical,
  Layers, Bot, Network, BookOpen, GitBranch, Code2, Cpu, FileCode,
  Workflow, Gauge, Accessibility, Braces, Layout, Radio, Wind, Repeat,
  Activity, Eye, Package, Terminal, Settings, Share2, Microscope,
  MessageSquare, LineChart, Shuffle, HardDrive, Wifi, TestTube, Bug,
  CheckSquare, Wrench, ClipboardList, GraduationCap, Zap, Target,
};

interface BranchGalleryProps {
  branches: CategoryBranchResponse[];
  onSelect: (cat: LearnCategory) => void;
  title?: string;
  subtitle?: string;
  showCalendarLink?: boolean;
  /** Branch to open first (e.g. the user's chosen track) — falls back to the first branch. */
  initialBranch?: string;
}

export function BranchGallery({
  branches,
  onSelect,
  title = 'Academy',
  subtitle = 'Choose your discipline and start learning with an AI tutor',
  showCalendarLink = true,
  initialBranch,
}: BranchGalleryProps) {
  const [activeBranch, setActiveBranch] = useState<string>(
    (initialBranch && branches.some((b) => b.slug === initialBranch)
      ? initialBranch
      : branches[0]?.slug) ?? '',
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  useDragScroll(scrollRef);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const currentBranch = branches.find((b) => b.slug === activeBranch) ?? branches[0];

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll]);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' });
  };

  return (
    <div className="learn-page min-h-[calc(100vh-4rem)]">
      {/* Hero header */}
      <div className="relative overflow-hidden px-4">
        {/* Decorative gradient mesh */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-[0.05]"
            style={{ background: currentBranch?.hex || '#8b5cf6' }}
          />
          <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] rounded-full blur-[100px] opacity-[0.04] bg-sky-500" />
        </div>

        <div className="relative max-w-6xl mx-auto pt-12 pb-6 sm:pt-16 sm:pb-8">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-1.5">
                  <GradientText>{title}</GradientText>
                </h1>
                <p className="text-muted-foreground text-sm max-w-md">
                  {subtitle}
                </p>
              </div>
              {showCalendarLink && (
                <Link
                  to="/learn/calendar"
                  className="group relative inline-flex items-center gap-3 rounded-2xl border border-indigo-200/70 dark:border-indigo-800/60 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/70 dark:from-zinc-900 dark:via-indigo-950/40 dark:to-violet-950/40 px-4 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-sm">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
                      Your rhythm
                    </span>
                    <span className="text-sm font-semibold">Open learning calendar</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-indigo-500 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Branch navigation */}
      <div className="sticky top-0 z-30 bg-background/70 backdrop-blur-2xl border-b border-border/20">
        <div className="max-w-6xl mx-auto relative">
          {/* Scroll fade hints */}
          {canScrollLeft && (
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-background/90 to-transparent z-10 pointer-events-none" />
          )}
          {canScrollRight && (
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background/90 to-transparent z-10 pointer-events-none" />
          )}

          {/* Scroll buttons */}
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-1 top-1/2 -translate-y-1/2 z-20 h-7 w-7 rounded-full bg-background/90 border border-border/40 shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          )}
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-1 top-1/2 -translate-y-1/2 z-20 h-7 w-7 rounded-full bg-background/90 border border-border/40 shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Tab strip */}
          <div
            ref={scrollRef}
            className="flex items-end gap-0 px-4 overflow-x-auto scrollbar-hide snap-x snap-proximity"
          >
            {branches.map((branch, i) => {
              const BranchIcon = CATEGORY_ICONS[branch.icon] ?? BookOpen;
              const isActive = activeBranch === branch.slug;

              return (
                <motion.button
                  key={branch.slug}
                  onClick={() => setActiveBranch(branch.slug)}
                  className="relative flex items-center gap-2 px-4 py-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 snap-start transition-colors duration-200"
                  style={{ color: isActive ? branch.hex : undefined }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <BranchIcon className={`h-3.5 w-3.5 transition-opacity duration-200 ${isActive ? 'opacity-100' : 'opacity-40'}`} />
                  <span className={isActive ? '' : 'text-muted-foreground hover:text-foreground/80'}>{branch.label}</span>
                  <span
                    className="text-[10px] font-normal leading-none rounded-full px-1.5 py-0.5 tabular-nums"
                    style={isActive ? { background: `${branch.hex}15`, color: branch.hex } : undefined}
                  >
                    {!isActive && <span className="text-muted-foreground/40">{branch.categories.length}</span>}
                    {isActive && branch.categories.length}
                  </span>

                  {/* Active underline */}
                  {isActive && (
                    <motion.div
                      layoutId="branch-underline"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full"
                      style={{ background: branch.hex }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category cards grid */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Branch description bar */}
        <AnimatePresence mode="wait">
          {currentBranch && (
            <motion.div
              key={`desc-${currentBranch.slug}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-3 mb-6"
            >
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${currentBranch.hex}12` }}
              >
                {(() => {
                  const Icon = CATEGORY_ICONS[currentBranch.icon] ?? BookOpen;
                  return <Icon className="h-4 w-4" style={{ color: currentBranch.hex }} />;
                })()}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold" style={{ color: currentBranch.hex }}>{currentBranch.label}</h2>
                <p className="text-[11px] text-muted-foreground/60">
                  {currentBranch.categories.length} {currentBranch.categories.length === 1 ? 'category' : 'categories'} available
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {currentBranch && (
            <motion.div
              key={currentBranch.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              {currentBranch.categories.map((cat, catIdx) => {
                if (!cat) return null;
                const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                const hex = CATEGORY_HEX_COLORS[cat.slug] ?? currentBranch.hex;
                const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';

                return (
                  <TiltCard key={cat.slug} className="h-full" disabled={cat.locked} max={5}>
                  <motion.button
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: catIdx * 0.035 }}
                    onClick={() => !cat.locked && onSelect(cat.slug as LearnCategory)}
                    disabled={cat.locked}
                    className={`relative flex h-full w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 group overflow-hidden ${
                      cat.locked
                        ? 'opacity-45 cursor-not-allowed border-border bg-muted/20'
                        : 'border-border/50 hover:border-transparent cursor-pointer'
                    }`}
                    whileHover={
                      cat.locked
                        ? undefined
                        : { boxShadow: `0 8px 30px ${hex}15, 0 2px 8px ${hex}10` }
                    }
                    whileTap={cat.locked ? undefined : { scale: 0.98 }}
                  >
                    {/* Top gradient strip */}
                    {!cat.locked && (
                      <div
                        className="absolute top-0 left-0 right-0 h-[3px] opacity-0 group-hover:opacity-80 transition-opacity duration-300"
                        style={{ background: `linear-gradient(90deg, ${hex}, ${hex}60)` }}
                      />
                    )}

                    {/* Cursor-following glow */}
                    {!cat.locked && <SpotlightOverlay color={`${hex}2e`} />}

                    {/* Icon */}
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                      style={{ background: `${hex}12` }}
                    >
                      {cat.locked ? (
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Icon className={`h-6 w-6 ${iconColor}`} />
                      )}
                    </div>

                    {/* Text */}
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-sm font-semibold leading-tight group-hover:text-foreground transition-colors">
                        {cat.name}
                      </p>
                      {cat.tutorName && !cat.locked && (
                        <p className="text-[11px] text-muted-foreground mt-1 truncate">
                          with {cat.tutorName}
                        </p>
                      )}
                      {cat.description && !cat.locked && (
                        <p className="text-[11px] text-muted-foreground/60 mt-0.5 line-clamp-1">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    {/* PRO badge */}
                    {cat.locked && (
                      <span className="absolute top-2 right-2 text-[9px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500 px-2 py-0.5 rounded-full">
                        Pro
                      </span>
                    )}
                  </motion.button>
                  </TiltCard>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
