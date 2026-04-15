import { MarkerType, type Node, type Edge } from '@xyflow/react';
import type {
  WalkthroughStep,
  DiagramNode,
  WalkthroughLanguage,
} from '@/types/walkthrough';
import { getPaletteForGroup } from '@/components/walkthrough/walkthroughPalettes';

/**
 * Map Learn module language codes (en, ar, ar-eg, es, …) to the BCP-47 code
 * the walkthrough backend + Google Chirp3-HD TTS expects.
 */
export function toWalkthroughLanguage(code: string | undefined): WalkthroughLanguage {
  if (!code) return 'en-US';
  const lower = code.toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en-US';
  if (lower === 'ar' || lower.startsWith('ar-')) return 'ar-SA';
  if (lower === 'es' || lower.startsWith('es-')) return 'es-ES';
  if (lower === 'fr' || lower.startsWith('fr-')) return 'fr-FR';
  if (lower === 'de' || lower.startsWith('de-')) return 'de-DE';
  if (lower === 'pt' || lower.startsWith('pt-')) return 'pt-BR';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja-JP';
  return 'en-US';
}

/**
 * Build a downloadable JSON transcript of a walkthrough. Includes topic,
 * audience, language, step narrations, diagram deltas, and checkpoint
 * questions — enough to reconstruct the lesson offline or share as a file.
 */
export function exportWalkthroughJson(payload: {
  title: string;
  topicSlug: string;
  audience: string;
  language: string;
  steps: WalkthroughStep[];
}): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${payload.topicSlug || 'walkthrough'}-${payload.audience}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface DiagramState {
  nodes: Node[];
  edges: Edge[];
  highlightIds: Set<string>;
}

const H_SPACING = 260;
const V_SPACING = 96;
/** Hard cap on how many nodes stack vertically inside a single level column
 * before the layout wraps them into a second sub-column. Without this, a
 * fan-out pattern (one node → many nodes) produces a 2000px tall stack that
 * fitView zooms into unreadable pixels. */
const MAX_ROWS_PER_SUBCOL = 4;

interface LayoutNode {
  node: DiagramNode;
  depth: number;
}

/**
 * Layered topological layout with vertical wrapping. Nodes without incoming
 * edges become roots at depth 0; each edge pushes its target one level to
 * the right of its deepest source. Within a level, nodes stack vertically —
 * but if a level has more than MAX_ROWS_PER_SUBCOL nodes, they wrap into
 * additional sub-columns so the diagram stays compact. Each level reserves
 * enough horizontal slots to fit its sub-columns without overlapping the
 * next level. Cycles are handled by capping depth propagation.
 */
function layoutNodes(
  accumulatedNodes: DiagramNode[],
  edges: Array<{ source: string; target: string }>,
): Map<string, { x: number; y: number }> {
  const depth = new Map<string, number>();
  for (const n of accumulatedNodes) depth.set(n.id, 0);

  // Iteratively relax depths. Cap at node count to avoid infinite loops on cycles.
  const maxIterations = accumulatedNodes.length + 1;
  for (let i = 0; i < maxIterations; i++) {
    let changed = false;
    for (const edge of edges) {
      const src = depth.get(edge.source);
      const tgt = depth.get(edge.target);
      if (src === undefined || tgt === undefined) continue;
      if (tgt < src + 1) {
        depth.set(edge.target, src + 1);
        changed = true;
      }
    }
    if (!changed) break;
  }

  // Group by level, preserving insertion order inside each level.
  const byLevel = new Map<number, LayoutNode[]>();
  for (const n of accumulatedNodes) {
    const d = depth.get(n.id) ?? 0;
    if (!byLevel.has(d)) byLevel.set(d, []);
    byLevel.get(d)!.push({ node: n, depth: d });
  }

  // How many sub-columns each level needs (ceil(count / MAX_ROWS_PER_SUBCOL)).
  const sortedLevels = Array.from(byLevel.keys()).sort((a, b) => a - b);
  const subColsPerLevel = new Map<number, number>();
  for (const lvl of sortedLevels) {
    const count = byLevel.get(lvl)!.length;
    subColsPerLevel.set(lvl, Math.max(1, Math.ceil(count / MAX_ROWS_PER_SUBCOL)));
  }

  // Compute cumulative X offset so wider levels push subsequent levels right.
  const levelStartX = new Map<number, number>();
  let accumX = 0;
  for (const lvl of sortedLevels) {
    levelStartX.set(lvl, accumX);
    accumX += (subColsPerLevel.get(lvl) ?? 1) * H_SPACING;
  }

  const positions = new Map<string, { x: number; y: number }>();
  for (const lvl of sortedLevels) {
    const nodes = byLevel.get(lvl)!;
    const baseX = levelStartX.get(lvl)!;
    const total = nodes.length;
    nodes.forEach((ln, i) => {
      const subCol = Math.floor(i / MAX_ROWS_PER_SUBCOL);
      const row = i % MAX_ROWS_PER_SUBCOL;
      const rowsInThisSubCol = Math.min(
        MAX_ROWS_PER_SUBCOL,
        total - subCol * MAX_ROWS_PER_SUBCOL,
      );
      // Center this sub-column's rows vertically around y=0.
      const yCenter = -((rowsInThisSubCol - 1) * V_SPACING) / 2;
      positions.set(ln.node.id, {
        x: baseX + subCol * H_SPACING,
        y: yCenter + row * V_SPACING,
      });
    });
  }

  return positions;
}

