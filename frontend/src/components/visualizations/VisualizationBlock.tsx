import { lazy, memo, Suspense, useMemo } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import type { VisualizationType } from './types';

const FlowSimulator = lazy(() => import('./FlowSimulator'));
const ScalingSimulator = lazy(() => import('./ScalingSimulator'));
const CacheSimulator = lazy(() => import('./CacheSimulator'));
const DistributionVisualizer = lazy(() => import('./DistributionVisualizer'));
const ComparisonView = lazy(() => import('./ComparisonView'));
const TimelineSequencer = lazy(() => import('./TimelineSequencer'));
const MetricDashboard = lazy(() => import('./MetricDashboard'));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COMPONENT_MAP: Record<VisualizationType, React.LazyExoticComponent<React.ComponentType<{ config: any }>>> = {
  'flow-simulator': FlowSimulator,
  'scaling-simulator': ScalingSimulator,
  'cache-simulator': CacheSimulator,
  'distribution-visualizer': DistributionVisualizer,
  'comparison-view': ComparisonView,
  'timeline-sequencer': TimelineSequencer,
  'metric-dashboard': MetricDashboard,
};

function LoadingFallback() {
  return (
    <div className="my-3 p-6 bg-muted/30 rounded-xl border border-border/40 flex items-center justify-center gap-2">
      <div className="h-2 w-2 rounded-full bg-purple-500 animate-pulse" />
      <span className="text-xs text-muted-foreground">Loading visualization...</span>
    </div>
  );
}

function ErrorFallback({ error, rawConfig }: { error: string; rawConfig?: string }) {
  return (
    <div className="my-3 p-4 bg-destructive/5 rounded-xl border border-destructive/20">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="w-4 h-4 text-destructive" />
        <span className="text-xs font-medium text-destructive">Visualization Error</span>
      </div>
      <p className="text-xs text-muted-foreground mb-2">{error}</p>
      {rawConfig && (
        <details className="text-[10px]">
          <summary className="text-muted-foreground cursor-pointer hover:text-foreground">
            Show raw config
          </summary>
          <pre className="mt-2 p-2 bg-muted/50 rounded text-muted-foreground overflow-x-auto whitespace-pre-wrap">
            {rawConfig}
          </pre>
        </details>
      )}
    </div>
  );
}

interface VisualizationBlockProps {
  type: string;
  config: string;
}

export const VisualizationBlock = memo(function VisualizationBlock({
  type,
  config: rawConfig,
}: VisualizationBlockProps) {
  const { parsedConfig, error } = useMemo(() => {
    try {
      const parsed = JSON.parse(rawConfig);
      if (!parsed || typeof parsed !== 'object') {
        return { parsedConfig: null, error: 'Invalid config: expected a JSON object' };
      }
      if (!parsed.title) {
        return { parsedConfig: null, error: 'Invalid config: missing "title" field' };
      }
      return { parsedConfig: parsed, error: null };
    } catch (e) {
      return {
        parsedConfig: null,
        error: `Failed to parse visualization config: ${e instanceof Error ? e.message : 'Unknown error'}`,
      };
    }
  }, [rawConfig]);

  if (error || !parsedConfig) {
    return <ErrorFallback error={error || 'Unknown error'} rawConfig={rawConfig} />;
  }

  const Component = COMPONENT_MAP[type as VisualizationType];
  if (!Component) {
    return (
      <ErrorFallback
        error={`Unknown visualization type: "${type}". Supported: ${Object.keys(COMPONENT_MAP).join(', ')}`}
        rawConfig={rawConfig}
      />
    );
  }

  return (
    <div className="my-4 not-prose">
      <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-border/30 bg-muted/20 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span className="text-xs font-semibold text-foreground">{parsedConfig.title}</span>
          <span className="ml-auto text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
            Interactive
          </span>
        </div>

        {/* Description */}
        {parsedConfig.description && (
          <div className="px-4 py-2 border-b border-border/20">
            <p className="text-xs text-muted-foreground">{parsedConfig.description}</p>
          </div>
        )}

        {/* Visualization Component */}
        <Suspense fallback={<LoadingFallback />}>
          <Component config={parsedConfig} />
        </Suspense>
      </div>
    </div>
  );
});
