import { memo, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { FlowSimulatorConfig, VizEdge, VizNode } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { AnimationControls } from './controls/AnimationControls';
import { AnimatedPacket } from './shared/AnimatedPacket';
import { NodeBox, NODE_WIDTH, NODE_HEIGHT } from './shared/NodeBox';

// ─── LAYOUT HELPERS ─────────────────────────────────────────────────────────

const GRID_X = 160;
const GRID_Y = 120;
const PADDING = 60;

function layoutNodes(nodes: VizNode[]) {
  return nodes.map((n) => ({
    ...n,
    px: PADDING + n.x * GRID_X + NODE_WIDTH / 2,
    py: PADDING + n.y * GRID_Y + NODE_HEIGHT / 2,
  }));
}

function getNodeCenter(nodes: ReturnType<typeof layoutNodes>, id: string) {
  const node = nodes.find((n) => n.id === id);
  return node ? { x: node.px, y: node.py } : { x: 0, y: 0 };
}

function computeViewBox(nodes: ReturnType<typeof layoutNodes>) {
  if (nodes.length === 0) return '0 0 400 200';
  const xs = nodes.map((n) => n.px);
  const ys = nodes.map((n) => n.py);
  const minX = Math.min(...xs) - PADDING;
  const maxX = Math.max(...xs) + PADDING;
  const minY = Math.min(...ys) - PADDING;
  const maxY = Math.max(...ys) + PADDING;
  return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;
}

// ─── COMPONENT ──────────────────────────────────────────────────────────────

interface FlowSimulatorProps {
  config: FlowSimulatorConfig;
}

function FlowSimulator({ config }: FlowSimulatorProps) {
  const { nodes: rawNodes, edges: rawEdges, controls, variants, packetColor } = config;

  // Resolve active edges based on current control values + variants
  const sim = useSimulation({
    controls,
    totalSteps: rawEdges.length,
    autoPlay: true,
    tickInterval: 1000,
    loop: true,
  });

  const resolvedEdges = useMemo(() => {
    let activeEdges: VizEdge[] = [...rawEdges];

    // Apply variants based on toggle/select values
    if (variants) {
      for (const [controlId, variantMap] of Object.entries(variants)) {
        const val = String(sim.values[controlId]);
        const variant = variantMap[val];
        if (variant?.edges) {
          activeEdges = [...activeEdges, ...variant.edges];
        }
      }
    }

    return activeEdges.sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
  }, [rawEdges, variants, sim.values]);

  const resolvedNodes = useMemo(() => {
    let activeNodes: VizNode[] = [...rawNodes];

    if (variants) {
      for (const [controlId, variantMap] of Object.entries(variants)) {
        const val = String(sim.values[controlId]);
        const variant = variantMap[val];
        if (variant?.nodes) {
          // Merge variant nodes (add new or override existing)
          const nodeMap = new Map(activeNodes.map((n) => [n.id, n]));
          for (const vn of variant.nodes) {
            nodeMap.set(vn.id, vn);
          }
          activeNodes = Array.from(nodeMap.values());
        }
      }
    }

    return layoutNodes(activeNodes);
  }, [rawNodes, variants, sim.values]);

  const viewBox = useMemo(() => computeViewBox(resolvedNodes), [resolvedNodes]);

  const speedMultiplier = useMemo(() => {
    const speedControl = controls.find((c) => c.id === 'speed');
    return speedControl ? (sim.values['speed'] as number) || 1 : 1;
  }, [controls, sim.values]);

  const handleAction = useCallback(
    (action: string) => {
      if (action === 'reset') sim.reset();
    },
    [sim],
  );

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden rounded-lg bg-background/50 border border-border/20">
        <svg
          viewBox={viewBox}
          className="w-full"
          style={{ minHeight: 200, maxHeight: 400 }}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Static edge lines */}
          {resolvedEdges.map((edge, i) => {
            const from = getNodeCenter(resolvedNodes, edge.from);
            const to = getNodeCenter(resolvedNodes, edge.to);
            return (
              <line
                key={`edge-${i}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="currentColor"
                strokeOpacity={0.08}
                strokeWidth={1.5}
                strokeDasharray={edge.style === 'dashed' ? '6 4' : edge.style === 'dotted' ? '2 4' : undefined}
              />
            );
          })}

          {/* Animated packets for current step */}
          <AnimatePresence>
            {resolvedEdges.map((edge, i) => {
              const stepIdx = (edge.step ?? i + 1) - 1;
              const isActive = stepIdx === sim.state.currentStep;
              if (!isActive) return null;

              const from = getNodeCenter(resolvedNodes, edge.from);
              const to = getNodeCenter(resolvedNodes, edge.to);

              return (
                <AnimatedPacket
                  key={`packet-${i}-${sim.state.tick}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  duration={0.8 / speedMultiplier}
                  color={edge.color || packetColor || '#8b5cf6'}
                  label={edge.label}
                  active
                  size={5}
                />
              );
            })}
          </AnimatePresence>

          {/* Nodes */}
          {resolvedNodes.map((node) => {
            // Highlight node if it's the source or target of current step
            const currentEdge = resolvedEdges.find(
              (e) => ((e.step ?? 0) - 1) === sim.state.currentStep,
            );
            const isActive =
              currentEdge?.from === node.id || currentEdge?.to === node.id;

            return (
              <NodeBox
                key={node.id}
                id={node.id}
                label={node.label}
                type={node.type}
                x={node.px}
                y={node.py}
                active={isActive}
                pulse={isActive}
              />
            );
          })}
        </svg>
      </div>

      {/* Animation Controls */}
      <AnimationControls
        state={sim.state}
        onTogglePlay={sim.togglePlay}
        onStepForward={sim.stepForward}
        onStepBackward={sim.stepBackward}
        onReset={sim.reset}
        onSpeedChange={sim.setSpeed}
      />

      {/* Parameter Controls */}
      {controls.length > 0 && (
        <ControlPanel
          controls={controls.filter((c) => c.id !== 'speed')}
          values={sim.values}
          onChange={sim.updateValue}
          onAction={handleAction}
        />
      )}
    </div>
  );
}

export default memo(FlowSimulator);
