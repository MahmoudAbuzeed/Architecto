export type WalkthroughAudience = 'learn' | 'interview' | 'enterprise';

export type WalkthroughLanguage =
  | 'en-US'
  | 'ar-SA'
  | 'es-ES'
  | 'fr-FR'
  | 'de-DE'
  | 'pt-BR'
  | 'ja-JP';

export const WALKTHROUGH_LANGUAGE_OPTIONS: Array<{
  value: WalkthroughLanguage;
  label: string;
  native: string;
}> = [
  { value: 'en-US', label: 'English', native: 'English' },
  { value: 'ar-SA', label: 'Arabic', native: 'العربية' },
  { value: 'es-ES', label: 'Spanish', native: 'Español' },
  { value: 'fr-FR', label: 'French', native: 'Français' },
  { value: 'de-DE', label: 'German', native: 'Deutsch' },
  { value: 'pt-BR', label: 'Portuguese', native: 'Português' },
  { value: 'ja-JP', label: 'Japanese', native: '日本語' },
];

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

export interface WalkthroughAskLog {
  id: string;
  stepIndex: number;
  question: string;
  answer: string;
  createdAt: string;
}

export interface WalkthroughSession {
  id: string;
  title: string;
  status: 'generating' | 'completed' | 'failed';
  topicSlug: string;
  audience: WalkthroughAudience;
  language: string;
  totalSteps: number;
  completedAt: string | null;
  steps: WalkthroughStep[];
  attempts: Array<{ stepIndex: number; selectedIndex: number; correct: boolean }>;
  askLogs: WalkthroughAskLog[];
}

export type WalkthroughStreamEvent =
  | { type: 'step'; step: WalkthroughStep }
  | { type: 'done'; totalSteps: number; creditsRemaining: number }
  | { type: 'error'; message: string };

export type WalkthroughAskEvent =
  | { type: 'chunk'; content: string }
  | { type: 'done'; creditsRemaining: number; logId: string; createdAt: string }
  | { type: 'error'; message: string };