/**
 * Replay diagram deltas from step 0 through `uptoStepIndex` (inclusive) and
 * return the accumulated React Flow nodes + edges, plus the set of node IDs
 * that should be highlighted at the given step.
 *
 * Positioning uses a layered topological layout so the diagram reads
 * left-to-right like a pipeline instead of colliding on a fixed grid.
 */
export function computeDiagramState(
  steps: WalkthroughStep[],
  uptoStepIndex: number,
): DiagramState {
  const accumulatedNodes: DiagramNode[] = [];
  const nodeIds = new Set<string>();
  const edgeList: Array<{ source: string; target: string; label?: string }> = [];
  let highlightIds = new Set<string>();

  for (const step of steps) {
    if (step.stepIndex > uptoStepIndex) break;
    const delta = step.diagramDelta;
    if (!delta) continue;

    for (const node of delta.addNodes ?? []) {
      if (nodeIds.has(node.id)) continue;
      nodeIds.add(node.id);
      accumulatedNodes.push(node);
    }
    for (const edge of delta.addEdges ?? []) {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) continue;
      edgeList.push(edge);
    }
    if (step.stepIndex === uptoStepIndex) {
      highlightIds = new Set(delta.highlightNodes ?? []);
    }
  }

  const positions = layoutNodes(accumulatedNodes, edgeList);

  // Map for quick group + label lookup when coloring edges by source-node palette.
  const nodeMetaById = new Map<string, { group?: string; label?: string }>();
  for (const n of accumulatedNodes) nodeMetaById.set(n.id, { group: n.group, label: n.label });

  const nodes: Node[] = accumulatedNodes.map((n) => {
    const pos = positions.get(n.id) ?? { x: 0, y: 0 };
    const isHighlighted = highlightIds.has(n.id);
    return {
      id: n.id,
      position: pos,
      type: 'walkthrough',
      data: {
        label: n.label,
        group: n.group,
        highlighted: isHighlighted,
      },
    };
  });

  const edges: Edge[] = edgeList.map((e, i) => {
    const srcMeta = nodeMetaById.get(e.source);
    const palette = getPaletteForGroup(srcMeta?.group, srcMeta?.label);
    const isHighlightedEdge = highlightIds.has(e.source) || highlightIds.has(e.target);
    return {
      id: `${e.source}->${e.target}#${i}`,
      source: e.source,
      target: e.target,
      label: e.label,
      type: 'smoothstep',
      animated: true,
      style: {
        stroke: palette.accent,
        strokeWidth: isHighlightedEdge ? 2.4 : 1.6,
        opacity: isHighlightedEdge ? 1 : 0.75,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: palette.accent,
        width: 16,
        height: 16,
      },
      labelStyle: {
        fontSize: 10,
        fontWeight: 600,
        fill: palette.accent,
        letterSpacing: '0.04em',
        textTransform: 'uppercase' as const,
      },
      labelBgPadding: [6, 3],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: 'var(--background)', fillOpacity: 0.9 },
    };
  });

  return { nodes, edges, highlightIds };
}
