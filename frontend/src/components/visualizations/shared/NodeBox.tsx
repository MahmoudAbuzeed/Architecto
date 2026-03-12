import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Server,
  Database,
  HardDrive,
  Layers,
  Globe,
  Shield,
  Radio,
  Activity,
  Cloud,
} from 'lucide-react';
import type { NodeType } from '../types';

const NODE_STYLES: Record<NodeType, { bg: string; border: string; text: string; icon: string }> = {
  client:       { bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   text: 'text-blue-400',   icon: 'text-blue-500' },
  service:      { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', icon: 'text-emerald-500' },
  database:     { bg: 'bg-purple-500/10',  border: 'border-purple-500/30',  text: 'text-purple-400',  icon: 'text-purple-500' },
  cache:        { bg: 'bg-amber-500/10',   border: 'border-amber-500/30',   text: 'text-amber-400',   icon: 'text-amber-500' },
  queue:        { bg: 'bg-orange-500/10',  border: 'border-orange-500/30',  text: 'text-orange-400',  icon: 'text-orange-500' },
  gateway:      { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/30',    text: 'text-cyan-400',    icon: 'text-cyan-500' },
  cdn:          { bg: 'bg-pink-500/10',    border: 'border-pink-500/30',    text: 'text-pink-400',    icon: 'text-pink-500' },
  storage:      { bg: 'bg-indigo-500/10',  border: 'border-indigo-500/30',  text: 'text-indigo-400',  icon: 'text-indigo-500' },
  loadbalancer: { bg: 'bg-teal-500/10',    border: 'border-teal-500/30',    text: 'text-teal-400',    icon: 'text-teal-500' },
  dns:          { bg: 'bg-violet-500/10',  border: 'border-violet-500/30',  text: 'text-violet-400',  icon: 'text-violet-500' },
  monitor:      { bg: 'bg-rose-500/10',    border: 'border-rose-500/30',    text: 'text-rose-400',    icon: 'text-rose-500' },
};

const NODE_ICONS: Record<NodeType, typeof Monitor> = {
  client: Monitor,
  service: Server,
  database: Database,
  cache: Layers,
  queue: Radio,
  gateway: Shield,
  cdn: Globe,
  storage: HardDrive,
  loadbalancer: Cloud,
  dns: Globe,
  monitor: Activity,
};

interface NodeBoxProps {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  /** Width of the node box */
  width?: number;
  /** Height of the node box */
  height?: number;
  /** Whether the node is highlighted/active */
  active?: boolean;
  /** Subtitle or status text */
  subtitle?: string;
  /** Pulse animation */
  pulse?: boolean;
  /** Click handler */
  onClick?: () => void;
}

export const NODE_WIDTH = 100;
export const NODE_HEIGHT = 60;

export const NodeBox = memo(function NodeBox({
  label,
  type,
  x,
  y,
  width = NODE_WIDTH,
  height = NODE_HEIGHT,
  active = false,
  subtitle,
  pulse = false,
  onClick,
}: NodeBoxProps) {
  const style = NODE_STYLES[type] || NODE_STYLES.service;
  const Icon = NODE_ICONS[type] || Server;

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className={onClick ? 'cursor-pointer' : undefined}
    >
      {/* Pulse ring for active nodes */}
      {pulse && (
        <motion.rect
          x={x - width / 2 - 4}
          y={y - height / 2 - 4}
          width={width + 8}
          height={height + 8}
          rx={12}
          className={`${style.border} fill-none`}
          strokeWidth={2}
          stroke="currentColor"
          initial={{ opacity: 0.6 }}
          animate={{ opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Main box */}
      <foreignObject
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
      >
        <div
          className={`
            w-full h-full rounded-lg border ${style.bg} ${style.border}
            flex flex-col items-center justify-center gap-0.5 px-2
            transition-all duration-200
            ${active ? 'ring-2 ring-primary/50 shadow-lg' : ''}
          `}
        >
          <Icon className={`w-4 h-4 ${style.icon}`} />
          <span className={`text-[10px] font-semibold ${style.text} truncate max-w-full`}>
            {label}
          </span>
          {subtitle && (
            <span className="text-[8px] text-muted-foreground truncate max-w-full">
              {subtitle}
            </span>
          )}
        </div>
      </foreignObject>
    </motion.g>
  );
});
