import { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database } from 'lucide-react';
import type { DistributionVisualizerConfig } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { MetricGauge } from './shared/MetricGauge';

// ─── DISTRIBUTION ALGORITHMS ────────────────────────────────────────────────

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash);
}

function distribute(
  items: { id: string; key: string; label?: string }[],
  nodeCount: number,
  strategy: string,
  replicationFactor: number,
) {
  const nodes: { id: number; items: typeof items; color: string }[] = [];
  const COLORS = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16',
  ];

  for (let i = 0; i < nodeCount; i++) {
    nodes.push({ id: i, items: [], color: COLORS[i % COLORS.length] });
  }

  for (const item of items) {
    let primaryNode: number;

    if (strategy === 'hash' || strategy === 'consistent-hash') {
      primaryNode = hashCode(item.key) % nodeCount;
    } else if (strategy === 'range') {
      // Range-based: distribute alphabetically
      const firstChar = item.key.charCodeAt(0);
      primaryNode = Math.floor(((firstChar - 65) / 26) * nodeCount) % nodeCount;
    } else {
      // Round-robin
      primaryNode = items.indexOf(item) % nodeCount;
    }

    // Primary + replicas
    for (let r = 0; r < replicationFactor; r++) {
      const targetNode = (primaryNode + r) % nodeCount;
      if (!nodes[targetNode].items.find((i) => i.id === item.id)) {
        nodes[targetNode].items.push(item);
      }
    }
  }

  return nodes;
}

// ─── CONSISTENT HASHING RING ────────────────────────────────────────────────

