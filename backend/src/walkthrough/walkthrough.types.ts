export type WalkthroughAudience = 'learn' | 'interview' | 'enterprise';

export interface DiagramNode {
  id: string;
  label: string;
  group?: string;
}

export interface DiagramEdge {
  source: string;
  target: string;
  label?: string;
}

export interface DiagramDelta {
  addNodes?: DiagramNode[];
  addEdges?: DiagramEdge[];
  highlightNodes?: string[];
}

export interface CheckpointOption {
  text: string;
}

export interface Checkpoint {
  type: 'mcq';
  question: string;
  options: CheckpointOption[];
  correctIndex: number;
  explanation: string;
}

export interface WalkthroughStep {
  stepIndex: number;
  narration: string;
  diagramDelta?: DiagramDelta;
  checkpoint?: Checkpoint;
}

export type WalkthroughStreamEvent =
  | { type: 'step'; step: WalkthroughStep }
  | {
      type: 'done';
      totalSteps: number;
      creditsRemaining: number;
      // Paid subscriber served in degraded mode (over their fair-use ceiling) —
      // generated on the faster model; client shows a gentle one-time notice.
      fairUseDegraded?: boolean;
    }
  | { type: 'error'; message: string };

export type WalkthroughAskEvent =
  | { type: 'chunk'; content: string }
  | { type: 'done'; creditsRemaining: number; logId: string; createdAt: string }
  | { type: 'error'; message: string };
