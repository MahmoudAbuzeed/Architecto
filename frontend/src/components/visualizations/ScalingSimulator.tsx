import { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Zap, AlertTriangle } from 'lucide-react';
import type { ScalingSimulatorConfig } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { MetricGauge } from './shared/MetricGauge';

// ─── SIMULATION LOGIC ───────────────────────────────────────────────────────

function computeMetrics(
  rps: number,
  serverCount: number,
  serverCapacity: number,
  algorithm: string,
) {
  const totalCapacity = serverCount * serverCapacity;
  const utilization = Math.min(100, (rps / totalCapacity) * 100);
  const isOverloaded = rps > totalCapacity;
  const droppedRequests = isOverloaded ? rps - totalCapacity : 0;
  const avgLatency = isOverloaded
    ? 500 + (rps - totalCapacity) * 2
    : 20 + (utilization / 100) * 80;
  const throughput = Math.min(rps, totalCapacity);

  // Per-server load distribution
  const perServer: number[] = [];
  for (let i = 0; i < serverCount; i++) {
    if (algorithm === 'round-robin') {
      perServer.push(Math.min(serverCapacity, Math.ceil(rps / serverCount)));
    } else if (algorithm === 'least-connections') {
      // More balanced
      const base = Math.floor(rps / serverCount);
      const extra = i < (rps % serverCount) ? 1 : 0;
      perServer.push(Math.min(serverCapacity, base + extra));
    } else if (algorithm === 'weighted') {
      // First servers get more
      const weight = (serverCount - i) / ((serverCount * (serverCount + 1)) / 2);
      perServer.push(Math.min(serverCapacity, Math.round(rps * weight)));
    } else {
      perServer.push(Math.min(serverCapacity, Math.ceil(rps / serverCount)));
    }
  }

  return { utilization, isOverloaded, droppedRequests, avgLatency, throughput, perServer };
}

// ─── COMPONENT ──────────────────────────────────────────────────────────────

interface ScalingSimulatorProps {
  config: ScalingSimulatorConfig;
}

function ScalingSimulator({ config }: ScalingSimulatorProps) {
  const { servers, maxServers, algorithm: defaultAlgorithm, controls } = config;

  const sim = useSimulation({ controls, totalSteps: 0 });

  const rps = (sim.values['rps'] as number) || 100;
  const serverCount = (sim.values['servers'] as number) || servers.length;
  const alg = (sim.values['algorithm'] as string) || defaultAlgorithm;
  const serverCapacity = servers[0]?.capacity || 100;

  const metrics = useMemo(
    () => computeMetrics(rps, serverCount, serverCapacity, alg),
    [rps, serverCount, serverCapacity, alg],
  );

  const activeServers = useMemo(() => {
    const result = [];
    for (let i = 0; i < serverCount && i < maxServers; i++) {
      result.push({
        id: `server-${i}`,
        label: servers[i]?.label || `Server ${i + 1}`,
        load: metrics.perServer[i] || 0,
        capacity: serverCapacity,
      });
    }
    return result;
  }, [serverCount, maxServers, servers, metrics.perServer, serverCapacity]);

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Metrics bar */}
      <div className="flex flex-wrap gap-2">
        <MetricGauge
          label="Throughput"
          value={metrics.throughput}
          unit="rps"
          color="#10b981"
          percentage={(metrics.throughput / (maxServers * serverCapacity)) * 100}
        />
        <MetricGauge
          label="Avg Latency"
          value={Math.round(metrics.avgLatency)}
          unit="ms"
          color={metrics.avgLatency > 200 ? '#ef4444' : '#3b82f6'}
        />
        <MetricGauge
          label="Utilization"
          value={Math.round(metrics.utilization)}
          unit="%"
          color={metrics.utilization > 85 ? '#ef4444' : metrics.utilization > 60 ? '#f59e0b' : '#10b981'}
          percentage={metrics.utilization}
        />
        {metrics.droppedRequests > 0 && (
          <MetricGauge
            label="Dropped"
            value={metrics.droppedRequests}
            unit="rps"
            color="#ef4444"
          />
        )}
      </div>

      {/* Server visualization */}
      <div className="relative bg-background/50 rounded-lg border border-border/20 p-4">
        {/* Load balancer */}
        <div className="flex items-center justify-center mb-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
            <Zap className="w-4 h-4 text-cyan-500" />
            <span className="text-xs font-semibold text-cyan-400">Load Balancer</span>
            <span className="text-[10px] text-muted-foreground">({alg})</span>
          </div>
        </div>

        {/* Incoming traffic indicator */}
        <div className="flex justify-center mb-3">
          <motion.div
            className="flex items-center gap-1 text-[10px] text-muted-foreground"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span className="font-mono">{rps} rps</span>
            <span>incoming</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              ↓
            </motion.span>
          </motion.div>
        </div>

        {/* Servers grid */}
        <div className="flex flex-wrap justify-center gap-3">
          <AnimatePresence>
            {activeServers.map((server) => {
              const loadPct = (server.load / server.capacity) * 100;
              const isOverloaded = loadPct > 100;

              return (
                <motion.div
                  key={server.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={`
                    flex flex-col items-center gap-1.5 p-3 rounded-lg border min-w-[80px]
                    ${isOverloaded
                      ? 'bg-red-500/10 border-red-500/30'
                      : 'bg-emerald-500/5 border-emerald-500/20'
                    }
                  `}
                >
                  <Server
                    className={`w-5 h-5 ${isOverloaded ? 'text-red-500' : 'text-emerald-500'}`}
                  />
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {server.label}
                  </span>

                  {/* Load bar */}
                  <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        isOverloaded
                          ? 'bg-red-500'
                          : loadPct > 75
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      animate={{ width: `${Math.min(100, loadPct)}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>

                  <span className="text-[9px] font-mono text-muted-foreground tabular-nums">
                    {server.load}/{server.capacity}
                  </span>

                  {isOverloaded && (
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Overload warning */}
        {metrics.isOverloaded && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 flex items-center justify-center gap-2 p-2 bg-red-500/10 rounded-md border border-red-500/20"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            <span className="text-[11px] text-red-400">
              System overloaded! {metrics.droppedRequests} requests/s being dropped.
              Add more servers or reduce load.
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

export default memo(ScalingSimulator);
