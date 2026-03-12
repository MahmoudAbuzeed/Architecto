import { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Layers, CheckCircle2, XCircle } from 'lucide-react';
import type { CacheSimulatorConfig } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { AnimationControls } from './controls/AnimationControls';
import { MetricGauge } from './shared/MetricGauge';

// ─── CACHE SIMULATION ENGINE ────────────────────────────────────────────────

interface CacheEntry {
  key: string;
  insertedAt: number;
  accessCount: number;
  lastAccessed: number;
}

interface RequestResult {
  key: string;
  hit: boolean;
  step: number;
}

function simulateCache(
  requests: string[],
  cacheSize: number,
  policy: string,
  upToStep: number,
) {
  const cache: CacheEntry[] = [];
  const results: RequestResult[] = [];
  let hits = 0;
  let total = 0;

  for (let i = 0; i <= upToStep && i < requests.length; i++) {
    const key = requests[i];
    total++;

    const cacheIdx = cache.findIndex((e) => e.key === key);
    if (cacheIdx !== -1) {
      hits++;
      cache[cacheIdx].accessCount++;
      cache[cacheIdx].lastAccessed = i;
      results.push({ key, hit: true, step: i });
    } else {
      results.push({ key, hit: false, step: i });

      if (cache.length >= cacheSize) {
        // Evict based on policy
        let evictIdx = 0;
        if (policy === 'LRU') {
          evictIdx = cache.reduce(
            (min, e, idx) => (e.lastAccessed < cache[min].lastAccessed ? idx : min),
            0,
          );
        } else if (policy === 'LFU') {
          evictIdx = cache.reduce(
            (min, e, idx) => (e.accessCount < cache[min].accessCount ? idx : min),
            0,
          );
        } else if (policy === 'FIFO') {
          evictIdx = cache.reduce(
            (min, e, idx) => (e.insertedAt < cache[min].insertedAt ? idx : min),
            0,
          );
        }
        cache.splice(evictIdx, 1);
      }

      cache.push({ key, insertedAt: i, accessCount: 1, lastAccessed: i });
    }
  }

  const hitRate = total > 0 ? Math.round((hits / total) * 100) : 0;
  return { cache, results, hits, total, hitRate };
}

// ─── COMPONENT ──────────────────────────────────────────────────────────────

interface CacheSimulatorProps {
  config: CacheSimulatorConfig;
}

function CacheSimulator({ config }: CacheSimulatorProps) {
  const { requestPattern, controls } = config;

  const sim = useSimulation({
    controls,
    totalSteps: requestPattern.length,
    autoPlay: true,
    tickInterval: 600,
    loop: false,
  });

  const cacheSize = (sim.values['cacheSize'] as number) || config.cacheSize;
  const policy = (sim.values['policy'] as string) || config.evictionPolicy;

  const { cache, results, hitRate } = useMemo(
    () => simulateCache(requestPattern, cacheSize, policy, sim.state.currentStep),
    [requestPattern, cacheSize, policy, sim.state.currentStep],
  );

  const currentResult = results[sim.state.currentStep];
  const currentRequest = requestPattern[sim.state.currentStep];

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Metrics */}
      <div className="flex flex-wrap gap-2">
        <MetricGauge
          label="Hit Rate"
          value={hitRate}
          unit="%"
          color={hitRate > 70 ? '#10b981' : hitRate > 40 ? '#f59e0b' : '#ef4444'}
          percentage={hitRate}
        />
        <MetricGauge
          label="Cache Used"
          value={`${cache.length}/${cacheSize}`}
          color="#8b5cf6"
          percentage={(cache.length / cacheSize) * 100}
        />
        <MetricGauge
          label="Requests"
          value={`${sim.state.currentStep + 1}/${requestPattern.length}`}
          color="#3b82f6"
        />
      </div>

      {/* Current request */}
      <div className="bg-background/50 rounded-lg border border-border/20 p-4">
        {/* Request indicator */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <span className="text-xs font-medium text-blue-400">Request:</span>
            <span className="text-xs font-mono font-bold text-foreground">
              {currentRequest || '—'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {currentResult && (
              <motion.div
                key={`${sim.state.currentStep}-${currentResult.hit}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                  currentResult.hit
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                {currentResult.hit ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-red-500" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    currentResult.hit ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {currentResult.hit ? 'HIT' : 'MISS'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cache slots */}
        <div className="flex items-center gap-2 mb-2">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            Cache ({policy})
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: cacheSize }).map((_, i) => {
            const entry = cache[i];
            const isNew =
              entry && sim.state.currentStep === entry.insertedAt;
            const isAccessed =
              entry && currentResult && currentResult.hit && entry.key === currentRequest;

            return (
              <motion.div
                key={i}
                layout
                className={`
                  flex flex-col items-center justify-center p-2 rounded-md border min-w-[56px] h-14
                  ${entry
                    ? isAccessed
                      ? 'bg-emerald-500/15 border-emerald-500/40'
                      : isNew
                        ? 'bg-amber-500/15 border-amber-500/40'
                        : 'bg-muted/30 border-border/40'
                    : 'bg-muted/10 border-border/20 border-dashed'
                  }
                `}
              >
                {entry ? (
                  <>
                    <motion.span
                      key={entry.key}
                      initial={isNew ? { scale: 1.3 } : false}
                      animate={{ scale: 1 }}
                      className="text-xs font-mono font-bold text-foreground"
                    >
                      {entry.key}
                    </motion.span>
                    <span className="text-[8px] text-muted-foreground">
                      x{entry.accessCount}
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] text-muted-foreground/40">empty</span>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Request history */}
        <div className="mt-3 flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-purple-500" />
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            Request Stream
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {requestPattern.map((req, i) => {
            const result = results[i];
            const isCurrent = i === sim.state.currentStep;
            const isPast = i < sim.state.currentStep;

            return (
              <span
                key={i}
                className={`
                  text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors
                  ${isCurrent
                    ? 'bg-primary text-primary-foreground font-bold ring-2 ring-primary/30'
                    : isPast && result
                      ? result.hit
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15 text-red-400'
                      : 'text-muted-foreground/40'
                  }
                `}
              >
                {req}
              </span>
            );
          })}
        </div>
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
      <ControlPanel
        controls={controls}
        values={sim.values}
        onChange={sim.updateValue}
      />
    </div>
  );
}

export default memo(CacheSimulator);
