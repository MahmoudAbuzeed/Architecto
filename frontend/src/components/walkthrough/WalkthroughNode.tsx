import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { motion } from 'framer-motion';
import { getPaletteForGroup } from './walkthroughPalettes';

interface WalkthroughNodeData {
  label: string;
  group?: string;
  highlighted: boolean;
}

function WalkthroughNodeInner({ data }: NodeProps) {
  const { label, group, highlighted } = data as unknown as WalkthroughNodeData;
  const palette = getPaletteForGroup(group);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.72, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="relative"
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-2"
        style={{
          background: 'var(--card)',
          borderColor: palette.accent,
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-2"
        style={{
          background: 'var(--card)',
          borderColor: palette.accent,
        }}
      />

      {/* Breathing halo behind the highlighted node */}
      {highlighted && (
        <motion.div
          aria-hidden
          className="absolute -inset-2 rounded-[18px]"
          style={{
            background: `radial-gradient(ellipse at center, ${palette.glow}, transparent 70%)`,
          }}
          animate={{ opacity: [0.45, 0.95, 0.45], scale: [0.96, 1.02, 0.96] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* The actual card */}
      <motion.div
        className="relative flex items-center gap-2.5 rounded-xl px-3 py-2 shadow-sm"
        animate={
          highlighted
            ? {
                boxShadow: [
                  `0 0 0 0 ${palette.glow}, 0 2px 8px ${palette.glow}`,
                  `0 0 0 6px ${palette.glow}, 0 4px 16px ${palette.glow}`,
                  `0 0 0 0 ${palette.glow}, 0 2px 8px ${palette.glow}`,
                ],
                scale: [1, 1.015, 1],
              }
            : {
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                scale: 1,
              }
        }
        transition={
          highlighted
            ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
        style={{
          background: highlighted ? palette.tintedBg : 'var(--card)',
          border: `${highlighted ? 2 : 1}px solid ${highlighted ? palette.accent : 'var(--border)'}`,
          color: 'var(--card-foreground)',
          minWidth: 140,
          maxWidth: 200,
        }}
      >
        {/* Left accent bar */}
        <div
          className="h-8 w-[3px] shrink-0 rounded-full"
          style={{
            background: `linear-gradient(to bottom, ${palette.accent} 0%, ${palette.accentSoft} 100%)`,
            boxShadow: highlighted ? `0 0 12px ${palette.accent}` : 'none',
          }}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[12px] font-semibold leading-tight">
            {label}
          </span>
          {group && (
            <span
              className="truncate text-[9px] font-medium uppercase tracking-[0.12em] opacity-80"
              style={{ color: palette.accent }}
            >
              {group}
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export const WalkthroughNode = memo(WalkthroughNodeInner);
