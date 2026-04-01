import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import type { TimelineSequencerConfig, TimelineStep } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { AnimationControls } from './controls/AnimationControls';
// Actor color lookup by node type
const ACTOR_COLORS: Record<string, string> = {
  client: '#3b82f6',
  service: '#10b981',
  database: '#8b5cf6',
  cache: '#f59e0b',
  queue: '#f97316',
  gateway: '#06b6d4',
  cdn: '#ec4899',
  storage: '#6366f1',
  loadbalancer: '#14b8a6',
  dns: '#7c3aed',
  monitor: '#f43f5e',
};

// ─── COMPONENT ──────────────────────────────────────────────────────────────

interface TimelineSequencerProps {
  config: TimelineSequencerConfig;
}

function TimelineSequencer({ config }: TimelineSequencerProps) {
  const { actors, steps: baseSteps, failureScenarios, controls } = config;

  const sim = useSimulation({
    controls,
    totalSteps: baseSteps.length,
    autoPlay: true,
    tickInterval: 1200,
    loop: false,
  });

  const activeFailure = (sim.values['failure'] as string) || '';

  // Resolve steps (inject failure + recovery if applicable)
  const steps = useMemo(() => {
    if (!activeFailure || !failureScenarios) return baseSteps;

    const scenario = failureScenarios.find((s) => s.id === activeFailure);
    if (!scenario) return baseSteps;

    const before = baseSteps.slice(0, scenario.failAtStep);
    const failStep: TimelineStep = {
      ...baseSteps[scenario.failAtStep],
      failure: true,
      note: `FAILURE: ${scenario.label}`,
    };
    return [...before, failStep, ...scenario.recoverySteps];
  }, [baseSteps, activeFailure, failureScenarios]);

  // Update total steps when resolved steps change
  useMemo(() => {
    sim.setTotalSteps(steps.length);
  }, [steps.length, sim]);

  const ACTOR_WIDTH = 80;
  const STEP_HEIGHT = 50;
  const HEADER_HEIGHT = 50;
  const PADDING = 20;
  const totalWidth = actors.length * ACTOR_WIDTH + PADDING * 2;
  const totalHeight = HEADER_HEIGHT + steps.length * STEP_HEIGHT + PADDING * 2;

  // Actor X positions
  const actorX = (actorId: string) => {
    const idx = actors.findIndex((a) => a.id === actorId);
    return PADDING + idx * ACTOR_WIDTH + ACTOR_WIDTH / 2;
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Sequence diagram */}
      <div className="relative w-full overflow-x-auto rounded-lg bg-background/50 border border-border/20">
        <svg
          viewBox={`0 0 ${totalWidth} ${totalHeight}`}
          className="w-full"
          style={{ minHeight: 200, maxHeight: 500 }}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Actor headers */}
          {actors.map((actor) => {
            const x = actorX(actor.id);
            const color = ACTOR_COLORS[actor.type] || '#6b7280';

            return (
              <g key={actor.id}>
                {/* Lifeline */}
                <line
                  x1={x}
                  y1={HEADER_HEIGHT}
                  x2={x}
                  y2={totalHeight - PADDING}
                  stroke={color}
                  strokeOpacity={0.15}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />

                {/* Actor box */}
                <foreignObject
                  x={x - ACTOR_WIDTH / 2 + 5}
                  y={PADDING / 2}
                  width={ACTOR_WIDTH - 10}
                  height={35}
                >
                  <div
                    className="w-full h-full rounded-md border flex items-center justify-center"
                    style={{
                      backgroundColor: `${color}15`,
                      borderColor: `${color}40`,
                    }}
                  >
                    <span
                      className="text-[10px] font-semibold truncate px-1"
                      style={{ color }}
                    >
                      {actor.label}
                    </span>
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* Steps */}
          {steps.map((step, i) => {
            const isPast = i < sim.state.currentStep;
            const isCurrent = i === sim.state.currentStep;
            const isFuture = i > sim.state.currentStep;

            const fromX = actorX(step.from);
            const toX = actorX(step.to);
            const y = HEADER_HEIGHT + i * STEP_HEIGHT + STEP_HEIGHT / 2;
            const isReverse = toX < fromX;
            const midX = (fromX + toX) / 2;
            const color = step.failure ? '#ef4444' : step.color || ACTOR_COLORS[actors.find((a) => a.id === step.from)?.type || 'service'] || '#6b7280';

            const opacity = isFuture ? 0.15 : isPast ? 0.5 : 1;

            return (
              <motion.g
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity }}
                transition={{ duration: 0.3 }}
              >
                {/* Arrow line */}
                <line
                  x1={fromX}
                  y1={y}
                  x2={toX}
                  y2={y}
                  stroke={color}
                  strokeWidth={isCurrent ? 2.5 : 1.5}
                  strokeDasharray={step.style === 'dashed' ? '6 4' : step.style === 'dotted' ? '2 4' : undefined}
                />

                {/* Arrowhead */}
                <polygon
                  points={
                    isReverse
                      ? `${toX},${y} ${toX + 8},${y - 4} ${toX + 8},${y + 4}`
                      : `${toX},${y} ${toX - 8},${y - 4} ${toX - 8},${y + 4}`
                  }
                  fill={color}
                />

                {/* Label */}
                <text
                  x={midX}
                  y={y - 8}
                  textAnchor="middle"
                  className={`text-[9px] font-medium ${isCurrent ? 'fill-foreground' : 'fill-muted-foreground'}`}
                >
                  {step.label}
                </text>

                {/* Step number */}
                {isCurrent && (
                  <motion.circle
                    cx={fromX}
                    cy={y}
                    r={4}
                    fill={color}
                    initial={{ scale: 0 }}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                )}

                {/* Failure indicator */}
                {step.failure && (
                  <foreignObject x={midX - 10} y={y + 4} width={20} height={20}>
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                  </foreignObject>
                )}

                {/* Note */}
                {step.note && isCurrent && (
                  <foreignObject
                    x={Math.max(fromX, toX) + 8}
                    y={y - 12}
                    width={120}
                    height={24}
                  >
                    <div className="px-1.5 py-0.5 bg-muted/50 rounded text-[8px] text-muted-foreground border border-border/30 truncate">
                      {step.note}
                    </div>
                  </foreignObject>
                )}
              </motion.g>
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

export default memo(TimelineSequencer);
