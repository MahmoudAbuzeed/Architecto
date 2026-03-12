import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeftRight } from 'lucide-react';
import type { ComparisonViewConfig, ComparisonSide } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { NodeBox, NODE_WIDTH, NODE_HEIGHT } from './shared/NodeBox';

// ─── MINI DIAGRAM RENDERER ─────────────────────────────────────────────────

const GRID_X = 130;
const GRID_Y = 100;
const PAD = 50;

function MiniDiagram({ side, active }: { side: ComparisonSide; active: boolean }) {
  const nodes = side.nodes.map((n) => ({
    ...n,
    px: PAD + n.x * GRID_X + NODE_WIDTH / 2,
    py: PAD + n.y * GRID_Y + NODE_HEIGHT / 2,
  }));

  const xs = nodes.map((n) => n.px);
  const ys = nodes.map((n) => n.py);
  const minX = Math.min(...xs, PAD) - PAD;
  const maxX = Math.max(...xs, PAD) + PAD;
  const minY = Math.min(...ys, PAD) - PAD;
  const maxY = Math.max(...ys, PAD) + PAD;
  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  return (
    <div
      className={`flex-1 min-w-[200px] rounded-lg border transition-all duration-300 ${
        active ? 'border-primary/40 bg-primary/5 shadow-md' : 'border-border/30 bg-muted/10'
      }`}
    >
      {/* Side label */}
      <div
        className={`px-3 py-2 border-b text-center transition-colors ${
          active ? 'border-primary/20 bg-primary/10' : 'border-border/20 bg-muted/20'
        }`}
      >
        <span
          className={`text-xs font-semibold ${
            active ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          {side.label}
        </span>
      </div>

      {/* Diagram */}
      <svg
        viewBox={viewBox}
        className="w-full"
        style={{ minHeight: 160, maxHeight: 280 }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Edges */}
        {side.edges.map((edge, i) => {
          const from = nodes.find((n) => n.id === edge.from);
          const to = nodes.find((n) => n.id === edge.to);
          if (!from || !to) return null;

          return (
            <g key={`edge-${i}`}>
              <line
                x1={from.px}
                y1={from.py}
                x2={to.px}
                y2={to.py}
                stroke="currentColor"
                strokeOpacity={active ? 0.2 : 0.1}
                strokeWidth={1.5}
                strokeDasharray={edge.style === 'dashed' ? '6 4' : undefined}
              />
              {edge.label && (
                <text
                  x={(from.px + to.px) / 2}
                  y={(from.py + to.py) / 2 - 8}
                  textAnchor="middle"
                  className="text-[8px] fill-muted-foreground"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => (
          <NodeBox
            key={node.id}
            id={node.id}
            label={node.label}
            type={node.type}
            x={node.px}
            y={node.py}
            width={90}
            height={52}
          />
        ))}
      </svg>

      {/* Metrics */}
      {side.metrics && side.metrics.length > 0 && (
        <div className="px-3 py-2 border-t border-border/20">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {side.metrics.map((m, i) => (
              <div key={i} className="flex items-center gap-1">
                <span className="text-[10px] text-muted-foreground">{m.label}:</span>
                <span className="text-[10px] font-mono font-semibold text-foreground">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Highlights */}
      {side.highlights && side.highlights.length > 0 && (
        <div className="px-3 py-2 border-t border-border/20">
          <ul className="space-y-0.5">
            {side.highlights.map((h, i) => (
              <li key={i} className="text-[10px] text-muted-foreground flex items-start gap-1">
                <span className={active ? 'text-primary' : 'text-muted-foreground/50'}>•</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

interface ComparisonViewProps {
  config: ComparisonViewConfig;
}

function ComparisonView({ config }: ComparisonViewProps) {
  const { left, right, controls } = config;
  const [activeSide, setActiveSide] = useState<'left' | 'right' | 'both'>('both');

  const sim = useSimulation({ controls, totalSteps: 0 });

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Side toggle */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setActiveSide('left')}
          className={`px-3 py-1 text-xs rounded-md transition-colors ${
            activeSide === 'left'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          {left.label}
        </button>
        <button
          onClick={() => setActiveSide('both')}
          className={`p-1.5 rounded-md transition-colors ${
            activeSide === 'both'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setActiveSide('right')}
          className={`px-3 py-1 text-xs rounded-md transition-colors ${
            activeSide === 'right'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          {right.label}
        </button>
      </div>

      {/* Side-by-side diagrams */}
      <div className="flex flex-col sm:flex-row gap-3">
        <AnimatePresence mode="wait">
          {(activeSide === 'left' || activeSide === 'both') && (
            <motion.div
              key="left"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex-1"
            >
              <MiniDiagram side={left} active={activeSide === 'left' || activeSide === 'both'} />
            </motion.div>
          )}
          {(activeSide === 'right' || activeSide === 'both') && (
            <motion.div
              key="right"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex-1"
            >
              <MiniDiagram side={right} active={activeSide === 'right' || activeSide === 'both'} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      {controls.length > 0 && (
        <ControlPanel
          controls={controls}
          values={sim.values}
          onChange={sim.updateValue}
        />
      )}
    </div>
  );
}

export default memo(ComparisonView);
