import {
  WalkthroughStep,
  DiagramDelta,
  DiagramNode,
  DiagramEdge,
  Checkpoint,
} from './walkthrough.types';

export type ValidationResult =
  | { ok: true; step: WalkthroughStep }
  | { ok: false; error: string };

function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function validateNode(raw: unknown): DiagramNode | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!isNonEmptyString(r.id) || !isNonEmptyString(r.label)) return null;
  return {
    id: r.id.trim(),
    label: r.label.trim(),
    ...(isNonEmptyString(r.group) ? { group: r.group.trim() } : {}),
  };
}

function validateEdge(raw: unknown): DiagramEdge | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!isNonEmptyString(r.source) || !isNonEmptyString(r.target)) return null;
  return {
    source: r.source.trim(),
    target: r.target.trim(),
    ...(isNonEmptyString(r.label) ? { label: r.label.trim() } : {}),
  };
}

function validateDelta(raw: unknown): DiagramDelta | null {
  if (raw == null) return null;
  if (typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const delta: DiagramDelta = {};
  if (Array.isArray(r.addNodes)) {
    delta.addNodes = r.addNodes
      .map(validateNode)
      .filter((n): n is DiagramNode => n !== null);
  }
  if (Array.isArray(r.addEdges)) {
    delta.addEdges = r.addEdges
      .map(validateEdge)
      .filter((e): e is DiagramEdge => e !== null);
  }
  if (Array.isArray(r.highlightNodes)) {
    delta.highlightNodes = r.highlightNodes.filter(isNonEmptyString);
  }
  return delta;
}

function validateCheckpoint(raw: unknown): Checkpoint | null {
  if (raw == null) return null;
  if (typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.type !== 'mcq') return null;
  if (!isNonEmptyString(r.question)) return null;
  if (!Array.isArray(r.options) || r.options.length < 2) return null;
  const options = r.options
    .map((o) => {
      if (isString(o)) return { text: o };
      if (
        o &&
        typeof o === 'object' &&
        isNonEmptyString((o as Record<string, unknown>).text)
      ) {
        return { text: (o as Record<string, string>).text };
      }
      return null;
    })
    .filter((o): o is { text: string } => o !== null);
  if (options.length < 2) return null;
  if (
    !isNumber(r.correctIndex) ||
    r.correctIndex < 0 ||
    r.correctIndex >= options.length
  )
    return null;
  return {
    type: 'mcq',
    question: r.question.trim(),
    options,
    correctIndex: r.correctIndex,
    explanation: isString(r.explanation) ? r.explanation : '',
  };
}

/**
 * Validate a raw parsed object as a WalkthroughStep.
 * Tolerant: drops malformed diagramDelta / checkpoint rather than rejecting the whole step.
 */
export function validateStep(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'step is not an object' };
  }
  const r = raw as Record<string, unknown>;
  if (!isNumber(r.stepIndex)) {
    return { ok: false, error: 'stepIndex missing or not a number' };
  }
  if (!isNonEmptyString(r.narration)) {
    return { ok: false, error: 'narration missing or empty' };
  }
  const step: WalkthroughStep = {
    stepIndex: Math.floor(r.stepIndex),
    narration: r.narration.trim(),
  };
  const delta = validateDelta(r.diagramDelta);
  if (delta) step.diagramDelta = delta;
  const checkpoint = validateCheckpoint(r.checkpoint);
  if (checkpoint) step.checkpoint = checkpoint;
  return { ok: true, step };
}
