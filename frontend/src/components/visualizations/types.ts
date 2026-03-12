// ─── CONTROL TYPES ──────────────────────────────────────────────────────────

export interface SliderControl {
  id: string;
  type: 'slider';
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
}

export interface ToggleControl {
  id: string;
  type: 'toggle';
  label: string;
  default: boolean;
}

export interface SelectControl {
  id: string;
  type: 'select';
  label: string;
  default: string;
  options: { label: string; value: string }[];
}

export interface ButtonControl {
  id: string;
  type: 'button';
  label: string;
  action: string;
  default?: never;
}

export type ControlConfig = SliderControl | ToggleControl | SelectControl | ButtonControl;

export type ControlValues = Record<string, number | boolean | string>;

// ─── SHARED NODE/EDGE TYPES ────────────────────────────────────────────────

export type NodeType =
  | 'client'
  | 'service'
  | 'database'
  | 'cache'
  | 'queue'
  | 'gateway'
  | 'cdn'
  | 'storage'
  | 'loadbalancer'
  | 'dns'
  | 'monitor';

export interface VizNode {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  icon?: string;
}

export interface VizEdge {
  from: string;
  to: string;
  label?: string;
  step?: number;
  style?: 'solid' | 'dashed' | 'dotted';
  color?: string;
  animated?: boolean;
}

// ─── VISUALIZATION TYPE CONFIGS ─────────────────────────────────────────────

export interface FlowSimulatorConfig {
  title: string;
  description?: string;
  nodes: VizNode[];
  edges: VizEdge[];
  controls: ControlConfig[];
  packetColor?: string;
  variants?: Record<string, Record<string, { nodes?: VizNode[]; edges?: VizEdge[] }>>;
}

export interface ScalingSimulatorConfig {
  title: string;
  description?: string;
  servers: { id: string; label: string; capacity: number }[];
  maxServers: number;
  algorithm: 'round-robin' | 'least-connections' | 'ip-hash' | 'weighted';
  metrics: { label: string; unit: string; formula: string }[];
  controls: ControlConfig[];
}

export interface CacheSimulatorConfig {
  title: string;
  description?: string;
  cacheSize: number;
  requestPattern: string[];
  evictionPolicy: 'LRU' | 'LFU' | 'FIFO' | 'TTL';
  controls: ControlConfig[];
}

export interface DistributionVisualizerConfig {
  title: string;
  description?: string;
  items: { id: string; key: string; label?: string }[];
  nodeCount: number;
  strategy: 'hash' | 'range' | 'consistent-hash' | 'round-robin';
  replicationFactor: number;
  controls: ControlConfig[];
}

export interface ComparisonSide {
  label: string;
  nodes: VizNode[];
  edges: VizEdge[];
  metrics?: { label: string; value: string }[];
  highlights?: string[];
}

export interface ComparisonViewConfig {
  title: string;
  description?: string;
  left: ComparisonSide;
  right: ComparisonSide;
  controls: ControlConfig[];
}

export interface TimelineActor {
  id: string;
  label: string;
  type: NodeType;
}

export interface TimelineStep {
  from: string;
  to: string;
  label: string;
  duration?: number;
  style?: 'solid' | 'dashed' | 'dotted';
  color?: string;
  note?: string;
  failure?: boolean;
}

export interface TimelineSequencerConfig {
  title: string;
  description?: string;
  actors: TimelineActor[];
  steps: TimelineStep[];
  failureScenarios?: {
    id: string;
    label: string;
    failAtStep: number;
    recoverySteps: TimelineStep[];
  }[];
  controls: ControlConfig[];
}

export interface MetricChart {
  id: string;
  label: string;
  type: 'line' | 'bar' | 'gauge' | 'area';
  color: string;
  yAxis?: string;
  formula: string;
}

export interface MetricDashboardConfig {
  title: string;
  description?: string;
  params: ControlConfig[];
  charts: MetricChart[];
  controls: ControlConfig[];
}

// ─── VISUALIZATION TYPE MAP ─────────────────────────────────────────────────

export type VisualizationType =
  | 'flow-simulator'
  | 'scaling-simulator'
  | 'cache-simulator'
  | 'distribution-visualizer'
  | 'comparison-view'
  | 'timeline-sequencer'
  | 'metric-dashboard';

export interface VisualizationTypeMap {
  'flow-simulator': FlowSimulatorConfig;
  'scaling-simulator': ScalingSimulatorConfig;
  'cache-simulator': CacheSimulatorConfig;
  'distribution-visualizer': DistributionVisualizerConfig;
  'comparison-view': ComparisonViewConfig;
  'timeline-sequencer': TimelineSequencerConfig;
  'metric-dashboard': MetricDashboardConfig;
}

// ─── SIMULATION STATE ───────────────────────────────────────────────────────

export interface SimulationState {
  isPlaying: boolean;
  speed: number;
  currentStep: number;
  totalSteps: number;
  tick: number;
}
