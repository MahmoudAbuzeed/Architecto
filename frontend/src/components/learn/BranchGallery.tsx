import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone,
  Brain, Shield, Database, Globe, Cloud, BarChart3, Component, FlaskConical,
  Layers, Bot, Network, GitBranch, Code2, Cpu, FileCode, Workflow, Gauge,
  Accessibility, Braces, Layout, Radio, Wind, Repeat, Activity, Eye,
  Package, Terminal, Settings, Share2, Microscope, MessageSquare, LineChart,
  Shuffle, HardDrive, Wifi, TestTube, Bug, CheckSquare, Wrench, ClipboardList,
  GraduationCap, Zap, Target, Lock,
} from 'lucide-react';
import { CATEGORY_HEX_COLORS, CATEGORY_ICON_COLORS } from '@/lib/learn-categories';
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
}

export function BranchGallery({ branches, onSelect }: BranchGalleryProps) {
  const [activeBranch, setActiveBranch] = useState<string>(branches[0]?.slug ?? '');
  const tabsRef = useRef<HTMLDivElement>(null);

  const currentBranch = branches.find((b) => b.slug === activeBranch) ?? branches[0];

  return (
    <div className="learn-page min-h-[calc(100vh-4rem)]">
      {/* Hero header with gradient mesh */}
      <div className="relative overflow-hidden pt-12 pb-8 sm:pt-16 sm:pb-10 px-4">
        {/* Decorative gradient mesh background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-[0.06] bg-violet-500" />
          <div className="absolute top-1/3 right-1/4 w-[350px] h-[350px] rounded-full blur-[100px] opacity-[0.05] bg-sky-500" />
          <div className="absolute bottom-0 left-1/2 w-[300px] h-[300px] rounded-full blur-[100px] opacity-[0.04] bg-emerald-500" />
        </div>

        <div className="relative max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-2">
              Academy
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-md">
              Choose your discipline and start learning with an AI tutor
            </p>
          </motion.div>
        </div>
      </div>

      {/* Branch tabs — horizontal scroll */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/30">
        <div className="max-w-5xl mx-auto px-4">
          <div
            ref={tabsRef}
            className="flex items-center gap-1 py-2 overflow-x-auto scrollbar-hide"
          >
            {branches.map((branch, i) => {
              const BranchIcon = CATEGORY_ICONS[branch.icon] ?? BookOpen;
              const isActive = activeBranch === branch.slug;

              return (
                <motion.button
                  key={branch.slug}
                  onClick={() => setActiveBranch(branch.slug)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? 'text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/40'
                  }`}
                  style={
                    isActive
                      ? { background: `${branch.hex}18`, color: branch.hex, borderBottom: `2px solid ${branch.hex}` }
                      : undefined
                  }
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <BranchIcon className="h-3.5 w-3.5" />
                  {branch.label}
                  <span className="text-[10px] opacity-60">{branch.categories.length}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category cards grid */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {currentBranch && (
            <motion.div
              key={currentBranch.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              {currentBranch.categories.map((cat, catIdx) => {
                if (!cat) return null;
                const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                const hex = CATEGORY_HEX_COLORS[cat.slug] ?? currentBranch.hex;
                const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';

                return (
                  <motion.button
                    key={cat.slug}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: catIdx * 0.04 }}
                    onClick={() => !cat.locked && onSelect(cat.slug as LearnCategory)}
                    disabled={cat.locked}
                    className={`relative flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 group overflow-hidden ${
                      cat.locked
                        ? 'opacity-45 cursor-not-allowed border-border bg-muted/20'
                        : 'border-border/50 hover:border-transparent cursor-pointer'
                    }`}
                    whileHover={
                      cat.locked
                        ? undefined
                        : { y: -4, boxShadow: `0 8px 30px ${hex}15, 0 2px 8px ${hex}10` }
                    }
                    whileTap={cat.locked ? undefined : { scale: 0.98 }}
                  >
                    {/* Top gradient strip */}
                    {!cat.locked && (
                      <div
                        className="absolute top-0 left-0 right-0 h-[3px] opacity-60 group-hover:opacity-100 transition-opacity"
                        style={{ background: `linear-gradient(90deg, ${hex}, ${hex}60)` }}
                      />
                    )}

                    {/* Icon */}
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                      style={{ background: `${hex}15` }}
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
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
