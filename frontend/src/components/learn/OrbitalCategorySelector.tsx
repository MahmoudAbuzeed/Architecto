import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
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
  Globe,
  Cloud,
  BarChart3,
  Component,
  FlaskConical,
  Layers,
  Bot,
  Network,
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
  Lock,
  ChevronDown,
} from 'lucide-react';
import type { CategoryMeta, LearnCategory, CategoryBranchResponse } from '@/types';
import {
  CATEGORY_HEX_COLORS,
  CATEGORY_ICON_COLORS,
} from '@/lib/learn-categories';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone, Brain,
  Shield, Database, Globe, Cloud, BarChart3, Component, FlaskConical,
  Layers, Bot, Network, BookOpen, GitBranch, Code2, Cpu, FileCode,
  Workflow, Gauge, Accessibility, Braces, Layout, Radio, Wind, Repeat,
  Activity, Eye, Package, Terminal, Settings, Share2, Microscope,
  MessageSquare, LineChart, Shuffle, HardDrive, Wifi, TestTube, Bug,
  CheckSquare, Wrench, ClipboardList, GraduationCap, Zap, Target,
};

interface Props {
  branches: CategoryBranchResponse[];
  categories: CategoryMeta[];
  onSelect: (cat: LearnCategory) => void;
  hubLabel?: string;
  HubIcon?: React.ElementType;
}

export function OrbitalCategorySelector({
  branches,
  categories: _categories, // eslint-disable-line @typescript-eslint/no-unused-vars
  onSelect,
  hubLabel = 'Learn Mode',
}: Props) {
  const [collapsedBranches, setCollapsedBranches] = useState<Set<string>>(new Set());

  const toggleBranch = (slug: string) => {
    setCollapsedBranches((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{hubLabel}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Pick a topic to start learning with your AI tutor
        </p>
      </motion.div>

      <div className="flex flex-col gap-6">
        {branches.map((branch, branchIdx) => {
          const BranchIcon = CATEGORY_ICONS[branch.icon] ?? BookOpen;
          const isCollapsed = collapsedBranches.has(branch.slug);

          return (
            <motion.div
              key={branch.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: branchIdx * 0.06 }}
            >
              {/* Branch header */}
              <button
                onClick={() => toggleBranch(branch.slug)}
                className="flex items-center gap-3 mb-3 group w-full text-left"
              >
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${branch.hex}18` }}
                >
                  <BranchIcon className="h-4 w-4" style={{ color: branch.hex }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-semibold" style={{ color: branch.hex }}>
                    {branch.label}
                  </h2>
                </div>
                <span className="text-xs text-muted-foreground mr-1">
                  {branch.categories.length}
                </span>
                <motion.div
                  animate={{ rotate: isCollapsed ? 0 : 180 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </motion.div>
              </button>

              {/* Category cards */}
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                      {branch.categories.map((cat, catIdx) => {
                        if (!cat) return null;
                        const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
                        const hex = CATEGORY_HEX_COLORS[cat.slug] ?? branch.hex;
                        const iconColor = CATEGORY_ICON_COLORS[cat.slug] ?? 'text-primary';

                        return (
                          <motion.button
                            key={cat.slug}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2, delay: catIdx * 0.03 }}
                            onClick={() => !cat.locked && onSelect(cat.slug as LearnCategory)}
                            disabled={cat.locked}
                            className={`relative flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                              cat.locked
                                ? 'opacity-50 cursor-not-allowed border-border bg-muted/30'
                                : 'border-border hover:border-primary/40 hover:shadow-md hover:bg-accent/30 cursor-pointer group'
                            }`}
                          >
                            <div
                              className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: `${hex}15` }}
                            >
                              {cat.locked ? (
                                <Lock className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <Icon className={`h-4 w-4 ${iconColor} group-hover:scale-110 transition-transform`} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium leading-tight group-hover:text-primary transition-colors">
                                {cat.name}
                              </p>
                              {cat.tutorName && !cat.locked && (
                                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                                  {cat.tutorName}
                                </p>
                              )}
                            </div>
                            {cat.locked && (
                              <span className="absolute top-1.5 right-1.5 text-[9px] font-semibold bg-amber-500/15 text-amber-600 px-1.5 py-0.5 rounded-full">
                                PRO
                              </span>
                            )}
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
      </div>
    </div>
  );
}