function ConsistentHashRing({
  items,
  nodeCount,
}: {
  items: { id: string; key: string; label?: string }[];
  nodeCount: number;
  replicationFactor: number;
}) {
  const RADIUS = 90;
  const CENTER = 110;
  const COLORS = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f97316',
  ];

  // Place nodes on ring
  const nodePositions = Array.from({ length: nodeCount }, (_, i) => {
    const angle = (i / nodeCount) * Math.PI * 2 - Math.PI / 2;
    return {
      id: i,
      x: CENTER + RADIUS * Math.cos(angle),
      y: CENTER + RADIUS * Math.sin(angle),
      angle,
      color: COLORS[i % COLORS.length],
    };
  });

  // Place items on ring
  const itemPositions = items.map((item) => {
    const hash = hashCode(item.key);
    const angle = ((hash % 360) / 360) * Math.PI * 2 - Math.PI / 2;
    const r = RADIUS * 0.7;
    const assignedNode = hash % nodeCount;
    return {
      ...item,
      x: CENTER + r * Math.cos(angle),
      y: CENTER + r * Math.sin(angle),
      color: COLORS[assignedNode % COLORS.length],
      nodeId: assignedNode,
    };
  });

  return (
    <svg viewBox="0 0 220 220" className="w-full max-w-[300px] mx-auto" style={{ maxHeight: 260 }}>
      {/* Ring */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.1}
        strokeWidth={2}
        strokeDasharray="4 2"
      />

      {/* Connections from items to nodes */}
      {itemPositions.map((item) => {
        const node = nodePositions[item.nodeId];
        return (
          <motion.line
            key={`link-${item.id}`}
            x1={item.x}
            y1={item.y}
            x2={node.x}
            y2={node.y}
            stroke={item.color}
            strokeOpacity={0.2}
            strokeWidth={1}
            strokeDasharray="3 3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5 }}
          />
        );
      })}

      {/* Node circles */}
      {nodePositions.map((node) => (
        <motion.g
          key={`node-${node.id}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: node.id * 0.1, type: 'spring' }}
        >
          <circle cx={node.x} cy={node.y} r={14} fill={node.color} fillOpacity={0.15} stroke={node.color} strokeWidth={2} />
          <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle" className="text-[9px] font-bold fill-foreground">
            N{node.id}
          </text>
        </motion.g>
      ))}

      {/* Item dots */}
      {itemPositions.map((item) => (
        <motion.g
          key={`item-${item.id}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + items.indexOf(items.find((i) => i.id === item.id)!) * 0.05 }}
        >
          <circle cx={item.x} cy={item.y} r={7} fill={item.color} fillOpacity={0.3} stroke={item.color} strokeWidth={1.5} />
          <text x={item.x} y={item.y + 1} textAnchor="middle" dominantBaseline="middle" className="text-[7px] font-mono fill-foreground">
            {item.label || item.key}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

interface DistributionVisualizerProps {
  config: DistributionVisualizerConfig;
}

function DistributionVisualizer({ config }: DistributionVisualizerProps) {
  const { items, controls } = config;

  const sim = useSimulation({ controls, totalSteps: 0 });

  const nodeCount = (sim.values['nodeCount'] as number) || config.nodeCount;
  const strategy = (sim.values['strategy'] as string) || config.strategy;
  const replicationFactor = (sim.values['replication'] as number) || config.replicationFactor;

  const nodes = useMemo(
    () => distribute(items, nodeCount, strategy, replicationFactor),
    [items, nodeCount, strategy, replicationFactor],
  );

  // Check for hotspots
  const avgItems = items.length / nodeCount;
  const maxItems = Math.max(...nodes.map((n) => n.items.length));
  const hasHotspot = maxItems > avgItems * 1.5;

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Metrics */}
      <div className="flex flex-wrap gap-2">
        <MetricGauge
          label="Nodes"
          value={nodeCount}
          color="#8b5cf6"
        />
        <MetricGauge
          label="Items"
          value={items.length}
          color="#3b82f6"
        />
        <MetricGauge
          label="Replicas"
          value={replicationFactor}
          color="#10b981"
        />
        <MetricGauge
          label="Balance"
          value={hasHotspot ? 'Uneven' : 'Good'}
          color={hasHotspot ? '#f59e0b' : '#10b981'}
        />
      </div>

      {/* Ring visualization for consistent hashing, grid for others */}
      <div className="bg-background/50 rounded-lg border border-border/20 p-4">
        {strategy === 'consistent-hash' ? (
          <ConsistentHashRing
            items={items}
            nodeCount={nodeCount}
            replicationFactor={replicationFactor}
          />
        ) : (
          /* Grid view */
          <div className="flex flex-wrap gap-3 justify-center">
            <AnimatePresence>
              {nodes.map((node) => (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border/30 bg-muted/10 min-w-[90px]"
                >
                  <div className="flex items-center gap-1.5">
                    <Database className="w-4 h-4" style={{ color: node.color }} />
                    <span className="text-xs font-semibold text-foreground">Node {node.id}</span>
                  </div>

                  {/* Items in this node */}
                  <div className="flex flex-wrap gap-1 justify-center">
                    {node.items.length === 0 ? (
                      <span className="text-[9px] text-muted-foreground/40">empty</span>
                    ) : (
                      node.items.map((item) => (
                        <motion.span
                          key={item.id}
                          layout
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="px-1.5 py-0.5 text-[9px] font-mono rounded-sm border"
                          style={{
                            backgroundColor: `${node.color}15`,
                            borderColor: `${node.color}30`,
                            color: node.color,
                          }}
                        >
                          {item.label || item.key}
                        </motion.span>
                      ))
                    )}
                  </div>

                  {/* Load indicator */}
                  <div className="w-full h-1 bg-border rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: node.color }}
                      animate={{
                        width: `${Math.min(100, (node.items.length / Math.max(1, avgItems * 2)) * 100)}%`,
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="text-[8px] font-mono text-muted-foreground">
                    {node.items.length} items
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Hotspot warning */}
        {hasHotspot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 p-2 bg-amber-500/10 rounded-md border border-amber-500/20 text-center"
          >
            <span className="text-[11px] text-amber-400">
              Hotspot detected! Node with {maxItems} items vs avg {Math.round(avgItems)}.
              Try more nodes or a different strategy.
            </span>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <ControlPanel
        controls={controls}
        values={sim.values}
        onChange={sim.updateValue}
      />
    </div>
  );
}

export default memo(DistributionVisualizer);
